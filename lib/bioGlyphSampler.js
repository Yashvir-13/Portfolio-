export const DEFAULT_ABOUT_BIO_TEXT =
  "I'm Yashvir Singh. I study computer science, make software, take photographs, write sometimes, and have been trying to make films for longer than I'd like to admit. I tend to jump between things. I'm interested in cinema, photography, technology, writing, time, memory, and whatever keeps me awake at 2 AM. Anyway, here we are.";

const KEYWORD_MATCHERS = [
  { key: 'cs', pattern: /\b(computer science|software|computation|systems)\b/gi },
  { key: 'camera', pattern: /\b(camera|photographs?|photography|streets)\b/gi },
  { key: 'film', pattern: /\b(films?|cinema|movie)\b/gi },
  { key: 'late', pattern: /\b(2\s*am|awake|nights?|02:17)\b/gi },
];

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
 * Locate the nearest glyph metadata under a pointer coordinate.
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
 * Edge-connected flood-fill mask to strip a uniform bright background wall
 * so the subject silhouette floats naturally on pure #000000 with zero box edges.
 */
export function detectLightBackdropMask(gridColors, cols, rows) {
  const total = cols * rows;
  const mask = new Uint8Array(total);
  if (!cols || !rows) return mask;

  // Sample top-left & top-right corner patches to detect backdrop baseline
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let cornerCount = 0;
  const patchW = Math.max(1, Math.min(4, Math.floor(cols * 0.08)));
  const patchH = Math.max(1, Math.min(4, Math.floor(rows * 0.08)));

  for (let r = 0; r < patchH; r++) {
    for (let c = 0; c < patchW; c++) {
      for (const colIdx of [c, cols - 1 - c]) {
        const i = (r * cols + colIdx) * 3;
        sumR += gridColors[i];
        sumG += gridColors[i + 1];
        sumB += gridColors[i + 2];
        cornerCount += 1;
      }
    }
  }

  const bgR = sumR / cornerCount;
  const bgG = sumG / cornerCount;
  const bgB = sumB / cornerCount;
  const bgLum = (0.299 * bgR + 0.587 * bgG + 0.114 * bgB) / 255;

  // Only remove light/mid-light backdrops; dark backgrounds naturally drop out via minBrightness
  if (bgLum < 0.36) return mask;

  const isBgLike = (cellIdx, fromIdx = -1) => {
    const o = cellIdx * 3;
    const dr = gridColors[o] - bgR;
    const dg = gridColors[o + 1] - bgG;
    const db = gridColors[o + 2] - bgB;
    const distFromWall = Math.sqrt(dr * dr + dg * dg + db * db);
    const cellLum = (0.299 * gridColors[o] + 0.587 * gridColors[o + 1] + 0.114 * gridColors[o + 2]) / 255;
    if (distFromWall < 68 && cellLum >= bgLum - 0.22) return true;
    if (fromIdx >= 0 && cellLum >= bgLum - 0.14) {
      const po = fromIdx * 3;
      const stepDelta = Math.hypot(
        gridColors[o] - gridColors[po],
        gridColors[o + 1] - gridColors[po + 1],
        gridColors[o + 2] - gridColors[po + 2]
      );
      return stepDelta < 22 && distFromWall < 92;
    }
    return false;
  };

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Seed along top, left, and right outer borders
  for (let c = 0; c < cols; c++) {
    if (isBgLike(c)) {
      mask[c] = 1;
      queue[tail++] = c;
    }
  }
  for (let r = 1; r < rows; r++) {
    for (const c of [0, cols - 1]) {
      const idx = r * cols + c;
      if (!mask[idx] && isBgLike(idx)) {
        mask[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cr = Math.floor(cur / cols);
    const cc = cur % cols;
    const neighbors = [
      cr > 0 ? cur - cols : -1,
      cr + 1 < rows ? cur + cols : -1,
      cc > 0 ? cur - 1 : -1,
      cc + 1 < cols ? cur + 1 : -1,
    ];
    for (let k = 0; k < 4; k++) {
      const nb = neighbors[k];
      if (nb >= 0 && !mask[nb] && isBgLike(nb, cur)) {
        mask[nb] = 1;
        queue[tail++] = nb;
      }
    }
  }

  return mask;
}

/**
 * Sample an RGBA pixel buffer into an array of physics- and 3D-vortex-ready bio character glyphs.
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
  removeBackdrop = false,
  gamma = 1,
}) {
  if (!rgba || !width || !height || !cols || !rows) return [];
  const prose = String(bioText || DEFAULT_ABOUT_BIO_TEXT).replace(/\s+/g, ' ').trim() || 'YASHVIR ';
  const { sentences, keywords } = buildProseMetadata(prose);
  const cellW = canvasWidth / cols;
  const cellH = canvasHeight / rows;
  const centerX = canvasWidth * 0.5;
  const centerY = canvasHeight * 0.5;

  const gridColors = new Float32Array(cols * rows * 3);
  const gridLums = new Float32Array(cols * rows);

  for (let r = 0; r < rows; r++) {
    const py = Math.min(height - 1, Math.floor(((r + 0.5) / rows) * height));
    for (let c = 0; c < cols; c++) {
      const px = Math.min(width - 1, Math.floor(((c + 0.5) / cols) * width));
      const idx = (py * width + px) * 4;
      const a = (rgba[idx + 3] ?? 255) / 255;
      const gIdx = r * cols + c;
      gridColors[gIdx * 3] = rgba[idx] * a;
      gridColors[gIdx * 3 + 1] = rgba[idx + 1] * a;
      gridColors[gIdx * 3 + 2] = rgba[idx + 2] * a;
      gridLums[gIdx] =
        ((0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]) / 255) * a;
    }
  }

  const backdropMask = removeBackdrop
    ? detectLightBackdropMask(gridColors, cols, rows)
    : new Uint8Array(cols * rows);

  // Normalize contrast across subject pixels only (ignoring stripped wall backdrop)
  let maxSubjectLum = 0.25;
  if (removeBackdrop) {
    maxSubjectLum = 0;
    for (let i = 0; i < cols * rows; i++) {
      if (!backdropMask[i] && gridLums[i] > maxSubjectLum) {
        maxSubjectLum = gridLums[i];
      }
    }
    if (maxSubjectLum < 0.25) maxSubjectLum = 1;
  }

  const glyphs = [];
  let charCursor = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gIdx = r * cols + c;
      if (backdropMask[gIdx]) continue;

      let lum = gridLums[gIdx];
      if (removeBackdrop) {
        // Keep deep silhouettes softly visible inside the isolated subject while bright skin/features pop
        const norm = Math.min(1, lum / maxSubjectLum);
        lum = gamma !== 1 ? Math.pow(norm, gamma) : norm;
        // Soft bottom 6% feather so lower torso dissolves cleanly into #000000
        const bottomU = (rows - 1 - r) / Math.max(1, rows * 0.08);
        if (bottomU < 1) {
          lum *= Math.max(0, bottomU);
        }
      } else if (gamma !== 1 && lum > 0) {
        lum = Math.pow(lum, gamma);
      }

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
      const hash = Math.abs(Math.sin((r * 73 + c * 37) * 12.9898) * 43758.5453) % 1;
      const isEmber = Boolean(keyword);

      // 3D orbital vortex seed for chaotic entrance settling into silhouette
      const orbitAngle = Math.atan2(homeY - centerY, homeX - centerX) + hash * Math.PI * 2;
      const orbitRadius = 110 + hash * Math.max(canvasWidth, canvasHeight) * 0.72;
      const orbitZ = (hash - 0.45) * 480;
      const spinSpeed = (1.8 + hash * 2.5) * ((r + c) % 2 === 0 ? 1 : -1);
      const settleDelay = (1 - Math.min(1, lum)) * 0.24 + hash * 0.14;

      glyphs.push({
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        vx: 0,
        vy: 0,
        z: 0,
        scale: 1,
        char: ch || '·',
        brightness: Math.min(1, lum),
        isEmber,
        keyword,
        sentence: sentences[proseIdx] || prose,
        orbitAngle,
        orbitRadius,
        orbitZ,
        spinSpeed,
        settleDelay,
      });
    }
  }

  return glyphs;
}

/**
 * Evaluate 3D chaotic vortex convergence onto settled portrait home coordinates.
 */
export function evaluateStormEntrance(glyphs, progress = 1, canvasWidth = 400, canvasHeight = 520) {
  const cx = canvasWidth * 0.5;
  const cy = canvasHeight * 0.5;
  const focal = 440;
  let settledCount = 0;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const delay = g.settleDelay || 0;
    const localP = Math.max(
      0,
      Math.min(1, (progress - delay * 0.6) / Math.max(0.25, 1 - delay * 0.6))
    );
    if (localP >= 0.999) {
      g.x = g.homeX;
      g.y = g.homeY;
      g.z = 0;
      g.scale = 1;
      settledCount += 1;
      continue;
    }

    const ease = 1 - Math.pow(1 - localP, 3.6);
    const inv = 1 - ease;
    const theta = (g.orbitAngle || 0) + inv * (g.spinSpeed || 1.5) * 1.65;
    const r = (g.orbitRadius || 160) * Math.pow(inv, 1.4);
    const tilt = 0.45;

    const stormX = cx + Math.cos(theta) * r;
    const stormY = cy + Math.sin(theta) * r * Math.cos(tilt);
    const stormZ = (g.orbitZ || 0) * inv + Math.sin(theta) * r * Math.sin(tilt);

    const worldX = stormX * inv + g.homeX * ease;
    const worldY = stormY * inv + g.homeY * ease;
    const persp = focal / Math.max(95, focal + stormZ);

    g.x = cx + (worldX - cx) * persp;
    g.y = cy + (worldY - cy) * persp;
    g.z = stormZ;
    g.scale = persp * inv + ease;
  }

  return settledCount === glyphs.length;
}

/**
 * Advance one frame of cursor repulsion/attraction and damped spring return.
 * Returns true if any glyph is still displaced or moving above epsilon.
 */
export function stepGlyphPhysics(
  glyphs,
  pointer = { x: -9999, y: -9999, active: false, attract: false },
  { radius = 48, force = 2.6, stiffness = 0.095, damping = 0.8 } = {}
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
    g.z = 0;
    g.scale = 1;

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
