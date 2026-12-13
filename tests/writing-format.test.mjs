import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatWritingEntry,
  getWritingFormCounts,
  filterWritingsByForm,
} from '../lib/writingFormat.js';

test('formatWritingEntry extracts poem stanzaLines and essay pullQuote cleanly', () => {
  const poem = formatWritingEntry({
    slug: 'rain',
    title: 'Rain',
    type: 'poem',
    date: new Date('2026-01-10'),
    body: 'Line one\nLine two\nLine three\nLine four\nLine five\nLine six',
  });
  assert.equal(poem.kind, 'POEM');
  assert.equal(poem.year, '2026');
  assert.deepEqual(poem.stanzaLines, [
    'Line one',
    'Line two',
    'Line three',
    'Line four',
    'Line five…',
  ]);

  const essay = formatWritingEntry({
    slug: 'notes-on-light',
    title: 'Notes on Light',
    type: 'essay',
    date: '2025-07-04T00:00:00.000Z',
    body: '<p>A frame holds&nbsp;silence &amp; memory&#8217;s echo.</p>',
  });
  assert.equal(essay.kind, 'ESSAY');
  assert.equal(essay.year, '2025');
  assert.equal(essay.pullQuote, 'A frame holds silence & memory’s echo.');
});

test('getWritingFormCounts and filterWritingsByForm count and filter entries cleanly', () => {
  const items = [
    { slug: 'a', kind: 'POEM' },
    { slug: 'b', kind: 'ESSAY' },
    { slug: 'c', kind: 'ESSAY' },
    { slug: 'd', kind: 'FRAGMENT' },
  ];
  assert.deepEqual(getWritingFormCounts(items), {
    ALL: 4,
    POEM: 1,
    ESSAY: 2,
    FRAGMENT: 1,
  });
  assert.deepEqual(
    filterWritingsByForm(items, 'ESSAY').map((i) => i.slug),
    ['b', 'c']
  );
  assert.equal(filterWritingsByForm(items, 'ALL').length, 4);
});
