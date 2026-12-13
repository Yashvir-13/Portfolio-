import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHomeData } from '../lib/homeData.js';

test('buildHomeData supplies 4 projects, 6 Lighttable-ready photos, and clean fallbacks on empty DB', () => {
  const result = buildHomeData({});
  assert.equal(result.featuredProjects.length, 4);
  assert.equal(result.featuredPhotos.length, 6);
  assert.equal(result.featuredWritings.length, 3);
  assert.equal(result.featuredWritings[0].slug, 'again');
  assert.equal(result.featuredWritings[0].kind, 'POEM');
  assert.ok(result.featuredWritings[0].stanzaLines.length >= 2);
  assert.ok(result.activeFilm.slug);
  assert.equal(result.activeNotes.length, 2);
  assert.equal(result.activeNotYet.length, 2);
  for (const photo of result.featuredPhotos) {
    assert.ok(photo.id);
    assert.ok(photo.hero_image);
    assert.notEqual(photo.location, 'UNKNOWN');
  }
});

test('buildHomeData strips UNKNOWN metadata noise and deduplicates DB photos against fallbacks', () => {
  const result = buildHomeData({
    films: [{ slug: 'test-film', title: 'Test Film', metadata: { duration: 'UNKNOWN' }, date: new Date('2025-05-01') }],
    photos: [
      { id: 'p1', title: 'Sky', hero_image: '/images/sky.jpg', metadata: { location: 'UNKNOWN' }, date: new Date('2026-02-01') },
      { id: 'p2', title: 'Rain', hero_image: 'https://cdn.example/rain.jpg', metadata: { location: 'ARCHIVE' }, date: new Date('2026-02-02') },
    ],
    writings: [
      { slug: 'an-old-man', title: 'An Old Man', type: 'fragment', body: 'I saw an old man.\nI saw him weep.', date: new Date('2025-01-01') },
      {
        slug: 'second-verse',
        title: 'Second',
        type: 'poem',
        excerpt: 'others jumped in vainThey all stood Photo by Steve A Johnson on Unsplash',
        date: new Date('2025-02-01'),
      },
      {
        slug: 'third-verse',
        title: 'Third',
        type: 'essay',
        body: '<p>Verse line</p><figcaption>Photo by <a>Steve A Johnson</a> on <a>Unsplash</a></figcaption><p>Imagine drawing a picture.</p>',
        date: new Date('2025-03-01'),
      },
    ],
  });
  assert.equal(result.activeFilm.duration, '');
  assert.equal(result.featuredPhotos[0].location, '');
  assert.equal(result.featuredPhotos[1].location, 'ARCHIVE');
  assert.equal(result.featuredPhotos.length, 6);
  assert.equal(result.featuredWritings.length, 3);
  assert.equal(result.featuredWritings[1].preview, 'others jumped in vain. They all stood');
  assert.equal(result.featuredWritings[2].preview, 'Verse line Imagine drawing a picture.');
  assert.deepEqual(result.featuredWritings[2].bodyLines, ['Verse line', 'Imagine drawing a picture.']);
});

test('buildHomeData avoids duplicate project slugs when DB contains only a single later project', () => {
  const result = buildHomeData({
    projects: [{ slug: 'fathom', title: 'Fathom', date: new Date('2026-01-01') }],
  });
  const slugs = result.featuredProjects.map((p) => p.slug);
  assert.equal(slugs.length, 4);
  assert.equal(new Set(slugs).size, 4);
});

test('buildHomeData formats poem stanzaLines, decodes essay entities, and excludes video backdrops', () => {
  const result = buildHomeData({
    writings: [
      {
        slug: 'long-poem',
        title: 'Long Poem',
        type: 'poem',
        date: new Date('2026-03-01'),
        body: 'Line one\n\nLine two\nLine three\nLine four\nLine five\nLine six',
        hero_image: 'https://example.com/reel.mp4',
      },
      {
        slug: 'quiet-essay',
        title: 'Quiet Essay',
        type: 'essay',
        date: new Date('2025-11-10'),
        body: '<p>Notes on&nbsp;memory &amp; cinema&#8217;s stillness&hellip;</p><p>others jumped in vainThey all stood</p><div class="subscription-widget-wrap">Subscribe</div>',
        hero_image: 'https://example.com/clip.mov#t=1',
        thumbnail: 'https://youtu.be/dQw4w9WgXcQ',
      },
      {
        slug: 'hindi-poem',
        title: 'कविता',
        type: 'poem',
        date: new Date('2026-04-01'),
        body: '<p>पहली पंक्ति<br class="ProseMirror-trailingBreak">दूसरी पंक्ति</p>',
      },
    ],
  });

  assert.equal(result.featuredWritings.length, 3);
  assert.deepEqual(result.featuredWritings[0].stanzaLines, [
    'Line one',
    'Line two',
    'Line three',
    'Line four',
    'Line five…',
  ]);
  assert.equal(result.featuredWritings[0].backdropImage, null);

  assert.deepEqual(result.featuredWritings[1].stanzaLines, []);
  assert.equal(
    result.featuredWritings[1].pullQuote,
    'Notes on memory & cinema’s stillness… others jumped in vain. They all stood'
  );
  assert.equal(
    result.featuredWritings[1].backdropImage,
    'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'
  );

  assert.deepEqual(result.featuredWritings[2].stanzaLines, ['पहली पंक्ति', 'दूसरी पंक्ति']);
});
