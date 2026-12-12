'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './TactileFrame.module.css';

/**
 * TactileFrame — Plane 2 pointer-reactive 2.5D glide, perspective tilt, and specular sheen.
 * Animates a proxy state object into CSS custom properties so GSAP never triggers rotateX/Y
 * DOM reset warnings.
 */
export default function TactileFrame({
  children,
  className = '',
  intensity = 4.8,
  shift = 20,
}) {
  const ref = useRef(null);
  const quickRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return undefined;

    const state = { tx: 0, ty: 0, rx: 0, ry: 0 };
    const syncVars = () => {
      el.style.setProperty('--tx', `${state.tx.toFixed(2)}px`);
      el.style.setProperty('--ty', `${state.ty.toFixed(2)}px`);
      el.style.setProperty('--rx', `${state.rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${state.ry.toFixed(2)}deg`);
    };

    quickRef.current = {
      tx: gsap.quickTo(state, 'tx', { duration: 0.65, ease: 'power3.out', onUpdate: syncVars }),
      ty: gsap.quickTo(state, 'ty', { duration: 0.65, ease: 'power3.out', onUpdate: syncVars }),
      rx: gsap.quickTo(state, 'rx', { duration: 0.65, ease: 'power3.out', onUpdate: syncVars }),
      ry: gsap.quickTo(state, 'ry', { duration: 0.65, ease: 'power3.out', onUpdate: syncVars }),
    };

    return () => {
      quickRef.current = null;
      el.style.removeProperty('--tx');
      el.style.removeProperty('--ty');
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    };
  }, []);

  const handlePointerMove = (e) => {
    const el = ref.current;
    const q = quickRef.current;
    if (!el || !q || e.pointerType !== 'mouse') return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    q.tx(nx * shift * 2);
    q.ty(ny * shift * 2);
    q.ry(nx * intensity * 2);
    q.rx(-ny * intensity * 2);

    el.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const q = quickRef.current;
    if (!q) return;
    q.tx(0);
    q.ty(0);
    q.rx(0);
    q.ry(0);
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
