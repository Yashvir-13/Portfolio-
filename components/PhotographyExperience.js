'use client';

import { Component, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './PhotographyExperience.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const PhotographyRibbonsCanvas = dynamic(() => import('./PhotographyRibbonsCanvas'), {
  ssr: false,
  loading: () => <div className={styles.canvasLoading} aria-hidden="true" />,
});

class WebglBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function StaticPhotographyFallback({ photos, onInspectPhoto }) {
  return (
    <div className={styles.fallbackGrid}>
      {photos.map((photo, idx) => (
        <figure key={photo.id} className={styles.fallbackCard}>
          <button
            type="button"
            className={styles.fallbackTrigger}
            data-cursor="INSPECT"
            onClick={(e) => onInspectPhoto?.(idx, e.currentTarget)}
            aria-label={`Inspect ${photo.title || 'Photograph'} in Lighttable`}
          >
            <div className={styles.fallbackFrame}>
              <ArchiveMedia
                src={photo.hero_image}
                alt={photo.title || 'Archive photograph'}
                className={`${styles.fallbackMedia} cinematic-image`}
                sizes="(max-width: 768px) 88vw, 30vw"
              />
            </div>
          </button>
          <figcaption className={styles.fallbackCaption}>
            <span className="text-meta">{[photo.location, photo.year].filter(Boolean).join(' / ')}</span>
            <span className={styles.fallbackTitle}>{photo.title}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * PhotographyExperience — Beat 4: Experiment 6 dual diagonal curved shader ribbons
 * housed inside a zero-pin CSS sticky runway over #000000 black edge vignettes.
 */
export default function PhotographyExperience({ photos = [], onInspectPhoto }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const scrollStateRef = useRef({ progress: 0, velocity: 0 });
  const prefersReducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion || typeof IntersectionObserver !== 'function') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 20%',
            scrub: 1.15,
          },
        }
      );

      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          scrollStateRef.current.velocity = self.getVelocity();
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  if (!photos.length) return null;

  const fallbackView = <StaticPhotographyFallback photos={photos} onInspectPhoto={onInspectPhoto} />;

  return (
    <section
      ref={sectionRef}
      data-shot="3"
      data-testid="photography-experience"
      className={styles.section}
      aria-label="Darkroom photography ribbons"
    >
      {prefersReducedMotion ? (
        <div className={styles.reducedWrap}>
          {fallbackView}
          <div className={styles.bottomBar}>
            <Link href="/photography" className={styles.archiveLink} data-cursor="OPEN">
              ALL PHOTOGRAPHS →
            </Link>
          </div>
        </div>
      ) : (
        <div ref={stageRef} className={styles.stickyStage}>
          <div className={styles.canvasWrap}>
            <WebglBoundary fallback={fallbackView}>
              <PhotographyRibbonsCanvas
                photos={photos}
                scrollRef={scrollStateRef}
                inView={inView}
                onSelectPhoto={(idx) => onInspectPhoto?.(idx, null)}
              />
            </WebglBoundary>
          </div>

          {/* 4-edge #000000 perimeter vignettes dissolve tilted ribbons seamlessly into pure black */}
          <div className={`${styles.vignette} ${styles.vignetteTop}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteBottom}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteLeft}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteRight}`} aria-hidden="true" />

          <div className={styles.bottomControls}>
            <div data-testid="ribbon-photo-triggers" className={styles.indexStrip}>
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  data-testid="ribbon-photo-trigger"
                  className={styles.photoPill}
                  onClick={(e) => onInspectPhoto?.(idx, e.currentTarget)}
                  aria-label={`Inspect ${photo.title || `Photograph ${idx + 1}`} in Lighttable`}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </button>
              ))}
            </div>
            <Link href="/photography" className={styles.archiveLink} data-cursor="OPEN">
              ALL PHOTOGRAPHS →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
