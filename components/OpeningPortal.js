'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import DecodeText from './DecodeText';
import KineticLine from './KineticLine';
import ScrubType from './ScrubType';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './OpeningPortal.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * OpeningPortal — Beat 1: Scroll-driven fly-through portal.
 * Scrolling down zooms monumental `YASHVIR` past the camera as the opening sky photograph
 * materializes out of #000000 shadow, then writes the opening statement with filament glow.
 */
export default function OpeningPortal({ leadPhoto, onInspectPhoto }) {
  const pinWrapRef = useRef(null);
  const heroWrapRef = useRef(null);
  const cueRef = useRef(null);
  const skyStageRef = useRef(null);
  const triggerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [skyRevealed, setSkyRevealed] = useState(false);

  useEffect(() => {
    const pinWrap = pinWrapRef.current;
    const heroWrap = heroWrapRef.current;
    const skyStage = skyStageRef.current;
    if (!pinWrap || !heroWrap || !skyStage || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(skyStage, {
        scale: 0.44,
        opacity: 0.06,
        filter: 'blur(6px) brightness(0%) contrast(380%)',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top',
          end: '+=1300',
          pin: true,
          scrub: 0.5,
          refreshPriority: 10,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const revealed = self.progress >= 0.35;
            setSkyRevealed((prev) => (prev === revealed ? prev : revealed));
          },
        },
      });

      tl.to(
        heroWrap,
        {
          scale: 4.5,
          opacity: 0,
          filter: 'blur(10px)',
          ease: 'power2.in',
          duration: 0.72,
        },
        0
      );

      if (cueRef.current) {
        tl.to(
          cueRef.current,
          {
            opacity: 0,
            y: 22,
            duration: 0.3,
            ease: 'power1.out',
          },
          0
        );
      }

      tl.to(
        skyStage,
        {
          scale: 1,
          opacity: 1,
          filter: 'blur(0px) brightness(100%) contrast(100%)',
          ease: 'power2.out',
          duration: 0.95,
        },
        0.08
      );
    }, pinWrapRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const skyInteractive = prefersReducedMotion || skyRevealed;
  const metaParts = ['02:17 AM', leadPhoto?.location, leadPhoto?.year].filter(Boolean);

  return (
    <section data-shot="1" data-testid="opening-threshold" className={styles.section}>
      <div ref={pinWrapRef} className={styles.pinStage}>
        <span className={styles.shotNumeral} aria-hidden="true">
          01
        </span>

        {/* Layer A: Monumental YASHVIR that flies past the lens */}
        <div ref={heroWrapRef} className={styles.heroLayer}>
          <KineticLine
            as="h1"
            text="YASHVIR"
            splitBy="chars"
            immediate
            velocityTrack
            className={`${styles.heroTitle} text-hero`}
          />
        </div>

        <span ref={cueRef} className={`${styles.scrollCue} text-meta`}>
          <DecodeText text="02:17 AM / SCROLL TO ENTER" />
        </span>

        {/* Layer B: Opening sky emerging from pitch black inside YASHVIR's wake */}
        <div
          ref={skyStageRef}
          className={styles.skyLayer}
          inert={!skyInteractive}
          style={{ pointerEvents: skyInteractive ? 'auto' : 'none' }}
        >
          <button
            ref={triggerRef}
            type="button"
            data-testid="opening-photo-trigger"
            data-cursor="INSPECT"
            tabIndex={skyInteractive ? 0 : -1}
            className={styles.photoButton}
            onClick={() => onInspectPhoto?.(0, triggerRef.current)}
            aria-label={`Inspect ${leadPhoto?.title || 'Opening photograph'} in Lighttable`}
          >
            <div className={styles.photoMaskWrap}>
              <div data-testid="lcp-hero-media" className={styles.mediaInner}>
                <ArchiveMedia
                  src={leadPhoto?.hero_image || '/images/sky.jpg'}
                  alt={leadPhoto?.title || 'Archive photograph'}
                  className={`${styles.leadImage} cinematic-image`}
                  sizes="(max-width: 768px) 92vw, 76vw"
                  isLcp
                />
              </div>
            </div>
          </button>

          <div className={styles.skyMeta}>
            <span className="text-meta">{metaParts.join(' / ')}</span>
            {leadPhoto?.title ? <p className={styles.skyCaption}>{leadPhoto.title}</p> : null}
          </div>
        </div>
      </div>

      <div className={styles.statementWrap}>
        <ScrubType
          text={'If any of this makes sense,\nlet me know.'}
          className={styles.statement}
          splitBy="chars"
        />
      </div>
    </section>
  );
}
