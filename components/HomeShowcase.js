'use client';

import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import DarkroomProofCluster from './DarkroomProofCluster';
import DeskMarginalia from './DeskMarginalia';
import IlluminatedVerse from './IlluminatedVerse';
import LighttableModal from './LighttableModal';
import OpeningThreshold from './OpeningThreshold';
import ProjectSpatialIndex from './ProjectSpatialIndex';
import ReelTelemetry from './ReelTelemetry';
import ScreeningGate from './ScreeningGate';
import styles from '@/app/page.module.css';

/**
 * HomeShowcase — Darkroom Table & Spatial Index on solid #000000 black.
 * Orchestrates 5 thematic beats inside <MotionConfig reducedMotion="user">
 * with a unified LighttableModal across all 6 homepage photographs.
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
  const lastTriggerRef = useRef(null);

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
      <div className={styles.container}>
        <ReelTelemetry totalShots={5} />

        <OpeningThreshold leadPhoto={featuredPhotos[0]} onInspectPhoto={handleInspectPhoto} />

        <ProjectSpatialIndex projects={featuredProjects} />

        <ScreeningGate
          bleedPhoto={featuredPhotos[1]}
          onInspectPhoto={handleInspectPhoto}
          film={activeFilm}
        />

        <section data-shot="4" className={styles.beat4}>
          <IlluminatedVerse
            writings={featuredWritings}
            proofPhoto={featuredPhotos[2]}
            onInspectPhoto={handleInspectPhoto}
          />
          <DarkroomProofCluster photos={featuredPhotos} onInspectPhoto={handleInspectPhoto} />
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
