import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FALLBACK_WEBGL_TEXTURES,
  getWebglFallbackUrl,
  resolveWebglTextureUrl,
} from '../lib/webglTextureUrl.js';

test('resolveWebglTextureUrl uses compressed 512px WebP thumbs locally and w=512 proxy remotely', () => {
  assert.equal(resolveWebglTextureUrl('/images/sky.jpg', 0), '/images/thumbs/sky.webp');
  assert.equal(resolveWebglTextureUrl('/images/thumbs/tree.webp', 1), '/images/thumbs/tree.webp');
  assert.equal(
    resolveWebglTextureUrl('https://cdn.example.com/photo.jpg?size=lg', 1),
    '/api/proxy-image?url=https%3A%2F%2Fcdn.example.com%2Fphoto.jpg%3Fsize%3Dlg&w=512'
  );
  assert.equal(resolveWebglTextureUrl('', 2), getWebglFallbackUrl(2));
});

test('FALLBACK_WEBGL_TEXTURES contains strictly photography assets and zero project shots', () => {
  for (const url of FALLBACK_WEBGL_TEXTURES) {
    assert.ok(!/sonus|asteria|fathom|multiagent|swarm|nyayabot/i.test(url));
  }
});
