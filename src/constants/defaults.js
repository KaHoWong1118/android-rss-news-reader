export const STORAGE_KEYS = {
  SOURCES: '@brief_rss_sources_v1',
  SETTINGS: '@brief_rss_settings_v1',
};

export const LIMITS = {
  MAX_ITEMS_PER_FEED: 30,
  MAX_TOTAL_ARTICLES: 250,
  MAX_XML_BYTES: 2 * 1024 * 1024, // 2 MB safety cap per feed
  FETCH_TIMEOUT_MS: 10000,
  EXCERPT_MAX_LENGTH: 160,
  MAX_SOURCES: 50,
};

export const DEFAULT_SETTINGS = {
  darkMode: false,
  textSize: 'normal', // 'small' | 'normal' | 'large' | 'xlarge'
  compactLayout: false,
};

/**
 * Curated starter RSS/Atom feeds. Users can freely add or remove any source.
 * Only headlines, metadata, and brief excerpts are displayed; articles always
 * open on the publisher's website.
 */
export const DEFAULT_SOURCES = [
  {
    id: 'src-cbc-top',
    name: 'CBC News',
    url: 'https://www.cbc.ca/webfeed/rss/rss-topstories',
    enabled: true,
  },
  {
    id: 'src-bbc-world',
    name: 'BBC World',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    enabled: true,
  },
  {
    id: 'src-npr-news',
    name: 'NPR News',
    url: 'https://feeds.npr.org/1001/rss.xml',
    enabled: true,
  },
  {
    id: 'src-guardian-world',
    name: 'The Guardian',
    url: 'https://www.theguardian.com/world/rss',
    enabled: true,
  },
  {
    id: 'src-ars-technica',
    name: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    enabled: true,
  },
];

export const SUGGESTED_SOURCES = [
  {
    name: 'BBC Technology',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
  },
  {
    name: 'NPR Technology',
    url: 'https://feeds.npr.org/1019/rss.xml',
  },
  {
    name: 'CBC Canada',
    url: 'https://www.cbc.ca/webfeed/rss/rss-canada',
  },
  {
    name: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
  },
  {
    name: 'Hacker News',
    url: 'https://hnrss.org/frontpage',
  },
];
