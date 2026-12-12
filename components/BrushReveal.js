'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './BrushReveal.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * BrushReveal — Ink-soak / darkroom feathered mask reveal synced to scroll.
 * Keeps text crisp serif while brushing it into legibility across the viewport.
 */
export default function BrushReveal({
  children,
  className = '',
  as: Tag = 'div',
  delay = 0,
  scrub = false,
  duration = 1.4,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      el.style.setProperty('--reveal-p', '130%');
      el.style.opacity = '1';
      el.style.transform = 'none';
      return undefined;
    }

    el.classList.add(styles.brushReady);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          '--reveal-p': '0%',
          opacity: 0.08,
          y: 14,
        },
        {
          '--reveal-p': '130%',
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: scrub ? 'top 42%' : undefined,
            scrub: scrub ? 0.75 : false,
            once: !scrub,
          },
          onComplete: () => {
            if (!scrub) {
              el.style.maskImage = 'none';
              el.style.webkitMaskImage = 'none';
            }
          },
        }
      );
    }, ref);

    return () => {
      ctx.revert();
      el.classList.remove(styles.brushReady);
      el.style.maskImage = '';
      el.style.webkitMaskImage = '';
      el.style.opacity = '';
      el.style.transform = '';
    };
  }, [delay, duration, scrub]);

  return (
    <Tag
      ref={ref}
      data-testid="brush-reveal"
      className={`${styles.brush} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
