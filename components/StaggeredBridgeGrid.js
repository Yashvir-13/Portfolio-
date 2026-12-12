'use client';

import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import { segmentGraphemes } from '@/lib/textSegmentation';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './StaggeredBridgeGrid.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const ARCH_PHRASE = 'OBSERVED IN SILENCE';

/**
 * StaggeredBridgeGrid — Beat 3: Codrops Staggered3DGridAnimations bridge.
 * Expands the photo archive into a denser 10-card 3D Z-axis corridor + horizontal marquee,
 * center-symmetric arched phrase, and 7-column center-outward Grid 2 wave before
 * launching into Beat 4 Experiment 6 curved shader ribbons.
 * Uses GPU transform + opacity exclusively (zero scroll blur filters) for 60fps smoothness.
 */
export default function StaggeredBridgeGrid({ photos = [], onInspectPhoto }) {
  const rootRef = useRef(null);
  const tickerRef = useRef(null);
  const cardRefs = useRef([]);
  const mediaRefs = useRef([]);
  const archRef = useRef(null);
  const matrixRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const { bridgePlates, matrixPlates } = useMemo(() => {
    if (!photos.length) return { bridgePlates: [], matrixPlates: [] };
    const bridge = Array.from({ length: 10 }, (_, idx) => ({
      ...photos[idx % photos.length],
      photoIndex: idx % photos.length,
      slotKey: `bridge-${idx}`,
    }));
    const matrix = Array.from({ length: 14 }, (_, idx) => ({
      ...photos[(idx + 2) % photos.length],
      photoIndex: (idx + 2) % photos.length,
      slotKey: `matrix-${idx}`,
    }));
    return { bridgePlates: bridge, matrixPlates: matrix };
  }, [photos]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !bridgePlates.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      if (tickerRef.current) {
        gsap.fromTo(
          tickerRef.current,
          { xPercent: 16, opacity: 0.14 },
          {
            xPercent: -36,
            opacity: 0.48,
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
          yPercent: 76,
          opacity: 0.06,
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

      if (matrixRef.current) {
        const cols = matrixRef.current.querySelectorAll(`.${styles.matrixCol}`);
        if (cols.length) {
          gsap.fromTo(
            cols,
            { yPercent: 160, opacity: 0.08, scale: 0.92 },
            {
              yPercent: 0,
              opacity: 1,
              scale: 1,
              ease: 'power2.out',
              stagger: { each: 0.06, from: 'center' },
              scrollTrigger: {
                trigger: matrixRef.current,
                start: 'top 92%',
                end: 'center 48%',
                scrub: 0.95,
              },
            }
          );
        }
      }
    }, rootRef);

    return () => ctx.revert();
  }, [bridgePlates.length, prefersReducedMotion]);

  if (!bridgePlates.length) return null;

  const archTokens = segmentGraphemes(ARCH_PHRASE);
  const columns = Array.from({ length: 7 }, (_, colIdx) => [
    matrixPlates[colIdx],
    matrixPlates[colIdx + 7],
  ]);

  return (
    <section
      ref={rootRef}
      data-testid="staggered-bridge-grid"
      className={styles.section}
      aria-label="Darkroom 3D photography transition"
    >
      <div className={styles.tickerMask} aria-hidden="true">
        <div ref={tickerRef} className={`${styles.tickerTrack} text-mono`}>
          STILL LIGHT &nbsp;·&nbsp; SILENT OBSERVATIONS &nbsp;·&nbsp; DARKROOM ARCHIVE &nbsp;·&nbsp; CONTINUUM &nbsp;·&nbsp; STILL LIGHT
        </div>
      </div>

      {/* Grid 1: Dense 10-card 2-column Z-axis 3D darkroom corridor */}
      <div className={styles.gridWrap}>
        {bridgePlates.map((plate, idx) => (
          <figure
            key={plate.slotKey}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className={`${styles.card} ${idx % 2 === 1 ? styles.cardStaggerRight : ''}`}
          >
            <button
              type="button"
              className={styles.trigger}
              data-cursor="INSPECT"
              onClick={(e) => onInspectPhoto?.(plate.photoIndex, e.currentTarget)}
              aria-label={`Inspect ${plate.title || 'Photograph'} in Lighttable`}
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

      {/* Grid 2: Compact 7-column matrix rising symmetrically from center into Experiment 6 */}
      <div ref={matrixRef} className={styles.matrixGrid} aria-hidden="true">
        {columns.map((colItems, colIdx) => (
          <div key={`col-${colIdx}`} className={styles.matrixCol}>
            {colItems.map((item) => (
              <div key={item.slotKey} className={styles.matrixTile}>
                <ArchiveMedia
                  src={item.hero_image}
                  alt={item.title || 'Archive study'}
                  className={`${styles.media} cinematic-image`}
                  sizes="14vw"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
