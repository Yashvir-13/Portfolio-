'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useTransform } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import DarkroomLens3D from './DarkroomLens3D';
import ScrubType from './ScrubType';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import styles from './ScreeningGate.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScreeningGate — Beat 3: Scattered 3D darkroom emergence beside "Anyway, here we are."
 * followed by the 2.39:1 screening room emerging out of #000000 shadow.
 */
export default function ScreeningGate({ bleedPhoto, onInspectPhoto, film }) {
  const gateRef = useRef(null);
  const stage3dRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: gateRef,
    offset: ['start end', 'center center'],
  });
  const matteScale = useTransform(scrollYProgress, [0, 1], [1.18, 0.52]);

  useEffect(() => {
    const gate = gateRef.current;
    const stage3d = stage3dRef.current;
    if (!gate || !stage3d) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage3d,
        {
          rotateX: -22,
          z: 120,
          opacity: 0.16,
          filter: 'blur(4px) brightness(12%) contrast(300%)',
        },
        {
          rotateX: 0,
          z: 0,
          opacity: 1,
          filter: 'blur(0px) brightness(100%) contrast(100%)',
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
  }, []);

  if (!film) return null;
  const filmMeta = ['FILM', film.duration, film.year].filter(Boolean).join(' / ');

  return (
    <section data-shot="3" data-testid="screening-gate" className={styles.section}>
      <div className={styles.memoryRow}>
        <div className={styles.interruptionWrap}>
          <ScrubType text="Anyway, here we are." as="p" className="interruption" splitBy="chars" />
        </div>

        {bleedPhoto ? (
          <div className={styles.bleedSlot}>
            <DarkroomLens3D
              photo={bleedPhoto}
              index={1}
              lean="right"
              aspect="portrait"
              sizes="(max-width: 768px) 84vw, 34vw"
              onInspect={onInspectPhoto}
            />
          </div>
        ) : null}
      </div>

      <div ref={gateRef} className={styles.cinemaBlock}>
        <div className={styles.cinemaLabelRow}>
          <span className="text-mono">03 / SCREENING ROOM</span>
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
