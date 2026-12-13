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
 * PhotographyGallery — Codrops Staggered3DGridAnimations choreography using
 * strictly unique photos (zero duplicates) and clean hover framing (no color/zoom distortion).
 * `SEQUENCE` presents the 2-column 3D emergence corridor + horizontal ticker;
 * `INDEX` presents the multi-column contact matrix rising symmetrically from center.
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

  const uniquePlates = useMemo(
    () =>
      photos.map((photo, idx) => ({
        ...photo,
        photoIndex: idx,
        slotKey: photo.id || `plate-${idx}`,
      })),
    [photos]
  );

  // Distribute each unique photograph cleanly across columns without duplicating any photo
  const matrixColumns = useMemo(() => {
    if (!uniquePlates.length) return [];
    const colCount = Math.min(5, Math.max(1, uniquePlates.length));
    const cols = Array.from({ length: colCount }, () => []);
    uniquePlates.forEach((plate, idx) => {
      cols[idx % colCount].push(plate);
    });
    return cols;
  }, [uniquePlates]);

  const tickerLine = useMemo(() => {
    if (!uniquePlates.length) return 'STILL LIGHT · SILENT OBSERVATIONS';
    return uniquePlates
      .map((p) => [p.title, p.location].filter((v) => v && v !== 'Unknown').join(' · '))
      .filter(Boolean)
      .join('   ·   ');
  }, [uniquePlates]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !uniquePlates.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      if (viewMode === 'stream') {
        if (tickerRef.current) {
          gsap.fromTo(
            tickerRef.current,
            { xPercent: 12, opacity: 0.25 },
            {
              xPercent: -30,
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
          const enterX = isLeft ? -34 : 34;
          const enterZRot = isLeft ? 4.5 : -4.5;
          const enterSkew = isLeft ? -16 : 16;
          const isInitialPair = idx < 2;

          // Keep the opening pair framed and visible immediately on load while still 3D-scrubbing on scroll
          gsap.set(cardEl, {
            z: isInitialPair ? 40 : 260,
            rotateX: isInitialPair ? 14 : 68,
            rotateZ: isInitialPair ? enterZRot * 0.2 : enterZRot,
            xPercent: isInitialPair ? enterX * 0.15 : enterX,
            skewX: isInitialPair ? enterSkew * 0.2 : enterSkew,
            yPercent: isInitialPair ? 0 : 56,
            opacity: isInitialPair ? 0.92 : 0.14,
          });
          gsap.set(innerEl, { scaleY: isInitialPair ? 1.08 : 1.52 });

          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: cardEl,
              start: isInitialPair ? 'top 88%' : 'top bottom+=8%',
              end: 'bottom top-=16%',
              scrub: 0.85,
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
                z: 220,
                rotateX: -48,
                rotateZ: -enterZRot * 0.35,
                xPercent: -enterX * 0.4,
                skewX: -enterSkew * 0.5,
                opacity: 0.16,
                ease: 'power2.in',
                duration: 0.35,
              },
              0.65
            )
            .to(innerEl, { scaleY: 1.4, ease: 'power2.in', duration: 0.35 }, 0.65);
        });

        if (archRef.current) {
          const glyphs = archRef.current.querySelectorAll(`.${styles.archChar}`);
          if (glyphs.length) {
            gsap.fromTo(
              glyphs,
              { yPercent: 160, opacity: 0.15 },
              {
                yPercent: 0,
                opacity: 1,
                ease: 'power2.out',
                stagger: { each: 0.035, from: 'center' },
                scrollTrigger: {
                  trigger: archRef.current,
                  start: 'top 92%',
                  end: 'center 52%',
                  scrub: 0.85,
                },
              }
            );
          }
        }
      }

      if (viewMode === 'grid' && matrixRef.current) {
        const cols = matrixRef.current.querySelectorAll(`.${styles.matrixCol}`);
        if (cols.length) {
          gsap.fromTo(
            cols,
            { yPercent: 28, opacity: 0.12, scale: 0.95 },
            {
              yPercent: 0,
              opacity: 1,
              scale: 1,
              ease: 'power2.out',
              stagger: { each: 0.06, from: 'center' },
              duration: 0.75,
            }
          );
        }
      }
    }, rootRef);

    return () => ctx.revert();
  }, [viewMode, uniquePlates.length, prefersReducedMotion]);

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
          INDEX [{String(uniquePlates.length).padStart(2, '0')}]
        </button>
      </div>

      {viewMode === 'stream' ? (
        <section className={styles.streamSection}>
          <div className={styles.tickerMask} aria-hidden="true">
            <div ref={tickerRef} className={`${styles.tickerTrack} text-mono`}>
              {tickerLine} &nbsp;·&nbsp; {tickerLine}
            </div>
          </div>

          <div className={styles.gridWrap}>
            {uniquePlates.map((plate, idx) => (
              <figure
                key={plate.slotKey}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`${styles.card} ${idx % 2 === 1 ? styles.cardStaggerRight : ''}`}
              >
                <button
                  ref={(el) => {
                    triggerRefs.current[plate.photoIndex] = el;
                  }}
                  type="button"
                  data-testid="photo-trigger"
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
      ) : (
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
                      triggerRefs.current[item.photoIndex] = el;
                    }}
                    type="button"
                    data-testid="photo-trigger"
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
                        sizes="20vw"
                      />
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <LighttableModal
        photos={photos}
        activeIndex={activeIndex}
        onClose={handleClose}
        onNavigate={setActiveIndex}
      />
    </div>
  );
}
