'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import { getDiagonalActiveIndex, getProjectCollageTiles } from '@/lib/diagonalCollage';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './DiagonalProjectsShowcase.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const EXIT_DEPTH_VECTORS = [
  { z: 240, xPercent: -10, yPercent: -18, scale: 1.16 },
  { z: -260, xPercent: 8, yPercent: -16, scale: 0.82 },
  { z: -260, xPercent: -8, yPercent: 16, scale: 0.82 },
  { z: 240, xPercent: 10, yPercent: 18, scale: 1.16 },
];

const ENTER_DEPTH_VECTORS = [
  { z: -320, xPercent: 10, yPercent: 18, scale: 0.78 },
  { z: 260, xPercent: -8, yPercent: 16, scale: 1.18 },
  { z: 260, xPercent: 8, yPercent: -16, scale: 1.18 },
  { z: -320, xPercent: -10, yPercent: -18, scale: 0.78 },
];

/**
 * DiagonalProjectsShowcase — Beat 2: Sticky-locked Z-axis entrance from deep -Z,
 * depth-layered DiagonalThumbnails transitions across 4 projects, and clean
 * Z-axis zoom-out into blackness while still sticky.
 */
export default function DiagonalProjectsShowcase({ projects = [] }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const zoomStageRef = useRef(null);
  const slideRefs = useRef([]);
  const copyRefs = useRef([]);
  const tileRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const zoomStage = zoomStageRef.current;
    if (!section || !zoomStage || !projects.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(zoomStage, { z: -1240, scale: 0.36, opacity: 0 });

      // Strictly sticky-locked pure Z-axis entrance (-Z -> 0) and exit (0 -> -Z),
      // eliminating all un-sticky scroll-off and horizontal entrance/exit sweeps.
      const envelopeTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      envelopeTl
        .to(
          zoomStage,
          { z: 0, scale: 1, opacity: 1, duration: 0.075, ease: 'power3.out' },
          0
        )
        .to(zoomStage, { z: 0, scale: 1, opacity: 1, duration: 0.765, ease: 'none' }, 0.075)
        .to(
          zoomStage,
          { z: -1320, scale: 0.32, opacity: 0, duration: 0.14, ease: 'power2.in' },
          0.84
        );

      projects.forEach((_, idx) => {
        const copyEl = copyRefs.current[idx];
        const tiles = tileRefs.current[idx] || [];
        if (idx === 0) {
          tiles.forEach((tile) => {
            if (tile) gsap.set(tile, { z: 0, xPercent: 0, yPercent: 0, scale: 1, opacity: 0.42 });
          });
          if (copyEl) gsap.set(copyEl, { z: 0, opacity: 1, scale: 1 });
        } else {
          tiles.forEach((tile, tileIdx) => {
            if (!tile) return;
            const vec = ENTER_DEPTH_VECTORS[tileIdx % 4];
            gsap.set(tile, {
              z: vec.z,
              xPercent: vec.xPercent,
              yPercent: vec.yPercent,
              scale: vec.scale,
              opacity: 0,
            });
          });
          if (copyEl) gsap.set(copyEl, { z: -260, opacity: 0, scale: 0.88 });
        }
      });

      const count = projects.length;
      if (count <= 1) return;

      // Balanced Z-depth transition timing across all 4 projects before 80% Z zoom-out
      const segment = 1 / count;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '76% bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = getDiagonalActiveIndex(self.progress, count);
            setActiveIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      for (let i = 0; i < count - 1; i++) {
        const transStart = (i + 0.5) * segment;
        const transDur = segment * 0.5;
        const outTiles = tileRefs.current[i] || [];
        const inTiles = tileRefs.current[i + 1] || [];
        const outCopy = copyRefs.current[i];
        const inCopy = copyRefs.current[i + 1];

        outTiles.forEach((tile, tileIdx) => {
          if (!tile) return;
          const vec = EXIT_DEPTH_VECTORS[tileIdx % 4];
          tl.to(
            tile,
            {
              z: vec.z,
              xPercent: vec.xPercent,
              yPercent: vec.yPercent,
              scale: vec.scale,
              opacity: 0,
              ease: 'power2.inOut',
              duration: transDur,
            },
            transStart
          );
        });

        if (outCopy) {
          tl.to(
            outCopy,
            { z: 220, scale: 1.08, opacity: 0, ease: 'power2.in', duration: transDur * 0.55 },
            transStart
          );
        }

        inTiles.forEach((tile) => {
          if (!tile) return;
          tl.to(
            tile,
            {
              z: 0,
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              opacity: 0.42,
              ease: 'power2.out',
              duration: transDur,
            },
            transStart + transDur * 0.2
          );
        });

        if (inCopy) {
          tl.to(
            inCopy,
            { z: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: transDur * 0.65 },
            transStart + transDur * 0.35
          );
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [projects, prefersReducedMotion]);

  if (!projects.length) return null;
  const safeIdx = Math.min(activeIdx, projects.length - 1);

  return (
    <section
      ref={sectionRef}
      data-shot="2"
      data-testid="diagonal-projects-showcase"
      data-active-index={safeIdx}
      className={styles.section}
      aria-label="Selected systems and artifacts"
    >
      <div ref={stageRef} className={styles.stickyStage}>
        <div ref={zoomStageRef} className={styles.zoomStage}>
          {projects.map((proj, idx) => {
            const isFocal = prefersReducedMotion || idx === safeIdx;
            const tiles = getProjectCollageTiles(proj, idx);

            return (
              <article
                key={proj.slug}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                data-testid="diagonal-project-slide"
                data-active={isFocal ? 'true' : 'false'}
                inert={!isFocal}
                style={{
                  zIndex: isFocal ? 4 : 2,
                  pointerEvents: isFocal ? 'auto' : 'none',
                }}
                className={styles.slide}
              >
                <div className={styles.collageMask} aria-hidden="true">
                  <div className={styles.collageWrap}>
                    <div className={styles.collageInner}>
                      {tiles.map((tile, tileIdx) => {
                        const tilePosClass =
                          tileIdx === 0
                            ? styles.tileTallTopLeft
                            : tileIdx === 1
                              ? styles.tileShortTopRight
                              : tileIdx === 2
                                ? styles.tileShortBottomLeft
                                : styles.tileTallBottomRight;

                        return (
                          <div
                            key={tile.id}
                            ref={(el) => {
                              if (!tileRefs.current[idx]) tileRefs.current[idx] = [];
                              tileRefs.current[idx][tileIdx] = el;
                            }}
                            className={`${styles.tile} ${tilePosClass}`}
                          >
                            <ArchiveMedia
                              src={tile.src}
                              alt={tile.alt}
                              className={`${styles.tileImage} cinematic-image`}
                              sizes="(max-width: 768px) 44vw, 28vw"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div
                  ref={(el) => {
                    copyRefs.current[idx] = el;
                  }}
                  className={styles.copyLayer}
                >
                  <span className={`text-meta ${styles.projectMeta}`}>
                    {(idx + 1).toString().padStart(2, '0')} · {proj.category} · {proj.year}
                  </span>
                  <h2 data-testid="diagonal-project-title" className={styles.projectTitle}>
                    {proj.title}
                  </h2>
                  {proj.excerpt ? <p className={styles.projectExcerpt}>{proj.excerpt}</p> : null}
                  <Link
                    href={`/work/${proj.slug}`}
                    data-testid="project-showcase-link"
                    tabIndex={isFocal ? 0 : -1}
                    className={styles.artifactLink}
                    data-cursor="OPEN"
                  >
                    VIEW ARTIFACT →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
