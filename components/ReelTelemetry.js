'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './ReelTelemetry.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ReelTelemetry — Whisper-quiet fixed tape/shot counter and hairline progress bar on Home.
 */
export default function ReelTelemetry({ totalShots = 5 }) {
  const [activeShot, setActiveShot] = useState(1);
  const fillRef = useRef(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('[data-shot]'));
    if (!sections.length) return undefined;

    const triggers = sections.map((sec) => {
      const idx = Math.max(1, Math.min(totalShots, Number(sec.getAttribute('data-shot')) || 1));
      return ScrollTrigger.create({
        trigger: sec,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => setActiveShot(idx),
        onEnterBack: () => setActiveShot(idx),
      });
    });

    const progressTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        }
        if (self.progress >= 0.96) {
          setActiveShot(totalShots);
        } else if (self.progress <= 0.02) {
          setActiveShot(1);
        }
      },
    });

    return () => {
      triggers.forEach((t) => t.kill());
      progressTrigger.kill();
    };
  }, [totalShots]);

  return (
    <div data-testid="reel-telemetry" className={styles.telemetry} aria-hidden="true">
      <span className={styles.label}>
        REEL {activeShot.toString().padStart(2, '0')} / {totalShots.toString().padStart(2, '0')}
      </span>
      <div className={styles.track}>
        <div ref={fillRef} className={styles.fill} />
      </div>
    </div>
  );
}
