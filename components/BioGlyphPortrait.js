'use client';

import { useEffect, useRef, useState } from 'react';
import ZoomAperture from './ZoomAperture';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import {
  findHoveredGlyphMeta,
  sampleLuminanceGridToGlyphs,
  stepGlyphPhysics,
  stripBioPlainText,
} from '@/lib/bioGlyphSampler';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './BioGlyphPortrait.module.css';

/**
 * BioGlyphPortrait — Renders the About portrait out of sequential characters from the
 * user's bio text with damped spring physics on cursor hover/press, inline keyword
 * dimming/highlighting, an on-hover optical sentence ribbon for legibility, and
 * off-screen pausing via `contentvisibilityautostatechange` / `IntersectionObserver`.
 */
export default function BioGlyphPortrait({
  src,
  bioText = '',
  portraitClassName = '',
  activeKeyword = null,
  onHoverKeyword = null,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const glyphsRef = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false, attract: false });
  const activeKeywordRef = useRef(activeKeyword);
  const onHoverKeywordRef = useRef(onHoverKeyword);
  const offscreenPausedRef = useRef(false);
  const lastGlyphKeywordRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState('glyphs');
  const [paused, setPaused] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hoveredSentence, setHoveredSentence] = useState(null);

  useEffect(() => {
    activeKeywordRef.current = activeKeyword;
    onHoverKeywordRef.current = onHoverKeyword;
  }, [activeKeyword, onHoverKeyword]);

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
      const focusedKey = activeKeywordRef.current;
      const cols = w < 380 ? 44 : 60;
      const cellSize = Math.max(7.5, Math.round((w / cols) * 1.15));
      ctx.font = `400 ${cellSize}px "IBM Plex Mono", "Courier New", monospace`;

      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const isMatched = focusedKey && g.keyword === focusedKey;
        const dimFactor = focusedKey ? (isMatched ? 1.15 : 0.36) : 1;
        const alpha = Math.min(1, (0.14 + g.brightness * 0.86) * dimFactor).toFixed(2);

        if (isMatched) {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        } else if (g.isEmber) {
          ctx.fillStyle = `rgba(176, 68, 68, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(224, 221, 215, ${alpha})`;
        }
        ctx.fillText(g.char, g.x, g.y);
      }
    };

    const tick = () => {
      if (cancelled || paused || offscreenPausedRef.current) {
        rafId = null;
        return;
      }
      const glyphs = glyphsRef.current;
      const moving = stepGlyphPhysics(glyphs, pointerRef.current);
      drawFrame();
      if (moving || pointerRef.current.active) {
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
      const h = Math.max(320, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w < 380 ? 44 : 60;
      const rows = Math.max(38, Math.round((cols * h) / w));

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
        minBrightness: 0.045,
      });

      drawFrame();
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
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    pointerRef.current = { x, y, active, attract };

    if (active) {
      const hit = findHoveredGlyphMeta(glyphsRef.current, x, y);
      setHoveredSentence(hit.sentence);
      if (hit.keyword !== lastGlyphKeywordRef.current) {
        lastGlyphKeywordRef.current = hit.keyword;
        onHoverKeywordRef.current?.(hit.keyword);
      }
    }
  };

  const handleLeaveCanvas = () => {
    pointerRef.current = { x: -9999, y: -9999, active: false, attract: false };
    setHoveredSentence(null);
    if (lastGlyphKeywordRef.current !== null) {
      lastGlyphKeywordRef.current = null;
      onHoverKeywordRef.current?.(null);
    }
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
            onPointerLeave={handleLeaveCanvas}
          />
        )}

        {!showPhotoFallback && hoveredSentence ? (
          <div className={styles.readingRibbon} aria-live="polite">
            <p className={styles.readingLine}>{hoveredSentence}</p>
          </div>
        ) : null}
      </div>

      <div className={styles.controls}>
        <span className="text-meta">
          {showPhotoFallback ? 'STILL PLATE' : 'BIO-GLYPH PORTRAIT · HOVER TO READ & DISPERSE'}
        </span>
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
