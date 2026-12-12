'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './ZoomAperture.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ZoomAperture — Cinema dolly-in, pull-back, and horizontal windowed parallax wrapper.
 * Adds differential `xPercent` pan whenever `containerAnimation` is provided so images visibly
 * glide inside their frames during horizontal scroll tracks.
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

      const startPos = containerAnimation
        ? reverse
          ? 'right left'
          : 'left right'
        : 'top bottom';
      const endPos = containerAnimation
        ? reverse
          ? 'left right'
          : 'right left'
        : 'bottom top';

      const panOffset = containerAnimation ? (reverse ? -9 : 9) : 0;

      if (mode === 'pullback') {
        gsap.fromTo(
          track,
          {
            scale: 1.28,
            xPercent: containerAnimation ? -panOffset * 0.6 : 0,
            clipPath: 'inset(9% 6% 9% 6%)',
          },
          {
            scale: 1.04,
            xPercent: containerAnimation ? panOffset * 0.6 : 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: containerAnimation ? (reverse ? 'right 5%' : 'left 96%') : 'top 92%',
              end: containerAnimation ? (reverse ? 'left 75%' : 'left 35%') : 'center center',
            },
          }
        );
      } else if (mode === 'counter-zoom') {
        gsap.fromTo(
          track,
          { scale: 1.2, xPercent: containerAnimation ? panOffset : 0 },
          {
            scale: 0.96,
            xPercent: containerAnimation ? -panOffset : 0,
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: startPos,
              end: endPos,
            },
          }
        );
      } else {
        gsap.fromTo(
          track,
          { scale: 0.94, xPercent: containerAnimation ? -panOffset : 0 },
          {
            scale: 1.18,
            xPercent: containerAnimation ? panOffset : 0,
            ease: 'none',
            scrollTrigger: {
              ...triggerBase,
              start: startPos,
              end: endPos,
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
