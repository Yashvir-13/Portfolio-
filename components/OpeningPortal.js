'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import DecodeText from './DecodeText';
import KineticLine from './KineticLine';
import KineticTokens from './KineticTokens';
import ScrubType from './ScrubType';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './OpeningPortal.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const STATEMENT_TEXT = 'If any of this makes sense,\nlet me know.';

/**
 * OpeningPortal — Beat 1: Pure Z-axis sticky runway.
 * Glides YASHVIR forward past the lens into the night sky, pulls the sky forward past
 * camera borders along +Z to uncover "If any of this makes sense, let me know." arriving
 * out of deep -Z, then recedes gently into dark space before Projects.
 */
export default function OpeningPortal({ leadPhoto, onInspectPhoto }) {
  const runwayRef = useRef(null);
  const heroWrapRef = useRef(null);
  const cueRef = useRef(null);
  const skyStageRef = useRef(null);
  const statementRef = useRef(null);
  const triggerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [skyRevealed, setSkyRevealed] = useState(false);

  useEffect(() => {
    const runway = runwayRef.current;
    const heroWrap = heroWrapRef.current;
    const skyStage = skyStageRef.current;
    const statementEl = statementRef.current;
    if (!runway || !heroWrap || !skyStage || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(heroWrap, { z: 0, scale: 1, opacity: 1 });
      gsap.set(skyStage, { z: -380, scale: 0.72, opacity: 0.06 });
      if (statementEl) gsap.set(statementEl, { z: -340, opacity: 0, scale: 0.92 });

      const chars = statementEl ? statementEl.querySelectorAll(`.${styles.dissolveChar}`) : [];
      if (chars.length) {
        gsap.set(chars, { opacity: 0, yPercent: 22, color: '#732626' });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const revealed = self.progress >= 0.24 && self.progress <= 0.54;
            setSkyRevealed((prev) => (prev === revealed ? prev : revealed));
          },
        },
      });

      // Phase 1 (0.00 -> 0.34): YASHVIR glides forward past lens along +Z
      tl.to(heroWrap, { z: 420, scale: 2.35, opacity: 0, ease: 'power2.in', duration: 0.34 }, 0);
      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, y: 16, duration: 0.18, ease: 'power1.out' }, 0);
      }

      // Phase 2 (0.06 -> 0.38): Night sky approaches smoothly along +Z into center focus
      tl.to(skyStage, { z: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 0.32 }, 0.06);

      // Phase 3 (0.48 -> 0.74): Night sky sweeps past camera edges (+Z) as statement rises out of depth (-Z -> 0)
      tl.to(
        skyStage,
        { z: 560, scale: 1.55, opacity: 0, ease: 'power2.in', duration: 0.26 },
        0.48
      );
      if (statementEl) {
        tl.to(
          statementEl,
          { z: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 0.24 },
          0.52
        );
      }
      if (chars.length) {
        tl.to(
          chars,
          {
            opacity: 1,
            yPercent: 0,
            color: '#e0ddd7',
            stagger: 0.01,
            ease: 'power2.out',
            duration: 0.22,
          },
          0.54
        );
      }

      // Phase 4 (0.84 -> 0.98): Statement recedes along -Z right before unsticking
      if (statementEl) {
        tl.to(
          statementEl,
          { z: -560, scale: 0.68, opacity: 0, ease: 'power2.in', duration: 0.14 },
          0.84
        );
      }
    }, runwayRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const skyInteractive = prefersReducedMotion || skyRevealed;
  const metaParts = ['02:17 AM', leadPhoto?.location, leadPhoto?.year].filter(Boolean);

  return (
    <section data-shot="1" data-testid="opening-threshold" className={styles.section}>
      <div ref={runwayRef} className={styles.runway}>
        <div className={styles.pinStage}>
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

          <div ref={statementRef} className={styles.statementLayer}>
            {prefersReducedMotion ? (
              <ScrubType text={STATEMENT_TEXT} className={styles.statement} splitBy="chars" />
            ) : (
              <p aria-label={STATEMENT_TEXT} className={styles.statement}>
                <KineticTokens text={STATEMENT_TEXT} charClassName={styles.dissolveChar} />
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
