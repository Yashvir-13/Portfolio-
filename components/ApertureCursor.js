'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import styles from './ApertureCursor.module.css';

/**
 * ApertureCursor — Minimal darkroom crop reticle for desktop fine-pointer users.
 * Displays contextual labels from `data-cursor` attributes without blocking events.
 */
export default function ApertureCursor() {
  const pathname = usePathname();
  const ref = useRef(null);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setLabel('');
  }, [pathname]);

  useEffect(() => {
    if (pathname.startsWith('/control')) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      const nextLabel = target?.getAttribute('data-cursor') || '';
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      setVisible(false);
      setLabel('');
    };

    const onDown = () => {
      setLabel('');
    };

    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        setLabel('');
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [pathname]);

  if (pathname.startsWith('/control')) return null;

  return (
    <div
      ref={ref}
      data-testid="aperture-cursor"
      aria-hidden="true"
      className={`${styles.cursor} ${visible ? styles.visible : ''} ${
        label ? styles.active : ''
      }`.trim()}
    >
      <div className={styles.ring}>
        {label ? <span className={styles.label}>{label}</span> : null}
      </div>
    </div>
  );
}
