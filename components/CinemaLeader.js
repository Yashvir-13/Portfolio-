'use client';

import { useEffect, useState } from 'react';
import styles from './CinemaLeader.module.css';

const FRAMES = ['00:00', '00:48', '01:24', '01:58', '02:17'];

/**
 * CinemaLeader — Non-LCP-blocking 35mm leader intro on initial page load / refresh.
 * Auto-opens after ~950ms and can be dismissed immediately via click, wheel, or Escape.
 */
export default function CinemaLeader() {
  const [reduced, setReduced] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduced(true);
      setUnmounted(true);
      return undefined;
    }

    const stepMs = 150;
    const interval = window.setInterval(() => {
      setFrameIdx((prev) => (prev < FRAMES.length - 1 ? prev + 1 : prev));
    }, stepMs);

    const dismissTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 760);

    const unmountTimer = window.setTimeout(() => {
      setUnmounted(true);
    }, 1220);

    const dismissNow = () => setDismissed(true);
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        dismissNow();
      }
    };

    window.addEventListener('wheel', dismissNow, { passive: true, once: true });
    window.addEventListener('touchstart', dismissNow, { passive: true, once: true });
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(dismissTimer);
      window.clearTimeout(unmountTimer);
      window.removeEventListener('wheel', dismissNow);
      window.removeEventListener('touchstart', dismissNow);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (reduced || unmounted) return null;

  return (
    <div
      data-testid="cinema-leader"
      data-dismissed={dismissed ? 'true' : 'false'}
      className={`${styles.leader} ${dismissed ? styles.dismissed : ''}`}
      onClick={() => setDismissed(true)}
      aria-hidden="true"
    >
      <div className={styles.topRow}>
        <span>REEL / 35MM</span>
        <span>YASHVIR SINGH</span>
      </div>

      <div className={styles.centerFrame}>
        <span className={styles.diamondMark} aria-hidden="true" />
        <span className={styles.mark}>ARCHIVE</span>
        <div className={styles.crosshair}>
          <span className={styles.progress} />
        </div>
        <span className={styles.timecode}>{FRAMES[frameIdx]}</span>
      </div>

      <div className={styles.bottomRow}>
        <span>CLICK OR SCROLL</span>
        <span>02:17 AM</span>
      </div>
    </div>
  );
}
