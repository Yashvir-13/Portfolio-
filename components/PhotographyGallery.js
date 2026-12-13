'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import LighttableModal from './LighttableModal';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import styles from '@/app/photography/photography.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const subscribeNoop = () => () => {};

/**
 * PhotographyGallery — Codrops Staggered3DGridAnimations-inspired showcase.
 * Offers both a staggered 3D scroll stream (rotateX depth pitch + inner scaleY stretch)
 * and a full-width darkroom contact-sheet spotlight grid, both opening LighttableModal.
 */
export default function PhotographyGallery({ photos = [] }) {
  const galleryRef = useRef(null);
  const triggerRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [viewMode, setViewMode] = useState('stream');
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !galleryRef.current || viewMode !== 'stream') return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const frames = galleryRef.current.querySelectorAll('[data-stagger-frame]');
        frames.forEach((frame, idx) => {
          const inner = frame.querySelector('[data-stagger-inner]');
          const dir = idx % 2 === 0 ? 1 : -1;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'top 95%',
              end: 'bottom 5%',
              scrub: 0.75,
            },
          });

          tl.fromTo(
            frame,
            { rotateX: -24, z: 90, xPercent: -dir * 4, opacity: 0.25 },
            { rotateX: 0, z: 0, xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.45 },
            0
          ).to(
            frame,
            { rotateX: 14, z: -50, xPercent: dir * 3, opacity: 0.48, ease: 'power1.in', duration: 0.45 },
            0.55
          );

          if (inner) {
            tl.fromTo(
              inner,
              { scaleY: 1.38 },
              { scaleY: 1, ease: 'power2.out', duration: 0.45 },
              0
            ).to(inner, { scaleY: 1.12, ease: 'power1.in', duration: 0.45 }, 0.55);
          }
        });
      });
    }, galleryRef);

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
    <>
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

      <div
        ref={galleryRef}
        className={viewMode === 'grid' ? styles.contactGrid : styles.gallery}
        data-hydrated={hydrated ? 'true' : 'false'}
        data-view-mode={viewMode}
      >
        {photos.map((photo, index) => {
          const isMassive = index % 4 === 0;
          const isRight = index % 2 !== 0;
          const frameLabel = `FRAME ${String(index + 1).padStart(2, '0')}`;

          return (
            <figure
              key={photo.id}
              className={
                viewMode === 'grid'
                  ? styles.gridItem
                  : `${styles.photoItem} ${isMassive ? styles.massive : styles.standard} ${
                      isRight ? styles.right : ''
                    }`
              }
            >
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
                  <TactileFrame intensity={3.2} shift={12}>
                    <ZoomAperture mode={index % 2 === 0 ? 'dolly-in' : 'pullback'}>
                      <div data-stagger-inner="" className={styles.staggerInner}>
                        {photo.hero_image ? (
                          <img
                            src={optimizeMediaUrl(photo.hero_image, viewMode === 'grid' ? 800 : 1200)}
                            className={`${styles.imagePlaceholder} cinematic-image`}
                            alt={photo.title || 'Photography'}
                            loading="lazy"
                          />
                        ) : (
                          <div className={`${styles.imagePlaceholder} cinematic-image`} />
                        )}
                      </div>
                    </ZoomAperture>
                  </TactileFrame>
                </div>
              </button>

              <figcaption className={styles.caption}>
                <span className="text-meta">
                  {frameLabel} / {photo.location} / {photo.year}
                </span>
                <p className={styles.captionText}>{photo.excerpt}</p>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <LighttableModal
        photos={photos}
        activeIndex={activeIndex}
        onClose={handleClose}
        onNavigate={setActiveIndex}
      />
    </>
  );
}
