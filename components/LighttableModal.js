'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import styles from './LighttableModal.module.css';

function subscribeNoop() {
  return () => {};
}

/**
 * LighttableModal — Darkroom print inspection overlay with keyboard navigation,
 * portaled into document.body so fixed Navigation never overlaps modal controls.
 */
export default function LighttableModal({ photos, activeIndex, onClose, onNavigate }) {
  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const closeRef = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, photos.length, onClose, onNavigate]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          data-testid="lighttable-modal"
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={current.title || 'Darkroom Lighttable'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className={styles.topBar}>
            <span className="text-mono">
              LIGHTTABLE / {(activeIndex + 1).toString().padStart(2, '0')} OF{' '}
              {photos.length.toString().padStart(2, '0')}
            </span>
            <button
              ref={closeRef}
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close Lighttable"
            >
              [ESC / CLOSE]
            </button>
          </div>

          <div className={styles.stage}>
            <motion.img
              key={current.id}
              src={current.hero_image}
              alt={current.title || 'Archive photograph'}
              className={styles.image}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          <div className={styles.bottomBar}>
            <div className={styles.captionWrap}>
              <span className="text-meta">
                {current.location} / {current.year}
              </span>
              <p className={styles.captionTitle}>{current.excerpt || current.title}</p>
            </div>

            {photos.length > 1 && (
              <div className={styles.navControls}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() => onNavigate((activeIndex - 1 + photos.length) % photos.length)}
                >
                  ← PREV
                </button>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() => onNavigate((activeIndex + 1) % photos.length)}
                >
                  NEXT →
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
