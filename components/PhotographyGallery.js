'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import LighttableModal from './LighttableModal';
import { segmentGraphemes } from '@/lib/textSegmentation';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from '@/app/photography/photography.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const subscribeNoop = () => () => {};
const ARCH_PHRASE = 'OBSERVED IN SILENCE';

/**
 * PhotographyGallery — Codrops Staggered3DGridAnimations choreography matching
 * StaggeredBridgeGrid: 60fps GPU-only staggered 2-column 3D card emergence (rotateX 70->0->-50,
 * rotateZ +/-5, skewX +/-18, z 280->0->240 + inner scaleY 1.55->1->1.42), scroll-scrubbed
 * horizontal ticker, center-outward arched phrase, and column-staggered radial contact matrix.
 */
export default function PhotographyGallery({ photos = [] }) {
  const rootRef = useRef(null);
  const tickerRef = useRef(null);
  const cardRefs = useRef([]);
  const mediaRefs = useRef([]);
  const archRef = useRef(null);
  const matrixRef = useRef(null);
  const triggerRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [viewMode, setViewMode] = useState('stream');
  const prefersReducedMotion = usePrefersReducedMotion();
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const streamPlates = useMemo(() => {
    if (!photos.length) return [];
    const targetCount = Math.max(photos.length, 10);
    return Array.from({ length: targetCount }, (_, idx) => ({
      ...photos[idx % photos.length],
      photoIndex: idx % photos.length,
      slotKey: `stream-${idx}`,
    }));
  }, [photos]);

  const matrixColumns = useMemo(() => {
    if (!photos.length) return [];
    const colCount = Math.min(7, Math.max(5, photos.length));
    const cols = Array.from({ length: colCount }, () => []);
    const tileCount = Math.max(photos.length, colCount * 2);
    for (let i = 0; i < tileCount; i++) {
      cols[i % colCount].push({
        ...photos[i % photos.length],
        photoIndex: i % photos.length,
        slotKey: `matrix-${i}`,
      });
    }
    return cols;
  }, [photos]);

  const tickerLine = useMemo(() => {
    if (!photos.length) return 'STILL LIGHT · SILENT OBSERVATIONS';
    return photos
      .map((p) => [p.title, p.location].filter((v) => v && v !== 'Unknown').join(' · '))
      .filter(Boolean)
      .join('   ·   ');
  }, [photos]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !photos.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      if (viewMode === 'stream') {
        if (tickerRef.current) {
          gsap.fromTo(
            tickerRef.current,
            { xPercent: 14, opacity: 0.16 },
            {
              xPercent: -34,
              opacity: 0.52,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.0,
              },
            }
          );
        }

        cardRefs.current.forEach((cardEl, idx) => {
          const innerEl = mediaRefs.current[idx];
          if (!cardEl || !innerEl) return;

          const isLeft = idx % 2 === 0;
          const enterX = isLeft ? -38 : 38;
          const enterZRot = isLeft ? 5 : -5;
          const enterSkew = isLeft ? -18 : 18;

          gsap.set(cardEl, {
            z: 280,
            rotateX: 70,
            rotateZ: enterZRot,
            xPercent: enterX,
            skewX: enterSkew,
            yPercent: 72,
            opacity: 0.08,
          });
          gsap.set(innerEl, { scaleY: 1.55 });

          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: cardEl,
              start: 'top bottom+=10%',
              end: 'bottom top-=18%',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          cardTl
            .to(
              cardEl,
              {
                z: 0,
                rotateX: 0,
                rotateZ: 0,
                xPercent: 0,
                skewX: 0,
                yPercent: 0,
                opacity: 1,
                ease: 'power2.out',
                duration: 0.4,
              },
              0
            )
            .to(innerEl, { scaleY: 1, ease: 'power2.out', duration: 0.4 }, 0)
            .to(
              cardEl,
              {
                z: 240,
                rotateX: -50,
                rotateZ: -enterZRot * 0.35,
                xPercent: -enterX * 0.4,
                skewX: -enterSkew * 0.5,
                opacity: 0.14,
                ease: 'power2.in',
                duration: 0.34,
              },
              0.66
            )
            .to(innerEl, { scaleY: 1.42, ease: 'power2.in', duration: 0.34 }, 0.66);
        });

        if (archRef.current) {
          const glyphs = archRef.current.querySelectorAll(`.${styles.archChar}`);
          if (glyphs.length) {
            gsap.fromTo(
              glyphs,
              { yPercent: 180, opacity: 0.1 },
              {
                yPercent: 0,
                opacity: 1,
                ease: 'power2.out',
                stagger: { each: 0.04, from: 'center' },
                scrollTrigger: {
                  trigger: archRef.current,
                  start: 'top 90%',
                  end: 'center 42%',
                  scrub: 0.9,
                },
              }
            );
          }
        }
      }

      if (matrixRef.current) {
        const cols = matrixRef.current.querySelectorAll(`.${styles.matrixCol}`);
        if (cols.length) {
          gsap.fromTo(
            cols,
            { yPercent: viewMode === 'grid' ? 35 : 140, opacity: 0.08, scale: 0.94 },
            {
              yPercent: 0,
              opacity: 1,
              scale: 1,
              ease: 'power2.out',
              stagger: { each: 0.06, from: 'center' },
              scrollTrigger:
                viewMode === 'grid'
                  ? undefined
                  : {
                      trigger: matrixRef.current,
                      start: 'top 94%',
                      end: 'center 52%',
                      scrub: 0.9,
                    },
              duration: viewMode === 'grid' ? 0.75 : undefined,
            }
          );
        }
      }
    }, rootRef);

    return () => ctx.revert();
  }, [viewMode, photos.length, streamPlates.length, prefersReducedMotion]);

  const handleClose = () => {
    const returnIdx = activeIndex;
    setActiveIndex(null);
    if (returnIdx !== null && triggerRefs.current[returnIdx]) {
      window.requestAnimationFrame(() => triggerRefs.current[returnIdx]?.focus());
    }
  };

  const archTokens = segmentGraphemes(ARCH_PHRASE);

  return (
    <div
      ref={rootRef}
      data-hydrated={hydrated ? 'true' : 'false'}
      data-view-mode={viewMode}
    >
      <div className={styles.modeBar} role="tablist" aria-label="Photography layout mode">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'stream'}
          data-testid="photo-mode-stream"
          className={`${styles.modeBtn} ${viewMode === 'stream' ? styles.modeActive : ''}`}
          onClick={() => setViewMode('stream')}
        >
          SEQUENCE
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'grid'}
          data-testid="photo-mode-grid"
          className={`${styles.modeBtn} ${viewMode === 'grid' ? styles.modeActive : ''}`}
          onClick={() => setViewMode('grid')}
        >
          INDEX [{String(photos.length).padStart(2, '0')}]
        </button>
      </div>

      {viewMode === 'stream' ? (
        <section className={styles.streamSection}>
          <div className={styles.tickerMask} aria-hidden="true">
            <div ref={tickerRef} className={`${styles.tickerTrack} text-mono`}>
              {tickerLine} &nbsp;·&nbsp; {tickerLine}
            </div>
          </div>

          {/* Grid 1: Dense Staggered 2-column 3D darkroom corridor */}
          <div className={styles.gridWrap}>
            {streamPlates.map((plate, idx) => (
              <figure
                key={plate.slotKey}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`${styles.card} ${idx % 2 === 1 ? styles.cardStaggerRight : ''}`}
              >
                <button
                  ref={(el) => {
                    if (idx < photos.length) triggerRefs.current[plate.photoIndex] = el;
                  }}
                  type="button"
                  data-testid={idx < photos.length ? 'photo-trigger' : undefined}
                  data-cursor="INSPECT"
                  className={styles.trigger}
                  onClick={() => (plate.hero_image ? setActiveIndex(plate.photoIndex) : null)}
                  aria-label={`Inspect ${plate.title || 'Archive photograph'} in Lighttable`}
                >
                  <div className={styles.frame3d}>
                    <div
                      ref={(el) => {
                        mediaRefs.current[idx] = el;
                      }}
                      className={styles.mediaWrap}
                    >
                      <ArchiveMedia
                        src={plate.hero_image}
                        alt={plate.title || 'Archive photograph'}
                        className={`${styles.media} cinematic-image`}
                        sizes="(max-width: 768px) 68vw, 24vw"
                      />
                    </div>
                  </div>
                </button>
              </figure>
            ))}
          </div>

          <div ref={archRef} className={styles.archWrap}>
            <p className={styles.archPhrase} aria-label={ARCH_PHRASE}>
              {archTokens.map((char, idx) =>
                char === ' ' ? (
                  <span key={`space-${idx}`} className={styles.archSpace}>
                    {' '}
                  </span>
                ) : (
                  <span key={`ch-${idx}`} className={styles.archChar} aria-hidden="true">
                    {char}
                  </span>
                )
              )}
            </p>
          </div>
        </section>
      ) : null}

      {/* Grid 2: Symmetrical multi-column matrix rising from center with edge vignette */}
      <section className={styles.matrixSection}>
        <div
          ref={matrixRef}
          className={styles.matrixGrid}
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, matrixColumns.length)}, minmax(0, 1fr))`,
          }}
        >
          {matrixColumns.map((colItems, colIdx) => (
            <div key={`col-${colIdx}`} className={styles.matrixCol}>
              {colItems.map((item) => (
                <button
                  key={item.slotKey}
                  ref={(el) => {
                    if (viewMode === 'grid') triggerRefs.current[item.photoIndex] = el;
                  }}
                  type="button"
                  data-testid={viewMode === 'grid' ? 'photo-trigger' : undefined}
                  data-cursor="INSPECT"
                  className={styles.matrixTileBtn}
                  onClick={() => (item.hero_image ? setActiveIndex(item.photoIndex) : null)}
                  aria-label={`Inspect ${item.title || 'Archive photograph'} in Lighttable`}
                >
                  <div className={styles.matrixTile}>
                    <ArchiveMedia
                      src={item.hero_image}
                      alt={item.title || 'Archive photograph'}
                      className={`${styles.media} cinematic-image`}
                      sizes="15vw"
                    />
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      <LighttableModal
        photos={photos}
        activeIndex={activeIndex}
        onClose={handleClose}
        onNavigate={setActiveIndex}
      />
    </div>
  );
}
