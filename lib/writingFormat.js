const HTML_ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
  '&nbsp;': ' ',
};

/**
 * Resolve a YouTube or direct media URL into a preview image URL.
 */
export function getWritingThumbnailUrl(url) {
  if (!url) return '';
  const ytMatch = String(url).match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i
  );
  if (ytMatch) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
  }
  return url;
}

/**
 * Legacy-compatible plain-text cleaner used by homeData preview/bodyLines contracts.
 */
export function cleanWritingText(raw) {
  return String(raw || '')
    .replace(/<\/?(?:a|span|em|strong|b|i|u|code)\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/Photo\s+by[\s\S]{1,120}?on\s+Unsplash\.?/gi, '')
    .replace(/\b([a-z]{2,})([A-Z][a-z]+)\b/g, '$1. $2')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Strip Substack widgets/HTML tags and decode entities while preserving intentional line breaks.
 */
export function decodeWritingHtml(raw) {
  return String(raw || '')
    .replace(/<div class="subscription-widget-wrap(?:-editor)?[^>]*>[\s\S]*?<\/div>(?:\s*<\/div>)?/gi, '')
    .replace(/<form class="subscription-widget[^>]*>[\s\S]*?<\/form>/gi, '')
    .replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi, '')
    .replace(/<(?:\/p|br\b[^>]*|\/div|\/li|\/h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(
      /&(?:amp|lt|gt|quot|#39|rsquo|lsquo|rdquo|ldquo|mdash|ndash|hellip|nbsp);|&#(\d+);|&#x([0-9a-f]+);/gi,
      (entity, dec, hex) => {
        if (dec) return String.fromCodePoint(Number.parseInt(dec, 10));
        if (hex) return String.fromCodePoint(Number.parseInt(hex, 16));
        return HTML_ENTITY_MAP[entity.toLowerCase()] ?? entity;
      }
    )
    .replace(/Photo\s+by[\s\S]{1,120}?on\s+Unsplash\.?/gi, '')
    .replace(/\b([a-z]{2,})([A-Z][a-z]+)\b/g, '$1. $2')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n');
}

/**
 * Truncate prose cleanly at a word boundary with an ellipsis.
 */
export function truncateAtWordBoundary(text, maxChars) {
  const collapsed = String(text || '').replace(/\s+/g, ' ').trim();
  if (!collapsed || collapsed.length <= maxChars) return collapsed;
  const slice = collapsed.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(' ');
  const boundary = lastSpace > Math.floor(maxChars * 0.5) ? slice.slice(0, lastSpace) : slice;
  return `${boundary.trimEnd()}…`;
}

/**
 * Resolve a non-video archival backdrop plate URL for a writing piece.
 */
export function resolveWritingBackdrop(piece) {
  for (const rawUrl of [piece?.hero_image, piece?.thumbnail]) {
    const candidate = getWritingThumbnailUrl(rawUrl || '');
    if (!candidate) continue;
    if (/\.(mp4|webm|ogg|mov|m4v)([?#]|$)/i.test(candidate)) continue;
    return candidate;
  }
  return null;
}

function resolveYear(dateVal, fallback = '2025') {
  if (!dateVal) return fallback;
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return String(parsed.getFullYear());
}

/**
 * Normalize a poem/essay/fragment DB row into preview-ready fields for `/` and `/writing`.
 */
export function formatWritingEntry(piece = {}) {
  const cleanBody = cleanWritingText(piece.body);

  const bodyLines = cleanBody
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !/^Photo\s+by\b|^on\s+Unsplash$/i.test(line))
    .slice(0, 6);

  const cleanedExcerpt = cleanWritingText(piece.excerpt);
  const previewSource = (cleanedExcerpt || bodyLines.join(' ') || piece.title || '')
    .replace(/Photo\s+by[\s\S]{1,120}?on\s+Unsplash\.?/gi, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
  const preview =
    previewSource.length > 180 ? `${previewSource.slice(0, 177).trim()}...` : previewSource;

  const rawKind = String(piece.type || piece.kind || '').trim().toUpperCase();
  const kind = rawKind && rawKind !== 'UNKNOWN' ? rawKind : 'FRAGMENT';

  let stanzaLines = [];
  let pullQuote = '';

  if (kind === 'POEM') {
    const bodySource = String(piece.body || '').trim() ? piece.body : piece.excerpt || '';
    const rawStanza = decodeWritingHtml(bodySource)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !/^Photo\s+by\b|^on\s+Unsplash$/i.test(line));
    if (rawStanza.length > 5) {
      stanzaLines = rawStanza.slice(0, 5);
      stanzaLines[4] = `${stanzaLines[4].replace(/[.,;:\s]+$/, '')}…`;
    } else {
      stanzaLines = rawStanza;
    }
  } else {
    const richSource = decodeWritingHtml(piece.excerpt || piece.body || '');
    pullQuote = truncateAtWordBoundary(richSource, kind === 'ESSAY' ? 185 : 150);
  }

  return {
    slug: String(piece.slug || ''),
    title: String(piece.title || 'Untitled'),
    preview,
    bodyLines: bodyLines.length > 0 ? bodyLines : [preview],
    stanzaLines,
    pullQuote,
    backdropImage: resolveWritingBackdrop(piece),
    kind,
    year: resolveYear(piece.date, '2025'),
  };
}

/**
 * Count formatted writing entries by form for `/writing` filter tabs.
 */
export function getWritingFormCounts(items = []) {
  const counts = { ALL: items.length, POEM: 0, ESSAY: 0, FRAGMENT: 0 };
  for (const item of items) {
    const k = String(item?.kind || 'FRAGMENT').toUpperCase();
    if (k === 'POEM') counts.POEM += 1;
    else if (k === 'ESSAY') counts.ESSAY += 1;
    else counts.FRAGMENT += 1;
  }
  return counts;
}

/**
 * Filter formatted writing entries by form (`ALL` | `POEM` | `ESSAY` | `FRAGMENT`).
 */
export function filterWritingsByForm(items = [], form = 'ALL') {
  const normalized = String(form || 'ALL').toUpperCase();
  if (normalized === 'ALL') return items;
  return items.filter((item) => String(item?.kind || '').toUpperCase() === normalized);
}
