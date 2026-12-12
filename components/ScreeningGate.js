'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import ScatteredPhoto from './ScatteredPhoto';
import ScrubType from './ScrubType';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import styles from './ScreeningGate.module.css';

/**
 * ScreeningGate — Beat 3: Pairs an edge-blended photographic memory beside
 * "Anyway, here we are." and opens into the 2.39:1 screening room.
 */
export default function ScreeningGate({ bleedPhoto, onInspectPhoto, film }) {
  const gateRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: gateRef,
    offset: ['start end', 'center center'],
  });
  const matteScale = useTransform(scrollYProgress, [0, 1], [1.15, 0.55]);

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
            <ScatteredPhoto
              photo={bleedPhoto}
              index={1}
              variant="bleed"
              sizes="(max-width: 768px) 86vw, 34vw"
              parallaxRange={34}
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
          <div className={styles.letterboxWrap}>
            <TactileFrame className={styles.innerFrame} intensity={3.2} shift={12}>
              <ZoomAperture mode="dolly-in">
                <ArchiveMedia
                  src={film.image}
                  alt={film.title}
                  className={`${styles.stillMedia} cinematic-image`}
                  sizes="(max-width: 768px) 94vw, 82vw"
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

          <div className={styles.cinemaFooter}>
            <div>
              <h2 className={styles.cinemaTitle}>{film.title}</h2>
              {film.excerpt ? <p className={styles.cinemaExcerpt}>{film.excerpt}</p> : null}
            </div>
            <span className={styles.enterLink}>ENTER SCREENING →</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
