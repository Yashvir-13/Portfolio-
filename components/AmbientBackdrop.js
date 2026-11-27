'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import styles from './AmbientBackdrop.module.css';

export const AMBIENT_EVENT = 'archive:backdrop';

/**
 * Updates the fixed 2.5D darkroom backdrop image and opacity without prop-drilling.
 */
export function setAmbientBackdrop({ src = null, opacity = 0 } = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(AMBIENT_EVENT, {
      detail: { src, opacity },
    })
  );
}

/**
 * AmbientBackdrop — Plane 1 fixed darkroom projection layer.
 * Renders dimmed monochrome photography that pans subtly opposite cursor motion.
 */
export default function AmbientBackdrop() {
  const pathname = usePathname();
  const rootRef = useRef(null);
  const panRef = useRef(null);
  const [plate, setPlate] = useState({ src: null, opacity: 0 });

  useEffect(() => {
    setPlate({ src: null, opacity: 0 });
  }, [pathname]);

  useEffect(() => {
    const onUpdate = (e) => {
      const nextSrc = e.detail?.src || null;
      const nextOpacity = typeof e.detail?.opacity === 'number' ? e.detail.opacity : 0;
      setPlate((prev) => {
        if (prev.src === nextSrc && prev.opacity === nextOpacity) return prev;
        return { src: nextSrc, opacity: nextOpacity };
      });
    };

    window.addEventListener(AMBIENT_EVENT, onUpdate);
    return () => window.removeEventListener(AMBIENT_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    const panEl = panRef.current;
    const rootEl = rootRef.current;
    if (!panEl || !rootEl) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return undefined;

    const xTo = gsap.quickTo(panEl, 'x', { duration: 0.9, ease: 'power3.out' });
    const yTo = gsap.quickTo(panEl, 'y', { duration: 0.9, ease: 'power3.out' });

    const onPointerMove = (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      xTo(-nx * 28);
      yTo(-ny * 20);
      rootEl.style.setProperty('--mx', `${((nx + 0.5) * 100).toFixed(1)}%`);
      rootEl.style.setProperty('--my', `${((ny + 0.5) * 100).toFixed(1)}%`);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const isVideo = Boolean(plate.src && plate.src.match(/\.(mp4|webm|ogg)$/i));

  return (
    <div
      ref={rootRef}
      data-testid="ambient-backdrop"
      className={styles.backdrop}
      aria-hidden="true"
    >
      <div ref={panRef} className={styles.panLayer}>
        {plate.src && !isVideo ? (
          <img
            src={plate.src}
            alt=""
            className={styles.plate}
            style={{ opacity: plate.opacity }}
          />
        ) : null}
      </div>
      <div className={styles.vignette} />
    </div>
  );
}
