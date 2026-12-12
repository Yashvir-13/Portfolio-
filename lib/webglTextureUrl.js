export const FALLBACK_WEBGL_TEXTURES = [
  '/images/sky.jpg',
  '/images/tree.jpg',
  '/images/flames.jpg',
  '/images/sonus.jpg',
  '/images/asteria.jpg',
  '/images/fathom.png',
];

export function getWebglFallbackUrl(index = 0) {
  const safeIdx = Math.abs(Math.floor(Number(index) || 0)) % FALLBACK_WEBGL_TEXTURES.length;
  return FALLBACK_WEBGL_TEXTURES[safeIdx];
}

/**
 * Resolves a texture source for WebGL canvas consumption: local `/images/*` load directly,
 * while external URLs proxy through `/api/proxy-image` so WebGL texture uploads stay CORS-safe
 * without altering DOM `<ArchiveMedia>` remote CDN loading.
 */
export function resolveWebglTextureUrl(src, fallbackIndex = 0) {
  const cleaned = String(src || '').trim();
  if (!cleaned) return getWebglFallbackUrl(fallbackIndex);
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return `/api/proxy-image?url=${encodeURIComponent(cleaned)}`;
  }
  return getWebglFallbackUrl(fallbackIndex);
}
