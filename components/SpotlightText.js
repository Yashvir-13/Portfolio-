'use client';

import { Fragment, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './SpotlightText.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * SpotlightText — Word-by-word darkroom illumination scrubbed by scroll.
 * Baseline words rest at 0.15 opacity and illuminate sequentially to 1.0.
 */
export default function SpotlightText({
  text,
  className = '',
  as: Tag = 'p',
  scrub = true,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const words = el.querySelectorAll(`.${styles.word}`);
    if (!words.length) return undefined;

    if (prefersReducedMotion) {
      words.forEach((w) => {
        w.style.opacity = '1';
      });
      return undefined;
    }

    words.forEach((w) => w.classList.add(styles.wordReady));

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.06,
          duration: scrub ? undefined : 0.7,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            end: scrub ? 'top 38%' : undefined,
            scrub: scrub ? 0.65 : false,
            once: !scrub,
          },
        }
      );
    }, ref);

    return () => {
      ctx.revert();
      words.forEach((w) => {
        w.classList.remove(styles.wordReady);
        w.style.opacity = '';
      });
    };
  }, [text, scrub]);

  const lines = String(text || '').split('\n');

  return (
    <Tag
      ref={ref}
      data-testid="spotlight-text"
      className={`${styles.spotlight} ${className}`.trim()}
    >
      {lines.map((line, lineIdx) => {
        const tokens = line.split(/(\s+)/);
        return (
          <Fragment key={lineIdx}>
            {tokens.map((token, idx) => {
              if (!token) return null;
              if (/^\s+$/.test(token)) {
                return <Fragment key={`${lineIdx}-${idx}`}>{token}</Fragment>;
              }
              return (
                <span key={`${lineIdx}-${idx}`} className={styles.word}>
                  {token}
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
