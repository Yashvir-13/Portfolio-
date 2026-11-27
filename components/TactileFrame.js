'use client';

import { useRef } from 'react';
import styles from './TactileFrame.module.css';

/**
 * TactileFrame — Cursor-reactive 3D tilt and warm darkroom specular sheen.
 * Uses CSS custom properties and direct transform writes to avoid React re-renders.
 */
export default function TactileFrame({
  children,
  className = '',
  intensity = 4.5,
  perspective = 1100,
}) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    const rotY = (nx - 0.5) * intensity * 2;
    const rotX = (0.5 - ny) * intensity * 2;

    el.style.transform = `perspective(${perspective}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    el.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg)`;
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
