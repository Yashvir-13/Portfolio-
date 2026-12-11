'use client';

import { Fragment, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './KineticLine.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * KineticLine — Split character/word baseline curtain reveal with optional scroll-velocity breath.
 */
export default function KineticLine({
  text = '',
  as: Tag = 'div',
  className = '',
  splitBy = 'words',
  immediate = false,
  velocityTrack = false,
  delay = 0,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glyphs = el.querySelectorAll(`.${styles.glyph}`);
    if (!glyphs.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        glyphs,
        { yPercent: 108, opacity: 0.08 },
        {
          yPercent: 0,
          opacity: 1,
          duration: splitBy === 'chars' ? 0.95 : 0.85,
          delay,
          stagger: splitBy === 'chars' ? 0.035 : 0.055,
          ease: 'power3.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
        }
      );

      let resetTimer = null;
      const handleScrollEnd = () => {
        if (skewSetter) skewSetter(0);
      };
      let skewSetter = null;

      if (velocityTrack) {
        skewSetter = gsap.quickTo(el, 'skewY', { duration: 0.45, ease: 'power3.out' });
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const v = Math.max(-2.2, Math.min(2.2, self.getVelocity() / 650));
            skewSetter(v);
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => {
              skewSetter(0);
            }, 120);
          },
        });
        ScrollTrigger.addEventListener('scrollEnd', handleScrollEnd);
      }

      return () => {
        if (resetTimer) window.clearTimeout(resetTimer);
        ScrollTrigger.removeEventListener('scrollEnd', handleScrollEnd);
      };
    }, ref);

    return () => ctx.revert();
  }, [text, splitBy, immediate, velocityTrack, delay]);

  const lines = String(text || '').split('\n');

  return (
    <Tag
      ref={ref}
      data-testid="kinetic-line"
      aria-label={text}
      className={`${styles.kinetic} ${className}`.trim()}
    >
      {lines.map((line, lineIdx) => {
        const parts =
          splitBy === 'chars' ? Array.from(line) : line.split(/(\s+)/);

        return (
          <Fragment key={lineIdx}>
            {parts.map((part, idx) => {
              if (!part) return null;
              if (/^\s+$/.test(part)) {
                return <Fragment key={`${lineIdx}-${idx}`}>{part}</Fragment>;
              }
              return (
                <span key={`${lineIdx}-${idx}`} className={styles.mask} aria-hidden="true">
                  <span className={styles.glyph}>{part}</span>
                </span>
              );
            })}
            {lineIdx < lines.length - 1 ? <br /> : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
