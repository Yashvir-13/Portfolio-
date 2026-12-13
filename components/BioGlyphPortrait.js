'use client';

import { useEffect, useRef, useState } from 'react';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import {
  evaluateStormEntrance,
  sampleLuminanceGridToGlyphs,
  stepGlyphPhysics,
  stripBioPlainText,
} from '@/lib/bioGlyphSampler';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './BioGlyphPortrait.module.css';

const STORM_DURATION_MS = 2600;

/**
 * BioGlyphPortrait — Full-scale typographic portrait woven from sequential bio
 * characters. Enters via a 60fps batched 3D orbital vortex and responds to pointer hover
 * with subtle, localized spring physics. Pauses automatically off-screen.
 */
export default function BioGlyphPortrait({
  src,
  bioText = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const glyphsRef = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false, attract: false });
  const offscreenPausedRef = useRef(false);
  const stormStartRef = useRef(null);
  const stormSettledRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [loadFailed, setLoadFailed] = useState(false);

  const resolvedSrc = optimizeMediaUrl(src || '/images/about-portrait.jpg', 800);
  const plainBio = stripBioPlainText(bioText);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || loadFailed) return undefined;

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
      const cols = w < 440 ? 64 : 96;
      const baseCell = Math.max(5.2, (w / cols) * 1.15);

      // Batch all glyphs into 6 discrete font tiers smoothly across both storm and settled frames
      // so the final storm frame matches the settled frame 1:1 with zero contrast jump.
      const buckets = [
        { font: `300 ${(baseCell * 0.68).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        { font: `300 ${(baseCell * 0.84).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        { font: `400 ${(baseCell * 0.98).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        { font: `500 ${(baseCell * 1.12).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        { font: `600 ${(baseCell * 1.26).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        { font: `600 ${(baseCell * 1.52).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
      ];

      const isStorm = !stormSettledRef.current;
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const b = g.brightness;
        const baseIdx = b > 0.72 ? 4 : b > 0.48 ? 3 : b > 0.26 ? 2 : 1;
        const stormDelta = isStorm ? Math.round(((g.scale || 1) - 1) * 2) : 0;
        const bIdx = Math.max(0, Math.min(5, baseIdx + stormDelta));
        buckets[bIdx].items.push(g);
      }

      for (let t = 0; t < buckets.length; t++) {
        const bucket = buckets[t];
        if (!bucket.items.length) continue;
        ctx.font = bucket.font;
        for (let j = 0; j < bucket.items.length; j++) {
          const g = bucket.items[j];
          const depthFade = isStorm && g.z ? Math.max(0.22, Math.min(1.2, 1 - g.z / 540)) : 1;
          const lum = Math.round(138 + g.brightness * 117);
          const alpha = Math.min(1, (0.2 + g.brightness * 0.8) * depthFade).toFixed(2);
          ctx.fillStyle = `rgba(${lum}, ${Math.round(lum * 0.99)}, ${Math.round(lum * 0.96)}, ${alpha})`;
          ctx.fillText(g.char, g.x, g.y);
        }
      }
    };

    const tick = (now) => {
      if (cancelled || offscreenPausedRef.current) {
        rafId = null;
        return;
      }

      const glyphs = glyphsRef.current;
      const rect = wrap.getBoundingClientRect();
      let keepRunning = false;

      if (!stormSettledRef.current && glyphs.length > 0) {
        if (prefersReducedMotion) {
          evaluateStormEntrance(glyphs, 1, rect.width, rect.height);
          stormSettledRef.current = true;
        } else {
          if (stormStartRef.current === null) stormStartRef.current = now;
          const elapsed = now - stormStartRef.current;
          const p = Math.min(1, elapsed / STORM_DURATION_MS);
          const allSettled = evaluateStormEntrance(glyphs, p, rect.width, rect.height);
          if (allSettled || p >= 1) {
            stormSettledRef.current = true;
          } else {
            keepRunning = true;
          }
        }
      } else {
        const moving = stepGlyphPhysics(glyphs, pointerRef.current);
        keepRunning = moving || pointerRef.current.active;
      }

      drawFrame();
      if (keepRunning) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (!cancelled && !offscreenPausedRef.current && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const buildGrid = (img) => {
      if (cancelled) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w < 440 ? 64 : 96;
      const cellSize = w / cols;
      const rows = Math.max(40, Math.round(h / cellSize));

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      // Preserve exact source aspect ratio (zero stretching) while trimming top black headroom
      const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
      const dh = rows * 1.1;
      const dw = dh * ir;
      const ox = (cols - dw) * 0.56;
      const oy = -rows * 0.08;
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
        minBrightness: 0.065,
        removeBackdrop: true,
        gamma: 1.05,
      });

      if (prefersReducedMotion) {
        stormSettledRef.current = true;
        evaluateStormEntrance(glyphsRef.current, 1, w, h);
        drawFrame();
      } else {
        stormStartRef.current = null;
        stormSettledRef.current = false;
        evaluateStormEntrance(glyphsRef.current, 0.02, w, h);
        drawFrame();
        scheduleTick();
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => buildGrid(img);
    img.onerror = () => {
      if (!cancelled) setLoadFailed(true);
    };
    img.src = resolvedSrc;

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

    const onPointerWake = () => {
      if (!prefersReducedMotion) scheduleTick();
    };
    canvas.addEventListener('pointermove', onPointerWake);
    canvas.addEventListener('pointerdown', onPointerWake);
    canvas.addEventListener('pointerup', onPointerWake);
    canvas.addEventListener('pointerleave', onPointerWake);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      wrap.removeEventListener('contentvisibilityautostatechange', onAutoStateChange);
      if (io) io.disconnect();
      canvas.removeEventListener('pointermove', onPointerWake);
      canvas.removeEventListener('pointerdown', onPointerWake);
      canvas.removeEventListener('pointerup', onPointerWake);
      canvas.removeEventListener('pointerleave', onPointerWake);
    };
  }, [resolvedSrc, plainBio, prefersReducedMotion, loadFailed]);

  const updatePointer = (event, active, attract) => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active,
      attract,
    };
  };

  return (
    <div data-testid="bio-glyph-portrait" className={styles.wrapper}>
      <div ref={wrapRef} className={styles.stage}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={styles.canvas}
          onPointerMove={(e) => updatePointer(e, true, e.buttons > 0)}
          onPointerDown={(e) => updatePointer(e, true, true)}
          onPointerUp={(e) => updatePointer(e, true, false)}
          onPointerLeave={() => {
            pointerRef.current = { x: -9999, y: -9999, active: false, attract: false };
          }}
        />
      </div>
    </div>
  );
}
