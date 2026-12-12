'use client';

import { useEffect, useRef, useState } from 'react';

const GLYPHS = '0123456789/·:ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * DecodeText — Restrained monospace telemetry character-decode settle.
 * Resolves to the exact target string immediately under prefers-reduced-motion.
 */
export default function DecodeText({
  text = '',
  className = '',
  as: Tag = 'span',
  duration = 520,
}) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(text);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    setDisplay(text);
    hasPlayedRef.current = false;
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !text) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplay(text);
      return undefined;
    }

    let rafId = null;

    const startDecode = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const start = performance.now();

      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const lockedCount = Math.floor(p * text.length);

        let next = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < lockedCount || ch === ' ' || ch === '/' || ch === ':') {
            next += ch;
          } else {
            const idx = Math.floor(((now * 0.08 + i * 7) % GLYPHS.length));
            next += GLYPHS[idx];
          }
        }
        setDisplay(next);

        if (p < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startDecode();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [text, duration]);

  return (
    <Tag ref={ref} className={className}>
      {display}
    </Tag>
  );
}
