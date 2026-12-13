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

export default function PhotographyGallery({ photos }) {
  const galleryRef = useRef(null);
  const triggerRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !galleryRef.current) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const items = galleryRef.current.querySelectorAll(`.${styles.photoItem}`);
        items.forEach((item, idx) => {
          gsap.fromTo(
            item,
            { y: idx % 2 === 0 ? 32 : -24 },
            {
              y: idx % 2 === 0 ? -36 : 28,
              ease: 'none',
              scrollTrigger: {
                trigger: item,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        });
      });
    }, galleryRef);

    return () => ctx.revert();
  }, []);

  const handleClose = () => {
    const returnIdx = activeIndex;
    setActiveIndex(null);
    if (returnIdx !== null && triggerRefs.current[returnIdx]) {
      window.requestAnimationFrame(() => triggerRefs.current[returnIdx]?.focus());
    }
  };

  return (
    <>
      <div
        ref={galleryRef}
        className={styles.gallery}
        data-hydrated={hydrated ? 'true' : 'false'}
      >
        {photos.map((photo, index) => {
          const isMassive = index % 4 === 0;
          const isRight = index % 2 !== 0;

          return (
            <figure
              key={photo.id}
              className={`${styles.photoItem} ${isMassive ? styles.massive : styles.standard} ${
                isRight ? styles.right : ''
              }`}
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
                <TactileFrame intensity={3.2} shift={12}>
                  <ZoomAperture mode={index % 2 === 0 ? 'dolly-in' : 'pullback'}>
                    {photo.hero_image ? (
                      <img
                        src={optimizeMediaUrl(photo.hero_image, 1200)}
                        className={`${styles.imagePlaceholder} cinematic-image`}
                        alt={photo.title || 'Photography'}
                        loading="lazy"
                      />
                    ) : (
                      <div className={`${styles.imagePlaceholder} cinematic-image`} />
                    )}
                  </ZoomAperture>
                </TactileFrame>
              </button>

              <figcaption className={styles.caption}>
                <span className="text-meta">
                  {photo.location} / {photo.year}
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
