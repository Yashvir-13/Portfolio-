'use client';

import { useRef, useSyncExternalStore } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import ArchiveMedia from './ArchiveMedia';
import { isClickWithinDragThreshold } from '@/lib/spatialHelpers';
import styles from './ScatteredPhoto.module.css';

function subscribeMedia(callback) {
  const fineMql = window.matchMedia('(pointer: fine)');
  const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
  fineMql.addEventListener('change', callback);
  reducedMql.addEventListener('change', callback);
  return () => {
    fineMql.removeEventListener('change', callback);
    reducedMql.removeEventListener('change', callback);
  };
}

function getCanDragSnapshot() {
  return (
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * ScatteredPhoto — Reusable darkroom photograph primitive.
 * - `variant="bleed"`: Feathered edge-blended memory with scroll parallax.
 * - `variant="proof"`: Tactile draggable print (desktop fine pointer) with <6px
 *   drag-vs-click disambiguation and keyboard-accessible Lighttable inspection.
 */
export default function ScatteredPhoto({
  photo,
  index = 0,
  variant = 'proof',
  constraintsRef = null,
  className = '',
  sizes = '(max-width: 768px) 84vw, 34vw',
  initialTilt = 0,
  parallaxRange = 36,
  onInspect,
}) {
  const figureRef = useRef(null);
  const triggerRef = useRef(null);
  const pointerDownPos = useRef(null);
  const pointerCanDrag = useSyncExternalStore(subscribeMedia, getCanDragSnapshot, () => false);
  const canDrag = variant === 'proof' && Boolean(constraintsRef) && pointerCanDrag;

  const { scrollYProgress } = useScroll({
    target: figureRef,
    offset: ['start end', 'end start'],
  });
  const bleedY = useTransform(scrollYProgress, [0, 1], [parallaxRange, -parallaxRange]);

  if (!photo) return null;

  const metaLine = [photo.location, photo.year].filter(Boolean).join(' / ');

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e) => {
    // Keyboard activation (detail === 0) or short clicks (<6px travel) open Lighttable.
    if (e.detail !== 0 && pointerDownPos.current) {
      const dx = e.clientX - pointerDownPos.current.x;
      const dy = e.clientY - pointerDownPos.current.y;
      pointerDownPos.current = null;
      if (!isClickWithinDragThreshold(dx, dy, 6)) {
        e.preventDefault();
        return;
      }
    }
    pointerDownPos.current = null;
    onInspect?.(index, triggerRef.current);
  };

  if (variant === 'bleed') {
    return (
      <motion.figure
        ref={figureRef}
        data-testid="scattered-photo-bleed"
        className={`${styles.bleedFigure} ${className}`.trim()}
        style={{ y: bleedY }}
      >
        <button
          ref={triggerRef}
          type="button"
          data-testid="photo-trigger"
          data-cursor="INSPECT"
          className={styles.bleedTrigger}
          onClick={handleClick}
          aria-label={`Inspect ${photo.title || 'Archive photograph'} in Lighttable`}
        >
          <div className={styles.bleedMask}>
            <div className={styles.bleedFrame}>
              <ArchiveMedia
                src={photo.hero_image}
                alt={photo.title || 'Archive photograph'}
                className={`${styles.image} cinematic-image`}
                sizes={sizes}
              />
            </div>
          </div>
        </button>
        {metaLine ? <figcaption className={`${styles.caption} text-meta`}>{metaLine}</figcaption> : null}
      </motion.figure>
    );
  }

  return (
    <motion.figure
      ref={figureRef}
      layout
      data-testid="scattered-photo-proof"
      data-draggable={canDrag ? 'true' : 'false'}
      className={`${styles.proofFigure} ${className}`.trim()}
      style={{ rotate: initialTilt }}
      drag={canDrag}
      dragConstraints={constraintsRef || undefined}
      dragElastic={0.14}
      dragMomentum={true}
      whileDrag={{ scale: 1.03, zIndex: 25, rotate: 0 }}
      whileHover={canDrag ? { y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      onPointerDown={handlePointerDown}
    >
      <button
        ref={triggerRef}
        type="button"
        data-testid="photo-trigger"
        data-cursor={canDrag ? 'DRAG / VIEW' : 'INSPECT'}
        className={styles.proofTrigger}
        onClick={handleClick}
        aria-label={`Inspect ${photo.title || 'Archive photograph'} in Lighttable`}
      >
        <div className={styles.proofFrame}>
          <ArchiveMedia
            src={photo.hero_image}
            alt={photo.title || 'Archive photograph'}
            className={`${styles.image} cinematic-image`}
            sizes={sizes}
          />
        </div>
      </button>
      <figcaption className={styles.proofFooter}>
        {metaLine ? <span className="text-meta">{metaLine}</span> : <span className="text-meta">ARCHIVE</span>}
        <span className={styles.proofHint}>{photo.title}</span>
      </figcaption>
    </motion.figure>
  );
}
