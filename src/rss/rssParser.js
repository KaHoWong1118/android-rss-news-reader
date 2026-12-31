import { XMLParser } from 'fast-xml-parser';
import { LIMITS } from '../constants/defaults.js';
import {
  getCanonicalUrlKey,
  getDomainLabel,
  isSafeHttpUrl,
  stripHtmlToText,
  truncateExcerpt,
} from '../utils/format.js';

const ARRAY_TAG_NAMES = new Set(['item', 'entry', 'link']);

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  cdataPropName: '#cdata',
  textNodeName: '#text',
  processEntities: {
    enabled: true,
    maxEntitySize: 256,
    maxExpansionDepth: 2,
    maxTotalExpansions: 500,
    maxExpandedLength: 50000,
    maxEntityCount: 100,
  },
  htmlEntities: true,
  isArray: (tagName) => ARRAY_TAG_NAMES.has(tagName),
});

function toArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function readText(node) {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node).trim();
  }
  if (Array.isArray(node)) {
    return readText(node[0]);
  }
  if (typeof node === 'object') {
    if (node['#cdata'] != null) return readText(node['#cdata']);
    if (node['#text'] != null) return readText(node['#text']);
  }
  return '';
}

function extractLink(rawLink) {
  const links = toArray(rawLink);
  if (links.length === 0) return '';

  // Prefer Atom rel="alternate" (or missing rel), avoid rel="self" / "edit" / "hub"
  let fallback = '';
  for (const link of links) {
    if (typeof link === 'string') {
      const candidate = link.trim();
      if (isSafeHttpUrl(candidate)) return candidate;
      continue;
    }
    if (link && typeof link === 'object') {
      const href = typeof link['@_href'] === 'string' ? link['@_href'].trim() : '';
      const rel = typeof link['@_rel'] === 'string' ? link['@_rel'].trim().toLowerCase() : '';
      const textUrl = readText(link);
      const candidate = href || textUrl;
      if (!isSafeHttpUrl(candidate)) continue;
      if (!rel || rel === 'alternate') return candidate;
      if (!fallback && rel !== 'self' && rel !== 'edit' && rel !== 'hub') {
        fallback = candidate;
      }
    }
  }
  return fallback;
}

function parseTimestamp(item) {
  const candidates = [
    item.pubDate,
    item.published,
    item.updated,
    item['dc:date'],
    item.date,
  ];
  for (const raw of candidates) {
    const str = readText(raw);
    if (!str) continue;
    const ms = Date.parse(str);
    if (Number.isFinite(ms) && ms > 0) {
      return ms;
    }
  }
  return null;
}

/**
 * Extracts only a brief plain-text excerpt from description/summary fields.
 * Intentionally ignores content:encoded and full article HTML to respect
 * publisher rights (no scraping or copying full articles).
 */
function extractExcerpt(item) {
  const rawSummary = readText(item.description) || readText(item.summary);
  if (!rawSummary) return '';
  const plain = stripHtmlToText(rawSummary);
  return truncateExcerpt(plain, LIMITS.EXCERPT_MAX_LENGTH);
}

function normalizeItem(item, source, feedTitle, index) {
  if (!item || typeof item !== 'object') return null;

  const title = stripHtmlToText(readText(item.title));
  if (!title) return null;

  const link = extractLink(item.link) || extractLink(item.guid);
  if (!isSafeHttpUrl(link)) return null;

  const rawGuid = readText(item.guid) || readText(item.id);
  const guid = rawGuid || link;
  const publishedAt = parseTimestamp(item);
  const excerpt = extractExcerpt(item);
  const sourceName = source?.name || feedTitle || getDomainLabel(source?.url || link);

  const uniqueKey = getCanonicalUrlKey(link) || guid || String(index);

  return {
    id: `${source?.id || 'feed'}::${uniqueKey}`,
    guid,
    title,
    link,
    excerpt,
    publishedAt,
    sourceId: source?.id || feedTitle || 'unknown',
    sourceName,
    sourceUrl: source?.url || '',
  };
}

/**
 * Parses an RSS 2.0, RDF/RSS 1.0, or Atom 1.0 XML string into normalized items.
 * Throws a descriptive Error if the XML is empty or not a recognized feed.
 */
export function parseFeedXml(xmlString, source = {}) {
  if (typeof xmlString !== 'string' || !xmlString.trim()) {
    throw new Error('Feed returned empty content.');
  }
  if (xmlString.length > LIMITS.MAX_XML_BYTES) {
    throw new Error('Feed response exceeded the maximum safe size.');
  }

  let parsed;
  try {
    parsed = xmlParser.parse(xmlString);
  } catch {
    throw new Error('Could not parse feed XML.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Feed XML did not contain valid data.');
  }

  let feedTitle = '';
  let rawItems = [];

  if (parsed.rss && parsed.rss.channel) {
    // RSS 2.0
    const channel = parsed.rss.channel;
    feedTitle = stripHtmlToText(readText(channel.title));
    rawItems = toArray(channel.item);
  } else if (parsed.feed) {
    // Atom 1.0
    feedTitle = stripHtmlToText(readText(parsed.feed.title));
    rawItems = toArray(parsed.feed.entry);
  } else if (parsed['rdf:RDF']) {
    // RSS 1.0 / RDF
    const rdf = parsed['rdf:RDF'];
    feedTitle = stripHtmlToText(readText(rdf.channel?.title));
    rawItems = toArray(rdf.item);
  } else {
    throw new Error('Unrecognized feed format (expected RSS or Atom).');
  }

  const articles = [];
  for (let i = 0; i < rawItems.length; i += 1) {
    const normalized = normalizeItem(rawItems[i], source, feedTitle, i);
    if (normalized) {
      articles.push(normalized);
      if (articles.length >= LIMITS.MAX_ITEMS_PER_FEED) break;
    }
  }

  return {
    title: feedTitle || source?.name || getDomainLabel(source?.url),
    articles,
  };
}
