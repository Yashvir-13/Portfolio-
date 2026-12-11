'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './TactileFrame.module.css';

/**
 * TactileFrame — Plane 2 pointer-reactive 2.5D glide, perspective tilt, and specular sheen.
 * Uses gsap.quickTo so moving the mouse physically shifts and tilts the picture at 60fps.
 */
export default function TactileFrame({
  children,
  className = '',
  intensity = 4.8,
  shift = 20,
  perspective = 1100,
}) {
  const ref = useRef(null);
  const quickRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return undefined;

    gsap.set(el, { transformPerspective: perspective });
    quickRef.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3.out' }),
      rotateX: gsap.quickTo(el, 'rotateX', { duration: 0.65, ease: 'power3.out' }),
      rotateY: gsap.quickTo(el, 'rotateY', { duration: 0.65, ease: 'power3.out' }),
    };

    return () => {
      quickRef.current = null;
      gsap.set(el, { clearProps: 'transform,x,y,rotateX,rotateY,transformPerspective' });
    };
  }, [perspective]);

  const handlePointerMove = (e) => {
    const el = ref.current;
    const q = quickRef.current;
    if (!el || !q || e.pointerType !== 'mouse') return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    q.x(nx * shift * 2);
    q.y(ny * shift * 2);
    q.rotateY(nx * intensity * 2);
    q.rotateX(-ny * intensity * 2);

    el.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const q = quickRef.current;
    if (!q) return;
    q.x(0);
    q.y(0);
    q.rotateX(0);
    q.rotateY(0);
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
