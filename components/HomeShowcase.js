'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import DeskMarginalia from './DeskMarginalia';
import DiagonalProjectsShowcase from './DiagonalProjectsShowcase';
import IlluminatedVerse from './IlluminatedVerse';
import LighttableModal from './LighttableModal';
import OpeningPortal from './OpeningPortal';
import PhotographyExperience from './PhotographyExperience';
import ReelTelemetry from './ReelTelemetry';
import ScreeningGate from './ScreeningGate';
import StaggeredBridgeGrid from './StaggeredBridgeGrid';
import styles from '@/app/page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * HomeShowcase — 100% Scroll-Only Z-Portal & Kinetic Scrollytelling on solid #000000 black.
 * Orchestrates 5 reversible scroll beats with zero required clicks.
 */
export default function HomeShowcase({
  featuredProjects = [],
  activeFilm,
  featuredWritings = [],
  featuredPhotos = [],
  activeNotes = [],
  activeNotYet = [],
}) {
  const [lighttableIndex, setLighttableIndex] = useState(null);
  const containerRef = useRef(null);
  const lastTriggerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const markReady = () => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      containerRef.current?.setAttribute('data-scroll-ready', 'true');
    };
    ScrollTrigger.refresh();
    const fallbackId = window.setTimeout(markReady, 450);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        window.clearTimeout(fallbackId);
        markReady();
      });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(fallbackId);
    };
  }, []);

  const handleInspectPhoto = useCallback((idx, triggerEl = null) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setLighttableIndex(idx);
  }, []);

  const handleCloseLighttable = useCallback(() => {
    setLighttableIndex(null);
    const returnEl = lastTriggerRef.current;
    if (returnEl && typeof returnEl.focus === 'function') {
      window.requestAnimationFrame(() => returnEl.focus());
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={containerRef} className={styles.container}>
        <ReelTelemetry totalShots={5} />

        <OpeningPortal leadPhoto={featuredPhotos[0]} onInspectPhoto={handleInspectPhoto} />

        <DiagonalProjectsShowcase projects={featuredProjects} />

        <div data-shot="3" className={styles.beat3Photography}>
          <StaggeredBridgeGrid photos={featuredPhotos} onInspectPhoto={handleInspectPhoto} />
          <PhotographyExperience photos={featuredPhotos} onInspectPhoto={handleInspectPhoto} />
        </div>

        <section data-shot="4" className={styles.beat4}>
          <ScreeningGate
            bleedPhoto={featuredPhotos[1]}
            onInspectPhoto={handleInspectPhoto}
            film={activeFilm}
          />
          <IlluminatedVerse
            writings={featuredWritings}
            proofPhoto={featuredPhotos[2]}
            onInspectPhoto={handleInspectPhoto}
          />
        </section>

        <DeskMarginalia activeNotes={activeNotes} activeNotYet={activeNotYet} />

        <LighttableModal
          photos={featuredPhotos}
          activeIndex={lighttableIndex}
          onClose={handleCloseLighttable}
          onNavigate={setLighttableIndex}
        />
      </div>
    </MotionConfig>
  );
}
