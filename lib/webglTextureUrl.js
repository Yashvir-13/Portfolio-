export const FALLBACK_WEBGL_TEXTURES = [
  '/images/thumbs/sky.webp',
  '/images/thumbs/tree.webp',
  '/images/thumbs/flames.webp',
];

export function getWebglFallbackUrl(index = 0) {
  const safeIdx = Math.abs(Math.floor(Number(index) || 0)) % FALLBACK_WEBGL_TEXTURES.length;
  return FALLBACK_WEBGL_TEXTURES[safeIdx];
}

/**
 * Resolves a compressed WebGL texture URL so the R3F carousel renders fast,
 * lightweight <=512px photography textures immediately while leaving DOM
 * <ArchiveMedia> remote URLs untouched.
 */
export function resolveWebglTextureUrl(src, fallbackIndex = 0) {
  const cleaned = String(src || '').trim();
  if (!cleaned) return getWebglFallbackUrl(fallbackIndex);

  if (cleaned.startsWith('/images/thumbs/')) {
    return cleaned;
  }

  const localMatch = cleaned.match(/^\/images\/([^/?#]+)\.(?:jpe?g|png|webp)$/i);
  if (localMatch) {
    return `/images/thumbs/${localMatch[1]}.webp`;
  }

  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }

  if (/^https?:\/\//i.test(cleaned)) {
    return `/api/proxy-image?url=${encodeURIComponent(cleaned)}&w=512`;
  }

  return getWebglFallbackUrl(fallbackIndex);
}
