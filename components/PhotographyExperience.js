'use client';

import { Component, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import KineticTokens from './KineticTokens';
import ScrubType from './ScrubType';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './PhotographyExperience.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const INWARD_PHRASE = 'Anyway, here we are.';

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
 * PhotographyExperience — Beat 3: Experiment 6 ribbons sweep in from screen borders,
 * roll in opposing diagonal flow, then dive along +Z straight into kinetic
 * per-character "Anyway, here we are." typography.
 */
export default function PhotographyExperience({ photos = [], onInspectPhoto }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const controlsRef = useRef(null);
  const statementRef = useRef(null);
  const scrollStateRef = useRef({ progress: 0, velocity: 0, enter: 0, zoomIn: 0 });
  const prefersReducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(true);
  const [shouldLoadCanvas, setShouldLoadCanvas] = useState(false);

  // Three.js and its texture loader are a large below-the-fold cost. Import and
  // initialize them only when this scroll chapter is approaching the viewport.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion || typeof IntersectionObserver !== 'function') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadCanvas(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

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
    const statement = statementRef.current;
    if (!section || !stage || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // Unified sticky-locked ScrollTrigger:
      // 0.00 -> 0.25: Zoom out cleanly from behind the camera (+Z -> 0) onto pure black stage
      // 0.25 -> 0.56: Opposing diagonal curved tracks glide continuously in center frame
      // 0.56 -> 0.92: Symmetrical Z-inward dive past the lens (0 -> +Z) into "Anyway, here we are."
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          scrollStateRef.current.velocity = self.getVelocity();
          scrollStateRef.current.enter = Math.min(1, self.progress / 0.22);
          scrollStateRef.current.zoomIn = Math.max(0, Math.min(1, (self.progress - 0.56) / 0.34));
        },
      });

      if (controlsRef.current) {
        gsap.fromTo(
          controlsRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: '10% top',
              end: '18% top',
              scrub: 0.4,
            },
          }
        );

        gsap.to(controlsRef.current, {
          opacity: 0,
          pointerEvents: 'none',
          ease: 'power2.in',
          scrollTrigger: {
            trigger: section,
            start: '38% top',
            end: '48% top',
            scrub: 0.4,
          },
        });
      }

      // Kinetic character reveal inside dark central Z-inward chamber
      if (statement) {
        const chars = statement.querySelectorAll(`.${styles.inwardChar}`);
        gsap.set(statement, { opacity: 1 });
        if (chars.length) {
          gsap.fromTo(
            chars,
            { opacity: 0, yPercent: 48, color: '#732626', scale: 0.88 },
            {
              opacity: 1,
              yPercent: 0,
              color: '#e0ddd7',
              scale: 1,
              stagger: 0.032,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: '40% top',
                end: '58% top',
                scrub: 0.45,
              },
            }
          );
        }
      }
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
          <div data-testid="z-inward-statement" className={styles.reducedStatement}>
            <ScrubType text={INWARD_PHRASE} as="p" className={styles.statementText} splitBy="chars" />
          </div>
        </div>
      ) : (
        <div ref={stageRef} className={styles.stickyStage}>
          <div className={styles.canvasWrap}>
            {shouldLoadCanvas ? (
              <WebglBoundary fallback={fallbackView}>
                <PhotographyRibbonsCanvas
                  photos={photos}
                  scrollRef={scrollStateRef}
                  inView={inView}
                  onSelectPhoto={(idx) => onInspectPhoto?.(idx, null)}
                />
              </WebglBoundary>
            ) : (
              <div className={styles.canvasLoading} aria-hidden="true" />
            )}
          </div>

          <div className={`${styles.vignette} ${styles.vignetteTop}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteBottom}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteLeft}`} aria-hidden="true" />
          <div className={`${styles.vignette} ${styles.vignetteRight}`} aria-hidden="true" />

          {/* Kinetic character write-in inside dark central corridor as camera dives inward */}
          <div
            ref={statementRef}
            data-testid="z-inward-statement"
            className={styles.inwardStatement}
          >
            <p aria-label={INWARD_PHRASE} className={styles.statementText}>
              <KineticTokens text={INWARD_PHRASE} charClassName={styles.inwardChar} />
            </p>
          </div>

          <div ref={controlsRef} className={styles.bottomControls}>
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
