import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, loadBookmarks, nextSlug, normalizeUrl } from '../src/lib/bookmarks.ts';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
  assert.equal(normalizeUrl('https://example.com'), 'https://example.com/');
  assert.equal(normalizeUrl(' example.com:8080/path '), 'https://example.com:8080/path');
  assert.equal(normalizeUrl('http://example.com'), 'http://example.com/');
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
  assert.equal(normalizeUrl('ftp://example.com'), null);
  assert.equal(normalizeUrl('not a url'), null);
});

test('recovers from empty, corrupted, and non-array storage', () => {
  for (const raw of [null, '', '{', 'null', '{}', '"example.com"', '42']) {
    assert.deepEqual(loadBookmarks(raw).bookmarks, []);
  }
  assert.equal(loadBookmarks(null).recovered, false);
  assert.equal(loadBookmarks('{').recovered, true);
  assert.deepEqual(loadBookmarks('[]'), { bookmarks: [], recovered: false });
});

test('preserves valid saved records', () => {
  const saved = [{ url: 'https://example.com/', slug: 'mona-7fk2' }];
  assert.deepEqual(loadBookmarks(JSON.stringify(saved)), { bookmarks: saved, recovered: false });
});

test('migrates valid legacy entries, preserves valid records and drops malformed ones', () => {
  const raw = JSON.stringify([
    'example.com', { url: 'https://example.org' },
    { url: 'https://example.net', slug: 'mona-1' },
    { url: 'javascript:alert(1)', slug: 'mona-2' },
    { url: 'https://bad.example', slug: '<bad>' },
    { url: 5 }, null, 3,
    { url: 'https://duplicate.example', slug: 'mona-1' },
  ]);
  assert.deepEqual(loadBookmarks(raw), {
    bookmarks: [
      { url: 'https://example.com/', slug: 'mona-2' },
      { url: 'https://example.org/', slug: 'mona-3' },
      { url: 'https://example.net/', slug: 'mona-1' },
    ],
    recovered: true,
  });
});

test('generates distinct base62 slugs and formats the exact separator', () => {
  assert.equal(nextSlug(new Set(['mona-1', 'mona-2'])), 'mona-3');
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
