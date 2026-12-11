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
 * Set `reverse={true}` inside Left-to-Right horizontal containerAnimations so bounds trigger
 * cleanly while the element enters from the left and sits centered in the viewport.
 */
export default function ScrubType({
  text = '',
  as: Tag = 'p',
  className = '',
  splitBy = 'chars',
  containerAnimation = null,
  reverse = false,
  start = 'top 94%',
  end = 'top 66%',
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
        ? 'right 4%'
        : 'left 92%'
      : start;
    const triggerEnd = containerAnimation
      ? reverse
        ? 'right 34%'
        : 'left 66%'
      : end;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        glyphs,
        { opacity: 0.04, yPercent: 22 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: splitBy === 'chars' ? 0.02 : 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            containerAnimation: containerAnimation || undefined,
            start: triggerStart,
            end: triggerEnd,
            scrub: 0.4,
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
        const tokens = line.split(/(\s+)/);
        return (
          <Fragment key={lineIdx}>
            {tokens.map((token, tokenIdx) => {
              if (!token) return null;
              if (/^\s+$/.test(token)) {
                return <Fragment key={`${lineIdx}-s-${tokenIdx}`}>{token}</Fragment>;
              }
              if (splitBy === 'chars') {
                return (
                  <span
                    key={`${lineIdx}-w-${tokenIdx}`}
                    style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
                  >
                    {Array.from(token).map((ch, charIdx) => (
                      <span
                        key={`${lineIdx}-${tokenIdx}-${charIdx}`}
                        className={styles.mask}
                        aria-hidden="true"
                      >
                        <span className={styles.glyph}>{ch}</span>
                      </span>
                    ))}
                  </span>
                );
              }
              return (
                <span key={`${lineIdx}-w-${tokenIdx}`} className={styles.mask} aria-hidden="true">
                  <span className={styles.glyph}>{token}</span>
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
