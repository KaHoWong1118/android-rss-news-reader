import { LIMITS } from '../constants/defaults.js';
import { getCanonicalUrlKey, isSafeHttpUrl } from '../utils/format.js';
import { parseFeedXml } from './rssParser.js';

/**
 * Sorts articles newest-first. Undated items always appear after dated items
 * with a deterministic title tie-breaker.
 */
export function sortArticlesByDate(articles) {
  return [...articles].sort((a, b) => {
    const aTime = typeof a.publishedAt === 'number' && Number.isFinite(a.publishedAt) ? a.publishedAt : -1;
    const bTime = typeof b.publishedAt === 'number' && Number.isFinite(b.publishedAt) ? b.publishedAt : -1;
    if (aTime !== bTime) {
      return bTime - aTime;
    }
    return String(a.title || '').localeCompare(String(b.title || ''));
  });
}

/**
 * Deduplicates articles by canonical link (or fallback guid).
 */
export function deduplicateArticles(articles) {
  const seen = new Set();
  const result = [];
  for (const article of articles) {
    const key = getCanonicalUrlKey(article.link) || String(article.guid || article.id);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(article);
  }
  return result;
}

async function readResponseTextWithLimit(response, maxBytes, controller) {
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let totalBytes = 0;
    let text = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value ? value.byteLength : 0;
      if (totalBytes > maxBytes) {
        controller.abort();
        throw new Error('Feed response exceeded the maximum safe size.');
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  }

  const text = await response.text();
  if (text.length > maxBytes) {
    throw new Error('Feed response exceeded the maximum safe size.');
  }
  return text;
}

/**
 * Fetches and parses a single RSS/Atom source with an AbortController timeout.
 */
export async function fetchSingleFeed(source, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || LIMITS.FETCH_TIMEOUT_MS;

  if (!source || !isSafeHttpUrl(source.url)) {
    throw new Error('Invalid feed URL.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Network fetch is unavailable.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(source.url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*;q=0.8',
      },
    });

    if (!response || !response.ok) {
      const status = response?.status ? `HTTP ${response.status}` : 'network error';
      throw new Error(`Could not load feed (${status}).`);
    }

    const contentLengthHeader = response.headers?.get?.('content-length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > LIMITS.MAX_XML_BYTES) {
        throw new Error('Feed response exceeded the maximum safe size.');
      }
    }

    const xml = await readResponseTextWithLimit(response, LIMITS.MAX_XML_BYTES, controller);
    const parsed = parseFeedXml(xml, source);
    return parsed.articles;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Request timed out.');
    }
    throw err instanceof Error ? err : new Error('Failed to fetch feed.');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches all enabled sources in parallel using Promise.allSettled so one
 * unreachable or broken feed never blocks the rest of the reader.
 */
export async function fetchAllFeeds(sources, options = {}) {
  const enabledSources = Array.isArray(sources)
    ? sources.filter((s) => s && s.enabled !== false && isSafeHttpUrl(s.url))
    : [];

  if (enabledSources.length === 0) {
    return {
      articles: [],
      errors: [],
      fetchedAt: Date.now(),
    };
  }

  const results = await Promise.allSettled(
    enabledSources.map((source) => fetchSingleFeed(source, options))
  );

  const collected = [];
  const errors = [];

  results.forEach((result, index) => {
    const source = enabledSources[index];
    if (result.status === 'fulfilled') {
      collected.push(...result.value);
    } else {
      errors.push({
        sourceId: source.id,
        sourceName: source.name,
        message: result.reason?.message || 'Unable to refresh feed.',
      });
    }
  });

  const merged = sortArticlesByDate(deduplicateArticles(collected)).slice(
    0,
    LIMITS.MAX_TOTAL_ARTICLES
  );

  return {
    articles: merged,
    errors,
    fetchedAt: Date.now(),
  };
}
