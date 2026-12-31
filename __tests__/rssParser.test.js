import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFeedXml } from '../src/rss/rssParser.js';
import { LIMITS } from '../src/constants/defaults.js';

const SOURCE = {
  id: 'src-test',
  name: 'Test News',
  url: 'https://news.example.com/rss.xml',
};

test('parses RSS 2.0 feed with multiple items and strips HTML safely', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
    <channel>
      <title>Test News Channel</title>
      <item>
        <title><![CDATA[Breaking: Rain &amp; Wind]]></title>
        <link>https://news.example.com/story-1</link>
        <guid>story-1</guid>
        <pubDate>Thu, 31 Dec 2026 11:00:00 GMT</pubDate>
        <description><![CDATA[<p>A brief <b>summary</b> of the story.</p>]]></description>
        <content:encoded><![CDATA[<p>FULL ARTICLE BODY MUST NEVER BE COPIED HERE.</p>]]></content:encoded>
      </item>
      <item>
        <title>Second Story</title>
        <link>javascript:alert(1)</link>
        <description>Should be rejected due to unsafe URL</description>
      </item>
    </channel>
  </rss>`;

  const parsed = parseFeedXml(xml, SOURCE);
  assert.equal(parsed.articles.length, 1);
  const item = parsed.articles[0];
  assert.equal(item.title, 'Breaking: Rain & Wind');
  assert.equal(item.link, 'https://news.example.com/story-1');
  assert.equal(item.excerpt, 'A brief summary of the story.');
  assert.ok(!item.excerpt.includes('FULL ARTICLE BODY'));
  assert.equal(item.sourceName, 'Test News');
  assert.equal(typeof item.publishedAt, 'number');
});

test('handles single-item RSS feed without array crash', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Solo Feed</title>
      <item>
        <title>Only Item</title>
        <link>https://news.example.com/solo</link>
        <pubDate>Thu, 31 Dec 2026 10:00:00 GMT</pubDate>
      </item>
    </channel>
  </rss>`;

  const parsed = parseFeedXml(xml, SOURCE);
  assert.equal(parsed.articles.length, 1);
  assert.equal(parsed.articles[0].title, 'Only Item');
});

test('parses Atom 1.0 feed and prefers rel="alternate" link over rel="self"', () => {
  const xml = `<?xml version="1.0" encoding="utf-8"?>
  <feed xmlns="http://www.w3.org/2005/Atom">
    <title>Atom Publisher</title>
    <entry>
      <title>Atom Headline</title>
      <id>urn:uuid:1234</id>
      <link rel="self" href="https://news.example.com/atom.xml" />
      <link rel="alternate" href="https://news.example.com/atom-story" />
      <updated>2026-12-31T09:30:00Z</updated>
      <summary>${'Word '.repeat(120)}</summary>
    </entry>
  </feed>`;

  const parsed = parseFeedXml(xml, SOURCE);
  assert.equal(parsed.articles.length, 1);
  assert.equal(parsed.articles[0].link, 'https://news.example.com/atom-story');
  assert.ok(parsed.articles[0].excerpt.length <= LIMITS.EXCERPT_MAX_LENGTH + 1);
  assert.ok(parsed.articles[0].excerpt.endsWith('…'));
});

test('parses RSS 1.0 / RDF feed with dc:date', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/">
    <channel><title>RDF Feed</title></channel>
    <item>
      <title>RDF Story</title>
      <link>https://news.example.com/rdf-1</link>
      <dc:date>2026-12-31T08:00:00Z</dc:date>
      <description>RDF summary text.</description>
    </item>
  </rdf:RDF>`;

  const parsed = parseFeedXml(xml, SOURCE);
  assert.equal(parsed.articles.length, 1);
  assert.equal(parsed.articles[0].title, 'RDF Story');
  assert.equal(typeof parsed.articles[0].publishedAt, 'number');
});

test('throws clear error on empty or unrecognized XML', () => {
  assert.throws(() => parseFeedXml('', SOURCE), /empty/i);
  assert.throws(() => parseFeedXml('<html><body>Not RSS</body></html>', SOURCE), /Unrecognized/i);
});
