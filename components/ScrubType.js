'use client';

import { Fragment, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hasComplexScript, segmentGraphemes } from '@/lib/textSegmentation';
import styles from './ScrubType.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScrubType — Reversible scroll-scrubbed character/word reveal.
 * `variant="filament"` ignites glyphs from muted crimson blur (#732626) to
 * warm archival bone (#e0ddd7) on scroll down and extinguishes in exact reverse.
 */
export default function ScrubType({
  text = '',
  as: Tag = 'p',
  className = '',
  splitBy = 'chars',
  variant = 'filament',
  containerAnimation = null,
  reverse = false,
  start = 'top 90%',
  end = 'center 52%',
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
        ? 'right 44%'
        : 'left 55%'
      : end;

    const fromVars =
      variant === 'filament'
        ? { opacity: 0.14, yPercent: 34, filter: 'blur(4px)', color: '#732626' }
        : { opacity: 0.06, yPercent: 22 };
    const toVars =
      variant === 'filament'
        ? { opacity: 1, yPercent: 0, filter: 'blur(0px)', color: '#e0ddd7' }
        : { opacity: 1, yPercent: 0 };

    const ctx = gsap.context(() => {
      gsap.fromTo(glyphs, fromVars, {
        ...toVars,
        stagger: splitBy === 'chars' ? 0.032 : 0.065,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          containerAnimation: containerAnimation || undefined,
          start: triggerStart,
          end: triggerEnd,
          scrub: 0.7,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [text, splitBy, variant, containerAnimation, reverse, start, end]);

  const lines = String(text || '').split('\n');

  return (
    <Tag
      ref={ref}
      data-testid="scrub-type"
      data-variant={variant}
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
              if (splitBy === 'chars' && !hasComplexScript(token)) {
                return (
                  <span
                    key={`${lineIdx}-w-${tokenIdx}`}
                    data-word="true"
                    style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
                  >
                    {segmentGraphemes(token).map((ch, charIdx) => (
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
