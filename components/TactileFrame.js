'use client';

import { useEffect, useRef } from 'react';
import styles from './TactileFrame.module.css';

/**
 * TactileFrame — Plane 2 pointer-reactive 2.5D glide, perspective tilt, and specular sheen.
 * Drives CSS custom properties via damped rAF lerp so GSAP never conflicts with 3D transforms.
 */
export default function TactileFrame({
  children,
  className = '',
  intensity = 4.8,
  shift = 20,
}) {
  const ref = useRef(null);
  const targetRef = useRef({ tx: 0, ty: 0, rx: 0, ry: 0 });
  const currentRef = useRef({ tx: 0, ty: 0, rx: 0, ry: 0 });
  const rafRef = useRef(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return undefined;

    enabledRef.current = true;

    const tick = () => {
      const t = targetRef.current;
      const c = currentRef.current;
      const ease = 0.11;

      c.tx += (t.tx - c.tx) * ease;
      c.ty += (t.ty - c.ty) * ease;
      c.rx += (t.rx - c.rx) * ease;
      c.ry += (t.ry - c.ry) * ease;

      el.style.setProperty('--tx', `${c.tx.toFixed(2)}px`);
      el.style.setProperty('--ty', `${c.ty.toFixed(2)}px`);
      el.style.setProperty('--rx', `${c.rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${c.ry.toFixed(2)}deg`);

      const settled =
        Math.abs(t.tx - c.tx) < 0.04 &&
        Math.abs(t.ty - c.ty) < 0.04 &&
        Math.abs(t.rx - c.rx) < 0.03 &&
        Math.abs(t.ry - c.ry) < 0.03;

      if (!settled) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    el._ensureTick = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    return () => {
      enabledRef.current = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      delete el._ensureTick;
    };
  }, []);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el || !enabledRef.current || e.pointerType !== 'mouse') return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    targetRef.current = {
      tx: nx * shift * 2,
      ty: ny * shift * 2,
      rx: -ny * intensity * 2,
      ry: nx * intensity * 2,
    };

    el.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
    el._ensureTick?.();
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    targetRef.current = { tx: 0, ty: 0, rx: 0, ry: 0 };
    el?._ensureTick?.();
  };

  return (
    <div
      ref={ref}
      className={`${styles.frame} ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className={styles.sheen} aria-hidden="true" />
      {children}
    </div>
  );
}
