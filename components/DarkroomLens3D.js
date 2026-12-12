'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import styles from './DarkroomLens3D.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * DarkroomLens3D — Staggered 3D darkroom emergence inspired by Codrops Staggered3DGridAnimations.
 * Scrubs 3D tilt, Z-depth, skew, optical brightness/contrast, and inner vertical lens un-compression
 * cleanly in both forward and reverse scroll. Optional click opens LighttableModal.
 */
export default function DarkroomLens3D({
  photo,
  index = 0,
  lean = 'left',
  aspect = 'tall',
  sizes = '(max-width: 768px) 86vw, 38vw',
  onInspect,
  className = '',
}) {
  const rootRef = useRef(null);
  const frameRef = useRef(null);
  const mediaWrapRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    const mediaWrap = mediaWrapRef.current;
    if (!root || !frame || !mediaWrap) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const dir = lean === 'left' ? 1 : -1;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 95%',
          end: 'bottom 5%',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        frame,
        {
          rotateX: -34,
          z: 160,
          skewX: dir * 5,
          xPercent: -dir * 6,
          opacity: 0.1,
          filter: 'blur(5px) brightness(0%) contrast(380%)',
        },
        {
          rotateX: 0,
          z: 0,
          skewX: 0,
          xPercent: 0,
          opacity: 1,
          filter: 'blur(0px) brightness(100%) contrast(100%)',
          ease: 'power2.out',
          duration: 0.45,
        },
        0
      ).to(
        frame,
        {
          rotateX: 14,
          z: -60,
          skewX: -dir * 3,
          opacity: 0.52,
          filter: 'blur(3px) brightness(55%) contrast(145%)',
          ease: 'power1.in',
          duration: 0.45,
        },
        0.55
      );

      tl.fromTo(
        mediaWrap,
        { scaleY: 1.4 },
        { scaleY: 1, ease: 'power2.out', duration: 0.45 },
        0
      ).to(
        mediaWrap,
        { scaleY: 1.12, ease: 'power1.in', duration: 0.45 },
        0.55
      );
    }, rootRef);

    return () => ctx.revert();
  }, [lean]);

  if (!photo) return null;

  const metaLine = [photo.location, photo.year].filter(Boolean).join(' / ');
  const aspectClass =
    aspect === 'wide'
      ? styles.aspectWide
      : aspect === 'portrait'
        ? styles.aspectPortrait
        : styles.aspectTall;

  return (
    <figure
      ref={rootRef}
      data-testid="darkroom-lens-3d"
      className={`${styles.figure} ${className}`.trim()}
    >
      <button
        ref={triggerRef}
        type="button"
        data-testid="photo-trigger"
        data-cursor="INSPECT"
        className={styles.trigger}
        onClick={() => onInspect?.(index, triggerRef.current)}
        aria-label={`Inspect ${photo.title || 'Archive photograph'} in Lighttable`}
      >
        <div ref={frameRef} className={`${styles.frame3d} ${aspectClass}`}>
          <div ref={mediaWrapRef} className={styles.mediaWrap}>
            <ArchiveMedia
              src={photo.hero_image}
              alt={photo.title || 'Archive photograph'}
              className={`${styles.media} cinematic-image`}
              sizes={sizes}
            />
          </div>
        </div>
      </button>

      <figcaption className={styles.caption}>
        <span className="text-meta">{metaLine || 'ARCHIVE'}</span>
        {photo.title ? <span className={styles.captionTitle}>{photo.title}</span> : null}
      </figcaption>
    </figure>
  );
}
