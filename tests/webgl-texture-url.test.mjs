import test from 'node:test';
import assert from 'node:assert/strict';
import { getWebglFallbackUrl, resolveWebglTextureUrl } from '../lib/webglTextureUrl.js';

test('resolveWebglTextureUrl preserves local /images assets and proxies remote URLs for WebGL CORS', () => {
  assert.equal(resolveWebglTextureUrl('/images/sky.jpg', 0), '/images/sky.jpg');
  assert.equal(
    resolveWebglTextureUrl('https://cdn.example.com/photo.jpg?size=lg', 1),
    '/api/proxy-image?url=https%3A%2F%2Fcdn.example.com%2Fphoto.jpg%3Fsize%3Dlg'
  );
  assert.equal(resolveWebglTextureUrl('', 2), getWebglFallbackUrl(2));
});
