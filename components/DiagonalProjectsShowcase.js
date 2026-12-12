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

// Perpendicular slide vectors matching Codrops DiagonalThumbnails inside the -22.5deg frame
const EXIT_AXES = [
  { xPercent: -135, yPercent: 0 },
  { xPercent: 0, yPercent: -135 },
  { xPercent: 0, yPercent: 135 },
  { xPercent: 135, yPercent: 0 },
];

const ENTER_AXES = [
  { xPercent: 135, yPercent: 0 },
  { xPercent: 0, yPercent: 135 },
  { xPercent: 0, yPercent: -135 },
  { xPercent: -135, yPercent: 0 },
];

/**
 * DiagonalProjectsShowcase — Scroll-driven DiagonalThumbnails adaptation.
 * Renders a zero-pin, -22.5deg tilted 2x2 collage behind centered serif project typography.
 * Scrolling glides thumbnails smoothly along perpendicular diagonal vectors—no clicks or brick locks.
 */
export default function DiagonalProjectsShowcase({ projects = [] }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const slideRefs = useRef([]);
  const copyRefs = useRef([]);
  const tileRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || !projects.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // Soft buoyant arrival before sticky center locks visually, zero brick-wall snap
      gsap.fromTo(
        stage,
        { y: 56, opacity: 0.12 },
        {
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            end: 'top 18%',
            scrub: 1.25,
          },
        }
      );

      // Gentle float-out handoff into Staggered3DGridAnimations below
      gsap.to(stage, {
        y: -48,
        opacity: 0.14,
        ease: 'power1.in',
        scrollTrigger: {
          trigger: section,
          start: 'bottom 86%',
          end: 'bottom 8%',
          scrub: 1.2,
        },
      });

      // Initialize project layers: first visible, following projects parked off-axis
      projects.forEach((_, idx) => {
        const copyEl = copyRefs.current[idx];
        const tiles = tileRefs.current[idx] || [];
        if (idx === 0) {
          tiles.forEach((tile) => {
            if (tile) gsap.set(tile, { xPercent: 0, yPercent: 0, opacity: 0.38 });
          });
          if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0 });
        } else {
          tiles.forEach((tile, tileIdx) => {
            if (!tile) return;
            const vec = ENTER_AXES[tileIdx % 4];
            gsap.set(tile, { xPercent: vec.xPercent, yPercent: vec.yPercent, opacity: 0 });
          });
          if (copyEl) gsap.set(copyEl, { opacity: 0, y: 36 });
        }
      });

      const count = projects.length;
      if (count <= 1) return;

      const segment = 1 / count;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 12%',
          end: 'bottom 88%',
          scrub: 1.3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = getDiagonalActiveIndex(self.progress, count);
            setActiveIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      for (let i = 0; i < count - 1; i++) {
        const transStart = (i + 0.56) * segment;
        const transDur = segment * 0.44;
        const outTiles = tileRefs.current[i] || [];
        const inTiles = tileRefs.current[i + 1] || [];
        const outCopy = copyRefs.current[i];
        const inCopy = copyRefs.current[i + 1];

        outTiles.forEach((tile, tileIdx) => {
          if (!tile) return;
          const vec = EXIT_AXES[tileIdx % 4];
          tl.to(
            tile,
            {
              xPercent: vec.xPercent,
              yPercent: vec.yPercent,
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
            {
              y: -38,
              opacity: 0,
              ease: 'power2.in',
              duration: transDur * 0.6,
            },
            transStart
          );
        }

        inTiles.forEach((tile) => {
          if (!tile) return;
          tl.to(
            tile,
            {
              xPercent: 0,
              yPercent: 0,
              opacity: 0.38,
              ease: 'power3.out',
              duration: transDur,
            },
            transStart + transDur * 0.22
          );
        });

        if (inCopy) {
          tl.to(
            inCopy,
            {
              y: 0,
              opacity: 1,
              ease: 'power3.out',
              duration: transDur * 0.72,
            },
            transStart + transDur * 0.34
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
                            sizes="(max-width: 768px) 52vw, 34vw"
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
    </section>
  );
}
