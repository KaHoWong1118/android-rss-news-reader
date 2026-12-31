const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
};

/**
 * Strictly validates that a URL uses http: or https: and has a non-empty host.
 * Rejects javascript:, data:, file:, intent:, and malformed strings.
 */
export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Normalizes a user-supplied RSS/Atom feed URL.
 * Adds https:// if no scheme is present; rejects non-http(s) schemes.
 */
export function normalizeFeedUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { valid: false, url: '', error: 'Please enter a feed URL.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, url: '', error: 'Please enter a feed URL.' };
  }

  // Reject explicit non-http(s) schemes before adding https://
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      url: '',
      error: 'Only http:// and https:// feed URLs are supported.',
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  if (candidate.length > 2048) {
    return {
      valid: false,
      url: '',
      error: 'Feed URL is too long (maximum 2048 characters).',
    };
  }

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      !parsed.hostname ||
      !parsed.hostname.includes('.')
    ) {
      return {
        valid: false,
        url: '',
        error: 'Please enter a valid web address (e.g. https://example.com/rss).',
      };
    }
    return { valid: true, url: parsed.toString(), error: null };
  } catch {
    return {
      valid: false,
      url: '',
      error: 'Please enter a valid web address (e.g. https://example.com/rss).',
    };
  }
}

/**
 * Produces a comparable key for duplicate URL detection.
 */
export function getCanonicalUrlKey(url) {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const path = parsed.pathname.replace(/\/+$/, '');
    const search = parsed.search || '';
    return `${host}${path}${search}`;
  } catch {
    return url.trim().toLowerCase().replace(/\/+$/, '');
  }
}

/**
 * Extracts a clean display domain (without www.) from a URL.
 */
export function getDomainLabel(rawUrl) {
  if (!isSafeHttpUrl(rawUrl)) return 'Source';
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return 'Source';
  }
}

/**
 * Decodes common HTML entities safely (named, decimal, hex).
 */
export function decodeHtmlEntities(text) {
  if (typeof text !== 'string' || !text) return '';
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const isHex = entity[1] === 'x' || entity[1] === 'X';
      const codePoint = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (Number.isFinite(codePoint) && codePoint > 0 && codePoint <= 0x10ffff) {
        try {
          return String.fromCodePoint(codePoint);
        } catch {
          return match;
        }
      }
      return match;
    }
    const key = entity.toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key)
      ? NAMED_ENTITIES[key]
      : match;
  });
}

/**
 * Converts feed HTML/CDATA fragments into clean single-line plain text.
 * Bounded input length prevents pathological regex work.
 */
export function stripHtmlToText(raw) {
  if (raw == null) return '';
  const input = String(raw).slice(0, 8000);
  const withoutBlocks = input
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const withoutTags = withoutBlocks.replace(/<[^>]+>/g, ' ');
  const decoded = decodeHtmlEntities(withoutTags);
  return decoded.replace(/\s+/g, ' ').trim();
}

/**
 * Truncates text at a word boundary with an ellipsis if it exceeds maxLength.
 */
export function truncateExcerpt(text, maxLength = 160) {
  if (typeof text !== 'string') return '';
  const clean = text.trim();
  if (!clean || clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:\-\s]+$/, '')}…`;
}

/**
 * Formats an epoch timestamp (ms) into a concise editorial relative time.
 */
export function formatRelativeTime(timestamp, now = Date.now()) {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp) || timestamp <= 0) {
    return 'Undated';
  }
  const diffMs = now - timestamp;
  if (diffMs < 0 && Math.abs(diffMs) < 5 * 60 * 1000) {
    return 'Just now';
  }
  if (diffMs < 0) {
    return formatShortDate(timestamp, now);
  }

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return formatShortDate(timestamp, now);
}

function formatShortDate(timestamp, now) {
  const date = new Date(timestamp);
  const current = new Date(now);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = date.getDate();
  if (date.getFullYear() === current.getFullYear()) {
    return `${month} ${day}`;
  }
  return `${month} ${day}, ${date.getFullYear()}`;
}

/**
 * Formats the "last updated" timestamp shown in the header.
 */
export function formatLastUpdated(timestamp, now = Date.now()) {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp) || timestamp <= 0) {
    return 'Not yet updated';
  }
  const diffMs = now - timestamp;
  if (diffMs < 60000) return 'Updated just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `Updated ${mins}m ago`;
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `Updated ${hh}:${mm}`;
}

/**
 * Creates a short, deterministic-friendly unique ID for a new source.
 */
export function createSourceId(url) {
  const safe = getCanonicalUrlKey(url).replace(/[^a-z0-9]/g, '').slice(0, 16) || 'feed';
  return `src-${safe}-${Date.now().toString(36)}`;
}
