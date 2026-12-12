'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrubType from './ScrubType';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './ZInwardTransition.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ZInwardTransition — Beat 4 transition pulling inward along the Z-axis out of
 * the Experiment 6 diagonal photography ribbons into the standalone "Anyway, here we are." void.
 */
export default function ZInwardTransition() {
  const sectionRef = useRef(null);
  const ringRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const rings = ringRefs.current.filter(Boolean);
      if (!rings.length) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'center 35%',
          scrub: 0.95,
          invalidateOnRefresh: true,
        },
      });

      rings.forEach((ringEl, idx) => {
        tl.fromTo(
          ringEl,
          { scale: 1.9 - idx * 0.25, opacity: 0.08, rotationZ: idx % 2 === 0 ? -12 : 12 },
          {
            scale: 0.34 - idx * 0.06,
            opacity: idx === 0 ? 0.42 : 0.65,
            rotationZ: 0,
            ease: 'power2.inOut',
            duration: 0.85,
          },
          idx * 0.06
        ).to(
          ringEl,
          {
            scale: 0.08,
            opacity: 0,
            ease: 'power2.in',
            duration: 0.25,
          },
          0.78
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-testid="z-inward-transition"
      className={styles.section}
      aria-label="Inward transition to stillness"
    >
      <div className={styles.depthAperture} aria-hidden="true">
        {[0, 1, 2].map((ringIdx) => (
          <div
            key={ringIdx}
            ref={(el) => {
              ringRefs.current[ringIdx] = el;
            }}
            className={styles.ring}
          />
        ))}
      </div>

      <div className={styles.statementStage}>
        <ScrubType
          text="Anyway, here we are."
          as="p"
          className={styles.statementText}
          splitBy="chars"
          start="top 82%"
          end="center 46%"
        />
      </div>
    </section>
  );
}
