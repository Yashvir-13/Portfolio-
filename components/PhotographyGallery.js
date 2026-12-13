'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LighttableModal from './LighttableModal';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import styles from '@/app/photography/photography.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const subscribeNoop = () => () => {};

/**
 * PhotographyGallery — Authentic Codrops Staggered3DGridAnimations layout:
 * 1) Centered 2-column vertical 3D card stack (rotateX depth pitch + inner scaleY(1.8 -> 1)
 *    distortion + edge defocus) crossed mid-viewport by a scroll-scrubbed horizontal marquee.
 * 2) Full-width 5-column darkroom Contact Grid with radial center-spotlight vignette,
 *    both opening the portaled LighttableModal.
 */
export default function PhotographyGallery({ photos = [] }) {
  const containerRef = useRef(null);
  const triggerRefs = useRef([]);
  const marqueeTrackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const [viewMode, setViewMode] = useState('stream');
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const marqueeText = photos
    .map((p, idx) => `${String(idx + 1).padStart(2, '0')} · ${p.title} · ${p.location}`)
    .join('   /   ');

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (viewMode === 'stream') {
        const frames = containerRef.current.querySelectorAll('[data-stagger-frame]');
        frames.forEach((frame) => {
          const inner = frame.querySelector('[data-stagger-inner]');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'top 100%',
              end: 'bottom 0%',
              scrub: 0.65,
            },
          });

          // Bottom enter: tilted back into depth + edge defocus -> sharp flat center -> top exit pitch
          tl.fromTo(
            frame,
            { rotateX: 52, z: -120, scale: 0.84, opacity: 0.18, filter: 'blur(4px)' },
            {
              rotateX: 0,
              z: 0,
              scale: 1,
              opacity: 1,
              filter: 'blur(0px)',
              ease: 'power2.out',
              duration: 0.42,
            },
            0
          ).to(
            frame,
            {
              rotateX: -52,
              z: -120,
              scale: 0.84,
              opacity: 0.18,
              filter: 'blur(4px)',
              ease: 'power1.in',
              duration: 0.42,
            },
            0.58
          );

          if (inner) {
            tl.fromTo(
              inner,
              { scaleY: 1.75 },
              { scaleY: 1, ease: 'power2.out', duration: 0.42 },
              0
            ).to(inner, { scaleY: 1.65, ease: 'power1.in', duration: 0.42 }, 0.58);
          }
        });

        if (marqueeTrackRef.current) {
          gsap.fromTo(
            marqueeTrackRef.current,
            { xPercent: 18 },
            {
              xPercent: -48,
              ease: 'none',
              scrollTrigger: {
                trigger: containerRef.current.querySelector('[data-stream-section]'),
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: 0.45,
              },
            }
          );
        }
      }

      // Staggered entrance on full-width contact sheet tiles
      const gridTiles = containerRef.current.querySelectorAll('[data-contact-tile]');
      if (gridTiles.length) {
        gsap.fromTo(
          gridTiles,
          { opacity: 0, y: 28, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: { amount: 0.45, from: 'center', grid: 'auto' },
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: containerRef.current.querySelector('[data-contact-grid]'),
              start: 'top 85%',
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [viewMode, photos.length]);

  const handleClose = () => {
    const returnIdx = activeIndex;
    setActiveIndex(null);
    if (returnIdx !== null && triggerRefs.current[returnIdx]) {
      window.requestAnimationFrame(() => triggerRefs.current[returnIdx]?.focus());
    }
  };

  return (
    <div
      ref={containerRef}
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
          3D STREAM
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'grid'}
          data-testid="photo-mode-grid"
          className={`${styles.modeBtn} ${viewMode === 'grid' ? styles.modeActive : ''}`}
          onClick={() => setViewMode('grid')}
        >
          CONTACT GRID [{String(photos.length).padStart(2, '0')}]
        </button>
      </div>

      {viewMode === 'stream' ? (
        <section className={styles.streamSection} data-stream-section="">
          {/* Sticky full-width kinetic horizontal title marquee crossing the 3D 2-col column */}
          {marqueeText ? (
            <div className={styles.marqueeOverlay} aria-hidden="true">
              <div ref={marqueeTrackRef} className={styles.marqueeTrack}>
                <span>{marqueeText}</span>
                <span>{marqueeText}</span>
              </div>
            </div>
          ) : null}

          <div className={styles.centeredGrid}>
            {photos.map((photo, index) => (
              <figure key={photo.id} className={styles.stackCard}>
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  type="button"
                  data-testid="photo-trigger"
                  data-cursor="INSPECT"
                  className={styles.photoButton}
                  onClick={() => (photo.hero_image ? setActiveIndex(index) : null)}
                  aria-label={`Inspect ${photo.title || 'Archive photograph'} in Lighttable`}
                >
                  <div data-stagger-frame="" className={styles.staggerFrame}>
                    <div data-stagger-inner="" className={styles.staggerInner}>
                      {photo.hero_image ? (
                        <img
                          src={optimizeMediaUrl(photo.hero_image, 900)}
                          className={`${styles.stackImg} cinematic-image`}
                          alt={photo.title || 'Photography'}
                          loading={index < 2 ? 'eager' : 'lazy'}
                        />
                      ) : (
                        <div className={`${styles.stackImg} cinematic-image`} />
                      )}
                    </div>
                  </div>
                </button>
                <figcaption className={styles.stackCaption}>
                  <span className="text-meta">
                    FRAME {String(index + 1).padStart(2, '0')} · {photo.year}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className={styles.sectionDivider}>
            <span className="text-mono">CONTACT SHEET / INDEX</span>
            <span className={styles.dividerRule} aria-hidden="true" />
            <span className="text-mono">{String(photos.length).padStart(2, '0')} PLATES</span>
          </div>
        </section>
      ) : null}

      {/* Full-width Staggered Contact Grid (.grid--full pattern) with radial spotlight mask */}
      <section className={styles.contactSection} data-contact-grid="">
        <div className={styles.contactGrid}>
          {photos.map((photo, index) => (
            <figure
              key={`grid-${photo.id}`}
              data-contact-tile=""
              className={styles.gridItem}
            >
              <button
                ref={(el) => {
                  if (viewMode === 'grid') triggerRefs.current[index] = el;
                }}
                type="button"
                data-testid={viewMode === 'grid' ? 'photo-trigger' : undefined}
                data-cursor="INSPECT"
                className={styles.photoButton}
                onClick={() => (photo.hero_image ? setActiveIndex(index) : null)}
                aria-label={`Inspect ${photo.title || 'Archive photograph'} in Lighttable`}
              >
                <div className={styles.gridFrame}>
                  {photo.hero_image ? (
                    <img
                      src={optimizeMediaUrl(photo.hero_image, 700)}
                      className={`${styles.gridImg} cinematic-image`}
                      alt={photo.title || 'Photography'}
                      loading="lazy"
                    />
                  ) : (
                    <div className={`${styles.gridImg} cinematic-image`} />
                  )}
                </div>
              </button>
              <figcaption className={styles.gridCaption}>
                <span className="text-meta">
                  {String(index + 1).padStart(2, '0')} · {photo.location}
                </span>
              </figcaption>
            </figure>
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
