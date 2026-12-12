'use client';

import { useEffect, useRef } from 'react';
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
 * StaggeredBridgeGrid — Beat 3: Staggered3DGridAnimations transition bridge.
 * Emerges softly out of Beat 2's diagonal projects with 2-column 3D card depth,
 * horizontal ambient marquee, center-symmetric arched characters, and a +45deg
 * diagonal pitch handoff straight into Experiment 6 photography ribbons.
 */
export default function StaggeredBridgeGrid({ photos = [], onInspectPhoto }) {
  const rootRef = useRef(null);
  const tickerRef = useRef(null);
  const cardRefs = useRef([]);
  const mediaRefs = useRef([]);
  const archRef = useRef(null);
  const morphLaunchRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const bridgePhotos = photos.slice(0, 4);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !bridgePhotos.length || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      if (tickerRef.current) {
        gsap.fromTo(
          tickerRef.current,
          { xPercent: 18, opacity: 0.08 },
          {
            xPercent: -34,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      }

      cardRefs.current.forEach((cardEl, idx) => {
        const innerEl = mediaRefs.current[idx];
        if (!cardEl || !innerEl) return;

        const isLeft = idx % 2 === 0;
        const enterX = isLeft ? -34 : 34;
        const enterZRot = isLeft ? 5 : -5;
        const enterSkew = isLeft ? -16 : 16;

        gsap.set(cardEl, {
          z: 240,
          rotateX: 62,
          rotateZ: enterZRot,
          xPercent: enterX,
          skewX: enterSkew,
          yPercent: 68,
          opacity: 0.04,
          filter: 'blur(6px) brightness(0%) contrast(360%)',
        });
        gsap.set(innerEl, { scaleY: 1.48 });

        const cardTl = gsap.timeline({
          scrollTrigger: {
            trigger: cardEl,
            start: 'top bottom+=8%',
            end: 'bottom top-=14%',
            scrub: 1.15,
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
              filter: 'blur(0px) brightness(100%) contrast(100%)',
              ease: 'power2.out',
              duration: 0.42,
            },
            0
          )
          .to(
            innerEl,
            {
              scaleY: 1,
              ease: 'power2.out',
              duration: 0.42,
            },
            0
          )
          .to(
            cardEl,
            {
              z: 180,
              rotateX: -42,
              rotateZ: -enterZRot * 0.4,
              xPercent: -enterX * 0.35,
              skewX: -enterSkew * 0.5,
              opacity: 0.2,
              filter: 'blur(4px) brightness(32%) contrast(220%)',
              ease: 'power2.in',
              duration: 0.34,
            },
            0.66
          )
          .to(
            innerEl,
            {
              scaleY: 1.32,
              ease: 'power2.in',
              duration: 0.34,
            },
            0.66
          );
      });

      if (archRef.current) {
        const glyphs = archRef.current.querySelectorAll(`.${styles.archChar}`);
        if (glyphs.length) {
          gsap.fromTo(
            glyphs,
            { yPercent: 165, opacity: 0.1 },
            {
              yPercent: 0,
              opacity: 1,
              ease: 'power2.out',
              stagger: { each: 0.04, from: 'center' },
              scrollTrigger: {
                trigger: archRef.current,
                start: 'top 88%',
                end: 'center 42%',
                scrub: 1.1,
              },
            }
          );
        }
      }

      if (morphLaunchRef.current) {
        gsap.fromTo(
          morphLaunchRef.current,
          { rotateZ: 0, scale: 0.94, opacity: 0.72, y: 0 },
          {
            rotateZ: 45,
            scale: 1.14,
            opacity: 0.12,
            y: -40,
            ease: 'power1.inOut',
            scrollTrigger: {
              trigger: morphLaunchRef.current,
              start: 'top 80%',
              end: 'bottom 12%',
              scrub: 1.2,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [bridgePhotos.length, prefersReducedMotion]);

  if (!bridgePhotos.length) return null;

  const archTokens = segmentGraphemes(ARCH_PHRASE);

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

      <div className={styles.gridWrap}>
        {bridgePhotos.map((photo, idx) => (
          <figure
            key={photo.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className={`${styles.card} ${idx % 2 === 1 ? styles.cardStaggerRight : ''}`}
          >
            <button
              type="button"
              className={styles.trigger}
              data-cursor="INSPECT"
              onClick={(e) => onInspectPhoto?.(idx, e.currentTarget)}
              aria-label={`Inspect ${photo.title || 'Photograph'} in Lighttable`}
            >
              <div className={styles.frame3d}>
                <div
                  ref={(el) => {
                    mediaRefs.current[idx] = el;
                  }}
                  className={styles.mediaWrap}
                >
                  <ArchiveMedia
                    src={photo.hero_image}
                    alt={photo.title || 'Archive photograph'}
                    className={`${styles.media} cinematic-image`}
                    sizes="(max-width: 768px) 84vw, 32vw"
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

      {/* Launches directly into the +45deg geometry of Beat 4 (Experiment 6 ribbons) */}
      <div ref={morphLaunchRef} className={styles.morphHandoff} aria-hidden="true">
        <span className={styles.morphRail} />
        <span className={styles.morphRail} />
      </div>
    </section>
  );
}
