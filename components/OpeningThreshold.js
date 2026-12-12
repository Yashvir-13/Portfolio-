'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import DecodeText from './DecodeText';
import KineticLine from './KineticLine';
import ScrubType from './ScrubType';
import styles from './OpeningThreshold.module.css';

/**
 * OpeningThreshold — Beat 1: Monumental YASHVIR entrance, radial darkroom
 * pointer/scroll aperture blending the opening photograph into #000000,
 * and the opening statement.
 */
export default function OpeningThreshold({ leadPhoto, onInspectPhoto }) {
  const photoStageRef = useRef(null);
  const triggerRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: photoStageRef,
    offset: ['start end', 'end start'],
  });
  const photoScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.0, 1.04]);
  const photoOpacity = useTransform(scrollYProgress, [0, 0.28, 0.85, 1], [0.55, 1, 0.92, 0.68]);

  const handleStagePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * 18);
    mouseY.set(ny * 12);

    const px = `${((nx + 0.5) * 100).toFixed(1)}%`;
    const py = `${((ny + 0.5) * 100).toFixed(1)}%`;
    e.currentTarget.style.setProperty('--mx', px);
    e.currentTarget.style.setProperty('--my', py);
  };

  const handleHeroPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    mouseX.set(nx * 14);
    mouseY.set(ny * 10);
  };

  const metaParts = ['02:17 AM', leadPhoto?.location, leadPhoto?.year].filter(Boolean);

  return (
    <section
      data-shot="1"
      data-testid="opening-threshold"
      className={styles.section}
      onPointerMove={handleHeroPointerMove}
    >
      <div className={styles.heroRoom}>
        <span className={styles.shotNumeral} aria-hidden="true">
          01
        </span>

        <motion.div className={styles.heroTitleWrap} style={{ x: smoothX, y: smoothY }}>
          <KineticLine
            as="h1"
            text="YASHVIR"
            splitBy="chars"
            immediate
            velocityTrack
            className={`${styles.heroTitle} text-hero`}
          />
        </motion.div>

        <span className={`${styles.scrollCue} text-meta`}>
          <DecodeText text="02:17 AM / ENTER ARCHIVE" />
        </span>
      </div>

      <div
        ref={photoStageRef}
        className={styles.photoStage}
        onPointerMove={handleStagePointerMove}
      >
        <div className={styles.photoMetaRail}>
          <span className={`${styles.metaVertical} text-mono`}>
            <DecodeText text={metaParts.join(' / ')} />
          </span>
        </div>

        <button
          ref={triggerRef}
          type="button"
          data-testid="opening-photo-trigger"
          data-cursor="INSPECT"
          className={styles.photoButton}
          onClick={() => onInspectPhoto?.(0, triggerRef.current)}
          aria-label={`Inspect ${leadPhoto?.title || 'Opening photograph'} in Lighttable`}
        >
          <motion.div
            className={styles.photoMaskWrap}
            style={{ scale: photoScale, opacity: photoOpacity }}
          >
            <div data-testid="lcp-hero-media" className={styles.mediaInner}>
              <ArchiveMedia
                src={leadPhoto?.hero_image || '/images/sky.jpg'}
                alt={leadPhoto?.title || 'Archive photograph'}
                className={`${styles.leadImage} cinematic-image`}
                sizes="(max-width: 768px) 100vw, 76vw"
                isLcp
              />
            </div>
          </motion.div>
        </button>
      </div>

      <div className={styles.statementWrap}>
        <ScrubType
          text={'If any of this makes sense,\nlet me know.'}
          className={styles.statement}
          splitBy="chars"
        />
      </div>
    </section>
  );
}
