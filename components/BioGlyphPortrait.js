'use client';

import { useEffect, useRef, useState } from 'react';
import ZoomAperture from './ZoomAperture';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import {
  evaluateStormEntrance,
  sampleLuminanceGridToGlyphs,
  stepGlyphPhysics,
  stripBioPlainText,
} from '@/lib/bioGlyphSampler';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './BioGlyphPortrait.module.css';

const STORM_DURATION_MS = 2300;

/**
 * BioGlyphPortrait — Renders the About subject isolated cleanly from its background
 * via edge-connected backdrop removal (`removeBackdrop`), woven out of sequential bio
 * characters. Opens with a 3D orbital text vortex converging into silhouette, then runs
 * smooth interactive pointer scatter/spring physics (without any bottom popup reveal box).
 */
export default function BioGlyphPortrait({
  src,
  bioText = '',
  portraitClassName = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const glyphsRef = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false, attract: false });
  const offscreenPausedRef = useRef(false);
  const stormStartRef = useRef(null);
  const stormSettledRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState('glyphs');
  const [paused, setPaused] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const resolvedSrc = optimizeMediaUrl(src || '/images/about-portrait.jpg', 640);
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
      const cols = w < 380 ? 68 : 88;
      const baseCell = Math.max(4.4, (w / cols) * 1.18);

      if (stormSettledRef.current) {
        const tiers = [
          { font: `300 ${(baseCell * 0.84).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `400 ${(baseCell * 0.98).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `500 ${(baseCell * 1.12).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
          { font: `600 ${(baseCell * 1.24).toFixed(1)}px "IBM Plex Mono", monospace`, items: [] },
        ];
        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          const b = g.brightness;
          const tierIdx = b > 0.72 ? 3 : b > 0.46 ? 2 : b > 0.24 ? 1 : 0;
          tiers[tierIdx].items.push(g);
        }
        for (let t = 0; t < tiers.length; t++) {
          const tier = tiers[t];
          if (!tier.items.length) continue;
          ctx.font = tier.font;
          for (let j = 0; j < tier.items.length; j++) {
            const g = tier.items[j];
            const lum = Math.round(135 + g.brightness * 120);
            const alpha = Math.min(1, 0.2 + g.brightness * 0.8).toFixed(2);
            ctx.fillStyle = `rgba(${lum}, ${Math.round(lum * 0.99)}, ${Math.round(lum * 0.96)}, ${alpha})`;
            ctx.fillText(g.char, g.x, g.y);
          }
        }
        return;
      }

      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const pScale = g.scale || 1;
        const depthFade = g.z ? Math.max(0.2, Math.min(1.25, 1 - g.z / 520)) : 1;
        const pxSize = Math.max(4, baseCell * (0.85 + g.brightness * 0.4) * pScale);
        const alpha = Math.min(1, (0.2 + g.brightness * 0.8) * depthFade).toFixed(2);
        const lum = Math.round(145 + g.brightness * 110);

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
      let keepRunning = false;

      if (!stormSettledRef.current && glyphs.length > 0) {
        if (stormStartRef.current === null) stormStartRef.current = now;
        const elapsed = now - stormStartRef.current;
        const p = Math.min(1, elapsed / STORM_DURATION_MS);
        const allSettled = evaluateStormEntrance(glyphs, p, rect.width, rect.height);
        if (allSettled || p >= 1) {
          stormSettledRef.current = true;
        } else {
          keepRunning = true;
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
      if (!cancelled && !paused && !offscreenPausedRef.current && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const buildGrid = (img) => {
      if (cancelled) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(260, Math.round(rect.width));
      const h = Math.max(340, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w < 380 ? 68 : 88;
      const rows = Math.max(76, Math.round((cols * h) / w));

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
        minBrightness: 0.065,
        removeBackdrop: true,
        gamma: 1.05,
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

    const onPointerWake = () => scheduleTick();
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
  }, [resolvedSrc, plainBio, paused, showPhotoFallback]);

  const updatePointer = (event, active, attract) => {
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
            onPointerMove={(e) => updatePointer(e, true, e.buttons > 0)}
            onPointerDown={(e) => updatePointer(e, true, true)}
            onPointerUp={(e) => updatePointer(e, true, false)}
            onPointerLeave={() => {
              pointerRef.current = { x: -9999, y: -9999, active: false, attract: false };
            }}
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
