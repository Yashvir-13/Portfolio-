'use client';

import { useEffect, useRef, useState } from 'react';
import ZoomAperture from './ZoomAperture';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import {
  evaluateStormEntrance,
  sampleLuminanceGridToGlyphs,
  stripBioPlainText,
} from '@/lib/bioGlyphSampler';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './BioGlyphPortrait.module.css';

const STORM_DURATION_MS = 2300;

/**
 * BioGlyphPortrait — High-resolution (~104x138) monochrome portrait woven from sequential
 * bio characters with normalized luminance contrast, soft frame edge feathering (never oval
 * cropped), and a 3D orbital vortex entrance storm that converges smoothly into form.
 * Groups canvas font state changes into 4 tonal buckets for 60fps convergence.
 */
export default function BioGlyphPortrait({
  src,
  bioText = '',
  portraitClassName = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const glyphsRef = useRef([]);
  const offscreenPausedRef = useRef(false);
  const stormStartRef = useRef(null);
  const stormSettledRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState('glyphs');
  const [paused, setPaused] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const resolvedSrc = optimizeMediaUrl(src || '/images/sky.jpg', 640);
  const plainBio = stripBioPlainText(bioText);
  const showPhotoFallback = prefersReducedMotion || mode === 'photo' || loadFailed;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || showPhotoFallback) return undefined;

    let cancelled = false;
    let rafId = null;

    const drawFrame = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = wrap.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const glyphs = glyphsRef.current;
      const cols = w < 340 ? 78 : 104;
      const baseCell = Math.max(3.6, (w / cols) * 1.18);

      // Partition settled glyphs across 4 tonal tiers to avoid per-character ctx.font switches
      if (stormSettledRef.current) {
        const tiers = [
          { font: `300 ${(baseCell * 0.78).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `400 ${(baseCell * 0.96).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `500 ${(baseCell * 1.12).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `600 ${(baseCell * 1.24).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        ];
        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          const b = g.brightness;
          const tierIdx = b > 0.76 ? 3 : b > 0.52 ? 2 : b > 0.28 ? 1 : 0;
          tiers[tierIdx].items.push(g);
        }
        for (let t = 0; t < tiers.length; t++) {
          const tier = tiers[t];
          if (!tier.items.length) continue;
          ctx.font = tier.font;
          for (let j = 0; j < tier.items.length; j++) {
            const g = tier.items[j];
            const lum = Math.round(145 + g.brightness * 110);
            const alpha = Math.min(1, 0.14 + g.brightness * 0.86).toFixed(2);
            ctx.fillStyle = `rgba(${lum}, ${Math.round(lum * 0.99)}, ${Math.round(lum * 0.96)}, ${alpha})`;
            ctx.fillText(g.char, g.x, g.y);
          }
        }
        return;
      }

      // During 3D vortex convergence: project per-glyph perspective size smoothly
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const pScale = g.scale || 1;
        const depthFade = g.z ? Math.max(0.18, Math.min(1.2, 1 - g.z / 520)) : 1;
        const pxSize = Math.max(3.2, baseCell * (0.82 + g.brightness * 0.42) * pScale);
        const alpha = Math.min(1, (0.14 + g.brightness * 0.86) * depthFade).toFixed(2);
        const lum = Math.round(160 + g.brightness * 95);

        ctx.font = `400 ${pxSize.toFixed(1)}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = `rgba(${lum}, ${Math.round(lum * 0.99)}, ${Math.round(lum * 0.96)}, ${alpha})`;
        ctx.fillText(g.char, g.x, g.y);
      }
    };

    const tick = (now) => {
      if (cancelled || paused || offscreenPausedRef.current) {
        rafId = null;
        return;
      }

      const glyphs = glyphsRef.current;
      const rect = wrap.getBoundingClientRect();

      if (!stormSettledRef.current && glyphs.length > 0) {
        if (stormStartRef.current === null) stormStartRef.current = now;
        const elapsed = now - stormStartRef.current;
        const p = Math.min(1, elapsed / STORM_DURATION_MS);
        const allSettled = evaluateStormEntrance(glyphs, p, rect.width, rect.height);
        drawFrame();
        if (allSettled || p >= 1) {
          stormSettledRef.current = true;
          drawFrame();
          rafId = null;
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        drawFrame();
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (
        !cancelled &&
        !paused &&
        !offscreenPausedRef.current &&
        !stormSettledRef.current &&
        rafId === null
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const buildGrid = (img) => {
      if (cancelled) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(300, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w < 340 ? 78 : 104;
      const rows = Math.max(88, Math.round((cols * h) / w));

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
      const cr = cols / rows;
      let dw = cols;
      let dh = rows;
      let ox = 0;
      let oy = 0;
      if (ir > cr) {
        dw = rows * ir;
        ox = (cols - dw) / 2;
      } else {
        dh = cols / ir;
        oy = (rows - dh) / 2;
      }
      offCtx.drawImage(img, ox, oy, dw, dh);

      const rgba = offCtx.getImageData(0, 0, cols, rows).data;
      glyphsRef.current = sampleLuminanceGridToGlyphs({
        rgba,
        width: cols,
        height: rows,
        cols,
        rows,
        canvasWidth: w,
        canvasHeight: h,
        bioText: plainBio,
        minBrightness: 0.16,
        edgeFeather: true,
        autoLevels: true,
        gamma: 1.35,
      });

      stormStartRef.current = null;
      stormSettledRef.current = false;
      evaluateStormEntrance(glyphsRef.current, 0.02, w, h);
      drawFrame();
      scheduleTick();
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => buildGrid(img);
    img.onerror = () => {
      if (!cancelled) setLoadFailed(true);
    };
    img.src = resolvedSrc;

    // Pause simulation off-screen via contentvisibilityautostatechange (with IO fallback)
    const onAutoStateChange = (event) => {
      offscreenPausedRef.current = Boolean(event.skipped);
      if (!event.skipped) scheduleTick();
    };
    wrap.addEventListener('contentvisibilityautostatechange', onAutoStateChange);

    let io = null;
    if (!('contentVisibility' in document.documentElement.style)) {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          offscreenPausedRef.current = !entry?.isIntersecting;
          if (entry?.isIntersecting) scheduleTick();
        },
        { rootMargin: '160px' }
      );
      io.observe(wrap);
    }

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      wrap.removeEventListener('contentvisibilityautostatechange', onAutoStateChange);
      if (io) io.disconnect();
    };
  }, [resolvedSrc, plainBio, paused, showPhotoFallback]);

  return (
    <div data-testid="bio-glyph-portrait" className={styles.wrapper}>
      <div ref={wrapRef} className={styles.stage}>
        {showPhotoFallback ? (
          <ZoomAperture mode="pullback">
            <img
              src={resolvedSrc}
              className={`${portraitClassName} ${styles.fallbackImg}`}
              alt="Portrait"
            />
          </ZoomAperture>
        ) : (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={styles.canvas}
          />
        )}
      </div>

      <div className={styles.controls}>
        <div className={styles.btnGroup}>
          {!prefersReducedMotion && mode === 'glyphs' ? (
            <button
              type="button"
              data-testid="bio-pause-toggle"
              className={styles.controlBtn}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? 'RESUME' : 'PAUSE'}
            </button>
          ) : null}
          {!prefersReducedMotion ? (
            <button
              type="button"
              data-testid="bio-mode-toggle"
              className={styles.controlBtn}
              onClick={() => setMode((m) => (m === 'glyphs' ? 'photo' : 'glyphs'))}
            >
              {mode === 'glyphs' ? 'PHOTO' : 'GLYPHS'}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
