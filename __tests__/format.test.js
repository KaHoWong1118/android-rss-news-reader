import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeHtmlEntities,
  formatLastUpdated,
  formatRelativeTime,
  getCanonicalUrlKey,
  getDomainLabel,
  isSafeHttpUrl,
  normalizeFeedUrl,
  stripHtmlToText,
  truncateExcerpt,
} from '../src/utils/format.js';

test('isSafeHttpUrl allows http/https and rejects dangerous schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com/news'), true);
  assert.equal(isSafeHttpUrl('http://example.com/rss.xml'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('file:///etc/passwd'), false);
  assert.equal(isSafeHttpUrl('intent://scan/#Intent;end'), false);
  assert.equal(isSafeHttpUrl(''), false);
  assert.equal(isSafeHttpUrl(null), false);
});

test('normalizeFeedUrl adds https and validates domain', () => {
  const ok = normalizeFeedUrl('feeds.bbci.co.uk/news/world/rss.xml');
  assert.equal(ok.valid, true);
  assert.equal(ok.url, 'https://feeds.bbci.co.uk/news/world/rss.xml');

  const badScheme = normalizeFeedUrl('javascript:alert(1)');
  assert.equal(badScheme.valid, false);

  const noDot = normalizeFeedUrl('localhost');
  assert.equal(noDot.valid, false);

  const empty = normalizeFeedUrl('   ');
  assert.equal(empty.valid, false);
});

test('getCanonicalUrlKey normalizes www and trailing slashes', () => {
  assert.equal(
    getCanonicalUrlKey('https://www.Example.com/news/story/'),
    getCanonicalUrlKey('http://example.com/news/story')
  );
});

test('getDomainLabel removes www prefix', () => {
  assert.equal(getDomainLabel('https://www.cbc.ca/news'), 'cbc.ca');
  assert.equal(getDomainLabel('invalid'), 'Source');
});

test('stripHtmlToText removes tags, scripts, and decodes entities', () => {
  const html =
    '<p>Hello <b>world</b> &amp; &#39;friends&#39;!</p><script>evil()</script><style>.x{}</style>';
  assert.equal(stripHtmlToText(html), "Hello world & 'friends'!");
  assert.equal(decodeHtmlEntities('A &mdash; B &hellip;'), 'A — B …');
});

test('truncateExcerpt cuts on word boundaries and appends ellipsis', () => {
  const longText = 'One two three four five six seven eight nine ten eleven twelve';
  const truncated = truncateExcerpt(longText, 25);
  assert.ok(truncated.endsWith('…'));
  assert.ok(truncated.length <= 26);
  assert.equal(truncateExcerpt('Short text', 50), 'Short text');
});

test('formatRelativeTime and formatLastUpdated return readable labels', () => {
  const now = Date.UTC(2026, 11, 31, 12, 0, 0);
  assert.equal(formatRelativeTime(now - 20 * 1000, now), 'Just now');
  assert.equal(formatRelativeTime(now - 12 * 60 * 1000, now), '12m ago');
  assert.equal(formatRelativeTime(now - 3 * 3600 * 1000, now), '3h ago');
  assert.equal(formatRelativeTime(now - 2 * 86400 * 1000, now), '2d ago');
  assert.equal(formatRelativeTime(null, now), 'Undated');
  assert.equal(formatLastUpdated(now - 30 * 1000, now), 'Updated just now');
  assert.equal(formatLastUpdated(now - 5 * 60 * 1000, now), 'Updated 5m ago');
  assert.equal(formatLastUpdated(null, now), 'Not yet updated');
});
