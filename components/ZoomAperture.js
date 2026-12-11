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
 * Modes:
 *  - 'pullback': starts tight & zoomed in inside an aperture mask, pulls back as it centers
 *  - 'dolly-in': zooms smoothly inward as the viewer travels through the frame
 *  - 'counter-zoom': subtle reverse pull-back paired with dolly-in frames
 */
export default function ZoomAperture({
  children,
  className = '',
  mode = 'dolly-in',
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
      if (mode === 'pullback') {
        gsap.fromTo(
          track,
          {
            scale: 1.18,
            clipPath: 'inset(7% 5% 7% 5%)',
          },
          {
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: outer,
              start: 'top 90%',
              end: 'center center',
              scrub: 0.85,
            },
          }
        );
      } else if (mode === 'counter-zoom') {
        gsap.fromTo(
          track,
          { scale: 1.12 },
          {
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: outer,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      } else {
        gsap.fromTo(
          track,
          { scale: 0.94 },
          {
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: outer,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      }
    }, outerRef);

    return () => ctx.revert();
  }, [mode]);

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
