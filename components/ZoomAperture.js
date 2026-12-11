'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './ZoomAperture.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ZoomAperture — Cinema dolly-in & pull-back wrapper driven by ScrollTrigger.
 * Supports vertical scroll and horizontal ScrollTrigger containerAnimation (both R->L and L->R).
 */
export default function ZoomAperture({
  children,
  className = '',
  mode = 'dolly-in',
  containerAnimation = null,
  reverse = false,
}) {
  const outerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const triggerBase = {
        trigger: outer,
        containerAnimation: containerAnimation || undefined,
        scrub: 0.75,
      };

      const hStart = reverse ? 'right left' : 'left right';
      const hEnd = reverse ? 'left right' : 'right left';

      if (mode === 'pullback') {
        gsap.fromTo(
          track,
          {
            scale: 1.28,
            clipPath: 'inset(9% 6% 9% 6%)',
          },
          {
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: containerAnimation ? (reverse ? 'right 5%' : 'left 95%') : 'top 92%',
              end: containerAnimation ? (reverse ? 'right 65%' : 'left 35%') : 'center center',
            },
          }
        );
      } else if (mode === 'counter-zoom') {
        gsap.fromTo(
          track,
          { scale: 1.18 },
          {
            scale: 0.9,
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: containerAnimation ? hStart : 'top bottom',
              end: containerAnimation ? hEnd : 'bottom top',
            },
          }
        );
      } else {
        gsap.fromTo(
          track,
          { scale: 0.86 },
          {
            scale: 1.15,
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: containerAnimation ? hStart : 'top bottom',
              end: containerAnimation ? hEnd : 'bottom top',
            },
          }
        );
      }
    }, outerRef);

    return () => ctx.revert();
  }, [mode, containerAnimation, reverse]);

  return (
    <div
      ref={outerRef}
      data-testid="zoom-aperture"
      className={`${styles.aperture} ${className}`.trim()}
    >
      <div ref={trackRef} className={styles.track}>
        {children}
      </div>
    </div>
  );
}
