'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import TactileFrame from './TactileFrame';
import { resolveProjectStep } from '@/lib/spatialHelpers';
import styles from './ProjectSpatialIndex.module.css';

/**
 * ProjectSpatialIndex — Beat 2: Kinetic editorial index of the 4 flagship projects.
 * Hover, focus, or ↑/↓ switches the active stage and dimmed room backdrop.
 * Mobile renders inline expandable disclosures under each project row.
 */
export default function ProjectSpatialIndex({ projects = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRefs = useRef([]);

  if (!projects.length) return null;
  const safeIndex = Math.min(activeIndex, projects.length - 1);
  const activeProject = projects[safeIndex];

  const handleKeyDown = (e, idx) => {
    const nextIdx = resolveProjectStep(idx, e.key, projects.length);
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIndex(nextIdx);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      data-shot="2"
      data-testid="project-spatial-index"
      className={styles.section}
      aria-labelledby="selected-works-label"
    >
      {/* Full-room darkened backdrop dissolve */}
      <div className={styles.backdropLayer} aria-hidden="true">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeProject.slug}
            className={styles.backdropPlate}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.16 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <ArchiveMedia
              src={activeProject.image}
              alt=""
              className={styles.backdropMedia}
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>
        <div className={styles.backdropVignette} />
      </div>

      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <span id="selected-works-label" className="text-mono">
            02 / SELECTED SYSTEMS &amp; ARTIFACTS
          </span>
          <span className="text-meta">HOVER, TAB OR ↑ ↓ TO SHIFT STAGE</span>
        </div>

        <div className={styles.stageGrid}>
          <ul className={styles.ledgerList} role="list">
            {projects.map((proj, idx) => {
              const isActive = idx === safeIndex;
              return (
                <li
                  key={proj.slug}
                  className={`${styles.ledgerItem} ${isActive ? styles.ledgerItemActive : ''}`}
                >
                  <button
                    ref={(el) => {
                      buttonRefs.current[idx] = el;
                    }}
                    type="button"
                    data-testid="project-index-item"
                    aria-current={isActive ? 'true' : undefined}
                    aria-expanded={isActive}
                    className={styles.ledgerButton}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                  >
                    <span className={styles.rowNum}>
                      {(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <span className={styles.rowTitle}>{proj.title}</span>
                    <span className={`${styles.rowMeta} text-meta`}>
                      {proj.category} · {proj.year}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="project-active-indicator"
                        className={styles.activeRule}
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                      />
                    )}
                  </button>

                  {/* Mobile inline disclosure panel */}
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        className={styles.mobileDisclosure}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className={styles.mobileFrame}>
                          <ArchiveMedia
                            src={proj.image}
                            alt={proj.title}
                            className={`${styles.stageMedia} cinematic-image`}
                            sizes="92vw"
                          />
                        </div>
                        {proj.excerpt ? <p className={styles.stageExcerpt}>{proj.excerpt}</p> : null}
                        <Link
                          href={`/work/${proj.slug}`}
                          className={styles.artifactLink}
                          data-cursor="OPEN"
                        >
                          VIEW ARTIFACT →
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          {/* Desktop floating artifact stage */}
          <div className={styles.desktopStage}>
            <AnimatePresence mode="wait">
              <motion.article
                key={activeProject.slug}
                data-testid="featured-work-card"
                className={styles.stageCard}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/work/${activeProject.slug}`}
                  className={styles.stageImageLink}
                  data-cursor="OPEN"
                  aria-label={`Open ${activeProject.title}`}
                >
                  <TactileFrame className={styles.stageFrame} intensity={4.2} shift={16}>
                    <div className={styles.stageFrameInner}>
                      <ArchiveMedia
                        src={activeProject.image}
                        alt={activeProject.title}
                        className={`${styles.stageMedia} cinematic-image`}
                        sizes="(max-width: 1024px) 46vw, 38vw"
                      />
                    </div>
                  </TactileFrame>
                </Link>

                <div className={styles.stageMeta}>
                  <span className="text-meta">
                    {(safeIndex + 1).toString().padStart(2, '0')} / {activeProject.category} ·{' '}
                    {activeProject.year}
                  </span>
                  <h2 data-testid="active-project-title" className={styles.stageTitle}>
                    {activeProject.title}
                  </h2>
                  {activeProject.excerpt ? (
                    <p className={styles.stageExcerpt}>{activeProject.excerpt}</p>
                  ) : null}
                  <Link
                    href={`/work/${activeProject.slug}`}
                    className={styles.artifactLink}
                    data-cursor="OPEN"
                  >
                    VIEW ARTIFACT →
                  </Link>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
