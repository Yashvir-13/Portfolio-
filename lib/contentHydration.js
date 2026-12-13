const DATE_FIELDS = ['date', 'updated_at', 'created_at'];
const VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov|m4v)([?#]|$)/i;
const NEON_STORAGE_RE = /^https:\/\/[^/]+\.storage\.[^/]+\.neon\.tech\//i;

/**
 * Re-hydrate serialized ISO timestamp strings back into Date instances after JSON caching.
 */
export function hydrateContentRow(row) {
  if (!row || typeof row !== 'object') return row ?? null;
  const copy = { ...row };
  for (const field of DATE_FIELDS) {
    const val = copy[field];
    if (typeof val === 'string' && val.length > 0) {
      const parsed = new Date(val);
      if (!Number.isNaN(parsed.getTime())) {
        copy[field] = parsed;
      }
    }
  }
  return copy;
}

/**
 * Re-hydrate an array of cached content rows.
 */
export function hydrateContentRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map(hydrateContentRow);
}

/**
 * Route oversized Neon Object Storage images through the sharp WebP proxy with immutable
 * CDN caching, leaving local assets, videos, and already-proxied URLs unchanged.
 */
export function optimizeMediaUrl(src, width = 1400) {
  const cleaned = String(src || '').trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('/') || VIDEO_EXT_RE.test(cleaned)) {
    return cleaned;
  }
  if (NEON_STORAGE_RE.test(cleaned)) {
    return `/api/proxy-image?url=${encodeURIComponent(cleaned)}&w=${width}`;
  }
  return cleaned;
}
