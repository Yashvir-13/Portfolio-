'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import KineticTokens from './KineticTokens';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './ObservedSilenceBridge.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const BRIDGE_PHRASE = 'OBSERVED IN SILENCE';

/**
 * ObservedSilenceBridge — Kinetic Z-axis typographic pause between Projects zoom-out
 * and Photography reels zoom-out. Rises symmetrically from deep -Z, glows into clear
 * bone-white typographic rhythm, recedes cleanly back into #000000, and leaves a dark silence.
 */
export default function ObservedSilenceBridge() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const phraseRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const phrase = phraseRef.current;
    if (!section || !phrase || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const chars = phrase.querySelectorAll(`.${styles.bridgeChar}`);
      gsap.set(phrase, { z: -380, opacity: 0 });
      if (chars.length) {
        gsap.set(chars, { yPercent: 120, opacity: 0.08, color: '#732626' });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });

      // 0.00 -> 0.34: Approach smoothly from deep -Z + center-outward character arch rise
      tl.to(phrase, { z: 0, opacity: 1, ease: 'power2.out', duration: 0.3 }, 0);
      if (chars.length) {
        tl.to(
          chars,
          {
            yPercent: 0,
            opacity: 1,
            color: '#e0ddd7',
            ease: 'power2.out',
            stagger: { each: 0.015, from: 'center' },
            duration: 0.28,
          },
          0.04
        );
      }

      // 0.34 -> 0.56: Rest cleanly in center darkness
      // 0.56 -> 0.78: Recede smoothly back along -Z leaving pure #000000 silence before reels
      tl.to(phrase, { z: -640, opacity: 0, ease: 'power2.in', duration: 0.22 }, 0.56);
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-shot="3"
      data-testid="observed-silence-bridge"
      className={styles.section}
      aria-label="Transition interlude"
    >
      <div ref={stageRef} className={styles.stickyStage}>
        <div ref={phraseRef} className={styles.phraseStage}>
          <p aria-label={BRIDGE_PHRASE} className={styles.phrase}>
            <KineticTokens text={BRIDGE_PHRASE} charClassName={styles.bridgeChar} />
          </p>
        </div>
      </div>
    </section>
  );
}
