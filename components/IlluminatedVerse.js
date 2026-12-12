'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import ScatteredPhoto from './ScatteredPhoto';
import ScrubType from './ScrubType';
import { cycleIndex } from '@/lib/spatialHelpers';
import styles from './IlluminatedVerse.module.css';

/**
 * IlluminatedVerse — Manuscript centerpiece for poetry/fragments paired
 * with a floating draggable darkroom proof in the margin.
 */
export default function IlluminatedVerse({ writings = [], proofPhoto, onInspectPhoto }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const stageRef = useRef(null);
  const tabRefs = useRef([]);

  if (!writings.length) return null;
  const safeIdx = Math.min(activeIdx, writings.length - 1);
  const current = writings[safeIdx];

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = cycleIndex(idx, 1, writings.length);
      setActiveIdx(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = cycleIndex(idx, -1, writings.length);
      setActiveIdx(prev);
      tabRefs.current[prev]?.focus();
    }
  };

  return (
    <div ref={stageRef} data-testid="illuminated-verse" className={styles.stage}>
      <div className={styles.manuscriptCol}>
        <div className={styles.headerRow}>
          <span className="text-mono">
            WRITING / {current.kind} / {current.year}
          </span>

          {writings.length > 1 ? (
            <div className={styles.tabRow} role="tablist" aria-label="Selected verses">
              {writings.map((piece, idx) => (
                <button
                  key={piece.slug}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIdx}
                  className={`${styles.tabBtn} ${idx === safeIdx ? styles.tabActive : ''}`}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={current.slug}
            className={styles.verseBody}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <ScrubType
              text={current.preview}
              as="p"
              className={styles.verseText}
              splitBy="words"
              start="top 90%"
              end="top 58%"
            />

            <div className={styles.verseFooter}>
              <span className={styles.verseTitle}>{current.title}</span>
              <Link
                href={`/writing/${current.slug}`}
                className={styles.readLink}
                data-cursor="READ"
              >
                READ MANUSCRIPT →
              </Link>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {proofPhoto ? (
        <div className={styles.floatingProofSlot}>
          <ScatteredPhoto
            photo={proofPhoto}
            index={2}
            variant="proof"
            constraintsRef={stageRef}
            initialTilt={-3}
            sizes="(max-width: 768px) 82vw, 28vw"
            onInspect={onInspectPhoto}
          />
        </div>
      ) : null}
    </div>
  );
}
