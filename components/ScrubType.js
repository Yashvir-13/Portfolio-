'use client';

import { Fragment, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './ScrubType.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScrubType — Reversible scroll-scrubbed character/word reveal.
 * Characters write/fade in as you scroll down and vanish in exact reverse as you scroll up.
 */
export default function ScrubType({
  text = '',
  as: Tag = 'p',
  className = '',
  splitBy = 'chars',
  containerAnimation = null,
  reverse = false,
  start = 'top 92%',
  end = 'top 42%',
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glyphs = el.querySelectorAll(`.${styles.glyph}`);
    if (!glyphs.length || prefersReducedMotion) return undefined;

    const triggerStart = containerAnimation
      ? reverse
        ? 'right 6%'
        : 'left 92%'
      : start;
    const triggerEnd = containerAnimation
      ? reverse
        ? 'right 62%'
        : 'left 45%'
      : end;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        glyphs,
        { opacity: 0.04, yPercent: 60 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: splitBy === 'chars' ? 0.028 : 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            containerAnimation: containerAnimation || undefined,
            start: triggerStart,
            end: triggerEnd,
            scrub: 0.55,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [text, splitBy, containerAnimation, reverse, start, end]);

  const lines = String(text || '').split('\n');

  return (
    <Tag
      ref={ref}
      data-testid="scrub-type"
      aria-label={text}
      className={`${styles.scrub} ${className}`.trim()}
    >
      {lines.map((line, lineIdx) => {
        const parts = splitBy === 'chars' ? Array.from(line) : line.split(/(\s+)/);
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
