import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deduplicateArticles,
  fetchAllFeeds,
  sortArticlesByDate,
} from '../src/rss/feedService.js';

const RSS_A = `<?xml version="1.0"?>
<rss version="2.0"><channel><title>A</title>
  <item>
    <title>Older Story</title>
    <link>https://a.example.com/old</link>
    <pubDate>Wed, 30 Dec 2026 10:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Shared Story</title>
    <link>https://www.shared.example.com/post/</link>
    <pubDate>Thu, 31 Dec 2026 11:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Undated Story</title>
    <link>https://a.example.com/undated</link>
  </item>
</channel></rss>`;

const RSS_B = `<?xml version="1.0"?>
<rss version="2.0"><channel><title>B</title>
  <item>
    <title>Newest Story</title>
    <link>https://b.example.com/new</link>
    <pubDate>Thu, 31 Dec 2026 12:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Shared Story Duplicate</title>
    <link>http://shared.example.com/post</link>
    <pubDate>Thu, 31 Dec 2026 11:00:00 GMT</pubDate>
  </item>
</channel></rss>`;

test('sortArticlesByDate orders newest first and puts undated items last', () => {
  const sorted = sortArticlesByDate([
    { title: 'Undated', publishedAt: null },
    { title: 'Old', publishedAt: 1000 },
    { title: 'New', publishedAt: 5000 },
  ]);
  assert.deepEqual(
    sorted.map((a) => a.title),
    ['New', 'Old', 'Undated']
  );
});

test('deduplicateArticles removes canonical link duplicates', () => {
  const deduped = deduplicateArticles([
    { id: '1', link: 'https://www.example.com/a/' },
    { id: '2', link: 'http://example.com/a' },
    { id: '3', link: 'https://example.com/b' },
  ]);
  assert.equal(deduped.length, 2);
});

test('fetchAllFeeds handles partial failure, deduplicates, and sorts newest first', async () => {
  const sources = [
    { id: 'a', name: 'Source A', url: 'https://a.example.com/rss', enabled: true },
    { id: 'b', name: 'Source B', url: 'https://b.example.com/rss', enabled: true },
    { id: 'c', name: 'Broken Source', url: 'https://c.example.com/rss', enabled: true },
    { id: 'd', name: 'Disabled Source', url: 'https://d.example.com/rss', enabled: false },
  ];

  const mockFetch = async (url) => {
    if (url.includes('a.example.com')) {
      return { ok: true, status: 200, text: async () => RSS_A };
    }
    if (url.includes('b.example.com')) {
      return { ok: true, status: 200, text: async () => RSS_B };
    }
    return { ok: false, status: 503, text: async () => 'Service Unavailable' };
  };

  const result = await fetchAllFeeds(sources, { fetchImpl: mockFetch, timeoutMs: 2000 });
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].sourceName, 'Broken Source');
  assert.deepEqual(
    result.articles.map((a) => a.title),
    ['Newest Story', 'Shared Story', 'Older Story', 'Undated Story']
  );
});
