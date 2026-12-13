import test from 'node:test';
import assert from 'node:assert/strict';
import { hydrateContentRow, hydrateContentRows, optimizeMediaUrl } from '../lib/contentHydration.js';

test('hydrateContentRow restores Date instances from cached ISO strings', () => {
  const cached = {
    slug: 'again',
    title: 'Again',
    date: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-02-01T12:00:00.000Z',
    created_at: null,
  };
  const hydrated = hydrateContentRow(cached);
  assert.ok(hydrated.date instanceof Date);
  assert.equal(hydrated.date.getFullYear(), 2026);
  assert.ok(hydrated.updated_at instanceof Date);
  assert.equal(hydrated.created_at, null);
  assert.equal(hydrateContentRow(null), null);
  assert.deepEqual(hydrateContentRows([cached]).length, 1);
});

test('optimizeMediaUrl proxies Neon Storage images via sharp endpoint while leaving local/video URLs intact', () => {
  const neonImg =
    'https://br-small-cake-aejouazn.storage.c-2.us-east-2.aws.neon.tech/media/uploads/snap.jpg';
  assert.equal(
    optimizeMediaUrl(neonImg, 1400),
    `/api/proxy-image?url=${encodeURIComponent(neonImg)}&w=1400`
  );

  const neonVideo =
    'https://br-small-cake-aejouazn.storage.c-2.us-east-2.aws.neon.tech/media/uploads/clip.mp4';
  assert.equal(optimizeMediaUrl(neonVideo, 1400), neonVideo);

  assert.equal(optimizeMediaUrl('/images/sky.jpg', 1400), '/images/sky.jpg');
  assert.equal(
    optimizeMediaUrl('/api/proxy-image?url=https%3A%2F%2Fx.test%2Fa.jpg&w=512', 1400),
    '/api/proxy-image?url=https%3A%2F%2Fx.test%2Fa.jpg&w=512'
  );
  assert.equal(optimizeMediaUrl('https://img.youtube.com/vi/abc/maxresdefault.jpg', 1400), 'https://img.youtube.com/vi/abc/maxresdefault.jpg');
});
