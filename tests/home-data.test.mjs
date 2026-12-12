import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHomeData } from '../lib/homeData.js';

test('buildHomeData supplies 4 projects, 6 Lighttable-ready photos, and clean fallbacks on empty DB', () => {
  const result = buildHomeData({});
  assert.equal(result.featuredProjects.length, 4);
  assert.equal(result.featuredPhotos.length, 6);
  assert.ok(result.featuredWritings.length >= 1);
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
