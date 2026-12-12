'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useTransform } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import ScrubType from './ScrubType';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './ScreeningGate.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScreeningGate — Pure 2.39:1 screening room emerging out of #000000 shadow
 * after ZInwardTransition and "Anyway, here we are.".
 */
export default function ScreeningGate({ film }) {
  const gateRef = useRef(null);
  const stage3dRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: gateRef,
    offset: ['start end', 'center center'],
  });
  const matteScale = useTransform(scrollYProgress, [0, 1], [1.18, 0.52]);

  useEffect(() => {
    const gate = gateRef.current;
    const stage3d = stage3dRef.current;
    if (!gate || !stage3d || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage3d,
        {
          rotateX: -18,
          z: 96,
          opacity: 0.22,
        },
        {
          rotateX: 0,
          z: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gate,
            start: 'top 92%',
            end: 'center 52%',
            scrub: 0.8,
          },
        }
      );
    }, gateRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  if (!film) return null;
  const filmMeta = ['FILM', film.duration, film.year].filter(Boolean).join(' / ');

  return (
    <section data-shot="4" data-testid="screening-gate" className={styles.section}>
      <div ref={gateRef} className={styles.cinemaBlock}>
        <div className={styles.cinemaLabelRow}>
          <span className="text-mono">SCREENING ROOM</span>
          <span className="text-meta">{filmMeta}</span>
        </div>

        <Link
          href={`/films/${film.slug}`}
          className={styles.cinemaLink}
          data-cursor="FILM"
          aria-label={`Open film ${film.title}`}
        >
          <div className={styles.cinemaPerspective}>
            <div ref={stage3dRef} className={styles.letterboxWrap}>
              <TactileFrame className={styles.innerFrame} intensity={3.2} shift={12}>
                <ZoomAperture mode="dolly-in">
                  <ArchiveMedia
                    src={film.image}
                    alt={film.title}
                    className={`${styles.stillMedia} cinematic-image`}
                    sizes="(max-width: 768px) 94vw, 86vw"
                  />
                </ZoomAperture>
              </TactileFrame>
              <motion.span
                className={styles.matteTop}
                style={{ scaleY: matteScale }}
                aria-hidden="true"
              />
              <motion.span
                className={styles.matteBottom}
                style={{ scaleY: matteScale }}
                aria-hidden="true"
              />
            </div>
          </div>

          <div className={styles.cinemaFooter}>
            <div>
              <ScrubType text={film.title} as="h2" className={styles.cinemaTitle} splitBy="chars" />
              {film.excerpt ? <p className={styles.cinemaExcerpt}>{film.excerpt}</p> : null}
            </div>
            <span className={styles.enterLink}>ENTER SCREENING →</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
