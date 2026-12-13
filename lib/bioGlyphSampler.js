export const DEFAULT_ABOUT_BIO_TEXT =
  "I'm Yashvir Singh. I study computer science, make software, take photographs, write sometimes, and have been trying to make films for longer than I'd like to admit. I tend to jump between things. I'm interested in cinema, photography, technology, writing, time, memory, and whatever keeps me awake at 2 AM. Anyway, here we are.";

/**
 * Strip HTML tags from CMS about_text and return compact prose for bio-glyph mapping.
 */
export function stripBioPlainText(rawBio) {
  const cleaned = String(rawBio || '')
    .replace(/<\/(?:p|div|li|h[1-6])>|<br\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || DEFAULT_ABOUT_BIO_TEXT;
}

const KEYWORD_MATCHERS = [
  { key: 'cs', pattern: /\b(computer science|software|computation|systems)\b/gi },
  { key: 'camera', pattern: /\b(camera|photographs?|photography|streets)\b/gi },
  { key: 'film', pattern: /\b(films?|cinema|movie)\b/gi },
  { key: 'late', pattern: /\b(2\s*am|awake|nights?|02:17)\b/gi },
];

/**
 * Map every character index in prose to its enclosing sentence and optional keyword theme.
 */
export function buildProseMetadata(prose) {
  const len = prose.length;
  const sentences = new Array(len).fill(prose);
  const keywords = new Array(len).fill(null);

  let start = 0;
  for (let i = 0; i < len; i++) {
    const ch = prose[i];
    if (ch === '.' || ch === '!' || ch === '?') {
      const sentence = prose.slice(start, i + 1).trim();
      for (let j = start; j <= i; j++) {
        sentences[j] = sentence || prose;
      }
      start = i + 1;
    }
  }
  if (start < len) {
    const tail = prose.slice(start).trim() || prose;
    for (let j = start; j < len; j++) {
      sentences[j] = tail;
    }
  }

  for (const matcher of KEYWORD_MATCHERS) {
    matcher.pattern.lastIndex = 0;
    let m;
    while ((m = matcher.pattern.exec(prose)) !== null) {
      for (let j = m.index; j < m.index + m[0].length && j < len; j++) {
        keywords[j] = matcher.key;
      }
    }
  }

  return { sentences, keywords };
}

/**
 * Locate the nearest glyph metadata under a pointer coordinate for hover reading & keyword cards.
 */
export function findHoveredGlyphMeta(glyphs, px, py, maxRadius = 42) {
  let nearestDist = maxRadius * maxRadius;
  let nearest = null;
  let keywordDist = maxRadius * maxRadius;
  let keywordHit = null;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const dx = g.x - px;
    const dy = g.y - py;
    const d2 = dx * dx + dy * dy;
    if (d2 < nearestDist) {
      nearestDist = d2;
      nearest = g;
    }
    if (g.keyword && d2 < keywordDist) {
      keywordDist = d2;
      keywordHit = g;
    }
  }

  return {
    sentence: nearest?.sentence || null,
    keyword: keywordHit?.keyword || nearest?.keyword || null,
  };
}

/**
 * Sample an RGBA pixel buffer into an array of physics-ready bio character glyphs.
 */
export function sampleLuminanceGridToGlyphs({
  rgba,
  width,
  height,
  cols,
  rows,
  canvasWidth,
  canvasHeight,
  bioText,
  minBrightness = 0.08,
}) {
  if (!rgba || !width || !height || !cols || !rows) return [];
  const prose = String(bioText || DEFAULT_ABOUT_BIO_TEXT).replace(/\s+/g, ' ').trim() || 'YASHVIR ';
  const { sentences, keywords } = buildProseMetadata(prose);
  const cellW = canvasWidth / cols;
  const cellH = canvasHeight / rows;
  const glyphs = [];
  let charCursor = 0;

  for (let r = 0; r < rows; r++) {
    const py = Math.min(height - 1, Math.floor(((r + 0.5) / rows) * height));
    for (let c = 0; c < cols; c++) {
      const px = Math.min(width - 1, Math.floor(((c + 0.5) / cols) * width));
      const idx = (py * width + px) * 4;
      const alpha = (rgba[idx + 3] ?? 255) / 255;
      const lum =
        ((0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]) / 255) * alpha;

      if (lum < minBrightness) continue;

      let proseIdx = charCursor % prose.length;
      let ch = prose[proseIdx];
      charCursor += 1;
      if (ch === ' ') {
        proseIdx = charCursor % prose.length;
        ch = prose[proseIdx];
        charCursor += 1;
      }

      const homeX = (c + 0.5) * cellW;
      const homeY = (r + 0.5) * cellH;
      const keyword = keywords[proseIdx] || null;
      const isEmber = Boolean(keyword) || (lum >= 0.34 && lum <= 0.44 && (r + c) % 7 === 0);

      glyphs.push({
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        vx: 0,
        vy: 0,
        char: ch || '·',
        brightness: Math.min(1, lum),
        isEmber,
        keyword,
        sentence: sentences[proseIdx] || prose,
      });
    }
  }

  return glyphs;
}

/**
 * Advance one frame of cursor repulsion/attraction and damped spring return.
 * Returns true if any glyph is still displaced or moving above epsilon.
 */
export function stepGlyphPhysics(
  glyphs,
  pointer = { x: -9999, y: -9999, active: false, attract: false },
  { radius = 88, force = 6.5, stiffness = 0.085, damping = 0.82 } = {}
) {
  let activeMotion = false;
  const radiusSq = radius * radius;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];

    if (pointer.active) {
      const dx = g.x - pointer.x;
      const dy = g.y - pointer.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.01 && distSq < radiusSq) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / radius;
        const dir = pointer.attract ? -1 : 1;
        const push = dir * falloff * force;
        g.vx += (dx / dist) * push;
        g.vy += (dy / dist) * push;
      }
    }

    g.vx += (g.homeX - g.x) * stiffness;
    g.vy += (g.homeY - g.y) * stiffness;
    g.vx *= damping;
    g.vy *= damping;
    g.x += g.vx;
    g.y += g.vy;

    if (
      Math.abs(g.vx) > 0.04 ||
      Math.abs(g.vy) > 0.04 ||
      Math.abs(g.homeX - g.x) > 0.25 ||
      Math.abs(g.homeY - g.y) > 0.25
    ) {
      activeMotion = true;
    }
  }

  return activeMotion;
}
