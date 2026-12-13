'use client';

import { useEffect, useRef, useState, ViewTransition } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import KineticTokens from './KineticTokens';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import { getWritingActiveIndex } from '@/lib/writingChamber';
import styles from './IlluminatedVerse.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * IlluminatedVerse — Sticky Z-axis darkroom manuscript chamber.
 * Preserves continuous vertical scroll momentum after ScreeningGate while gliding
 * poems (with true stanza lineation), essays, and fragments through 3D Z-depth.
 */
export default function IlluminatedVerse({ writings = [] }) {
  const runwayRef = useRef(null);
  const zoomStageRef = useRef(null);
  const slideRefs = useRef([]);
  const textLayerRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const runway = runwayRef.current;
    const zoomStage = zoomStageRef.current;
    if (!runway || !zoomStage || !writings.length || prefersReducedMotion) return undefined;

    const count = writings.length;

    const ctx = gsap.context(() => {
      // Pre-sticky approach: glide cleanly to crisp focal depth before top-top docking
      gsap.fromTo(
        zoomStage,
        { z: -240, scale: 0.92, opacity: 0.25 },
        {
          z: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          immediateRender: true,
          scrollTrigger: {
            trigger: runway,
            start: 'top 92%',
            end: 'top 12%',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        }
      );

      writings.forEach((_, idx) => {
        const slideEl = slideRefs.current[idx];
        const textLayer = textLayerRefs.current[idx];
        const chars = textLayer ? textLayer.querySelectorAll(`.${styles.verseChar}`) : [];

        if (!slideEl) return;
        if (idx === 0) {
          gsap.set(slideEl, { z: 0, yPercent: 0, scale: 1, opacity: 1, filter: 'blur(0px)' });
          if (chars.length) {
            gsap.set(chars, { opacity: 1, yPercent: 0, color: '#e0ddd7' });
          }
        } else {
          gsap.set(slideEl, {
            z: -480,
            yPercent: 4,
            scale: 0.92,
            opacity: 0.16,
            filter: 'blur(4px)',
          });
          if (chars.length) {
            gsap.set(chars, { opacity: 0.48, yPercent: 18, color: '#8f4343' });
          }
        }
      });

      // Unified 0..1 sticky timeline: [0..0.88] manuscripts, [0.88..1.00] Z-recession
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = getWritingActiveIndex(self.progress, count);
            setActiveIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      if (count > 1) {
        const band = 0.88 / count;
        for (let i = 0; i < count - 1; i++) {
          const transStart = (i + 0.6) * band;
          const transDur = band * 0.4;
          const outSlide = slideRefs.current[i];
          const inSlide = slideRefs.current[i + 1];
          const inChars = textLayerRefs.current[i + 1]?.querySelectorAll(`.${styles.verseChar}`) || [];

          if (outSlide) {
            tl.to(
              outSlide,
              {
                z: 280,
                yPercent: -6,
                scale: 1.06,
                opacity: 0,
                filter: 'blur(3px)',
                ease: 'power2.in',
                duration: transDur * 0.85,
              },
              transStart
            );
          }

          if (inSlide) {
            tl.to(
              inSlide,
              {
                z: 0,
                yPercent: 0,
                scale: 1,
                opacity: 1,
                filter: 'blur(0px)',
                ease: 'power2.out',
                duration: transDur * 0.9,
              },
              transStart + transDur * 0.08
            );
          }

          if (inChars.length) {
            tl.to(
              inChars,
              {
                opacity: 1,
                yPercent: 0,
                color: '#e0ddd7',
                stagger: { amount: transDur * 0.35 },
                ease: 'power2.out',
                duration: transDur * 0.45,
              },
              transStart + transDur * 0.08
            );
          }
        }
      }

      // Hold zoomStage crisp across [0..0.88], then recede cleanly into #000000 before DeskMarginalia
      tl.fromTo(
        zoomStage,
        { z: 0, scale: 1, opacity: 1 },
        { z: -420, scale: 0.74, opacity: 0, ease: 'power2.in', duration: 0.12, immediateRender: false },
        0.88
      );
    }, runwayRef);

    return () => ctx.revert();
  }, [writings, prefersReducedMotion]);

  if (!writings.length) return null;

  const safeIdx = Math.min(activeIdx, writings.length - 1);
  const runwayStyle = { '--writing-count': Math.max(1, writings.length) };
  const totalLabel = String(writings.length).padStart(2, '0');

  return (
    <section
      ref={runwayRef}
      data-testid="illuminated-verse"
      data-active-index={safeIdx}
      className={styles.stage}
      style={runwayStyle}
      aria-label="Selected Writing"
    >
      <div className={styles.stickyStage}>
        <div ref={zoomStageRef} className={styles.zoomStage}>
          {writings.map((piece, idx) => {
            const isFocal = prefersReducedMotion || idx === safeIdx;
            const indexLabel = String(idx + 1).padStart(2, '0');
            const isPoem = piece.kind === 'POEM' && Array.isArray(piece.stanzaLines) && piece.stanzaLines.length > 0;
            const quoteText = piece.pullQuote || piece.preview;
            const laneClass = idx % 2 === 1 ? styles.laneRight : styles.laneLeft;

            const titleHeading = (
              <h2 className={isPoem ? styles.poemTitle : styles.essayTitle}>{piece.title}</h2>
            );

            return (
              <article
                key={piece.slug || indexLabel}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                data-testid="writing-chamber-slide"
                data-active={isFocal ? 'true' : 'false'}
                inert={!isFocal}
                style={{
                  zIndex: isFocal ? 4 : 2,
                  pointerEvents: isFocal ? 'auto' : 'none',
                }}
                className={styles.slide}
              >
                <div className={`${styles.manuscriptFrame} ${laneClass}`}>
                  {piece.backdropImage ? (
                    <div className={styles.backdropWrap} aria-hidden="true">
                      <ArchiveMedia
                        src={piece.backdropImage}
                        alt=""
                        className={styles.backdropMedia}
                        sizes="(max-width: 768px) 90vw, 56vw"
                      />
                    </div>
                  ) : (
                    <span aria-hidden="true" className={styles.ghostNumeral}>
                      {indexLabel}
                    </span>
                  )}

                  <Link
                    href={`/writing/${piece.slug}`}
                    tabIndex={isFocal ? 0 : -1}
                    data-cursor="READ"
                    className={styles.manuscriptLink}
                  >
                    <div className={styles.metaRow}>
                      <span className={styles.accentDot} aria-hidden="true" />
                      <span className="text-meta">
                        {indexLabel} / {totalLabel} · {piece.kind} · {piece.year}
                      </span>
                      <span className={styles.hairline} aria-hidden="true" />
                    </div>

                    {isFocal && !prefersReducedMotion ? (
                      <ViewTransition name={`writing-title-${piece.slug}`} share="morph" default="none">
                        {titleHeading}
                      </ViewTransition>
                    ) : (
                      titleHeading
                    )}

                    <div
                      ref={(el) => {
                        textLayerRefs.current[idx] = el;
                      }}
                      className={styles.bodyLayer}
                    >
                      {isPoem ? (
                        <>
                          {!prefersReducedMotion ? (
                            <span className={styles.srOnly}>{piece.stanzaLines.join(' ')}</span>
                          ) : null}
                          <div className={styles.stanzaBlock}>
                            {piece.stanzaLines.map((line, lineIdx) => (
                              <p key={lineIdx} className={styles.stanzaLine}>
                                {prefersReducedMotion ? (
                                  line
                                ) : (
                                  <KineticTokens text={line} charClassName={styles.verseChar} />
                                )}
                              </p>
                            ))}
                          </div>
                        </>
                      ) : quoteText ? (
                        <p className={styles.pullQuote}>
                          {prefersReducedMotion ? (
                            quoteText
                          ) : (
                            <>
                              <span className={styles.srOnly}>{quoteText}</span>
                              <KineticTokens text={quoteText} charClassName={styles.verseChar} />
                            </>
                          )}
                        </p>
                      ) : null}
                    </div>

                    <span className={styles.readLink}>READ MANUSCRIPT →</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {writings.length > 1 ? (
          <div className={styles.depthRail} aria-hidden="true">
            {writings.map((piece, idx) => (
              <span
                key={piece.slug || idx}
                className={`${styles.railTick} ${idx === safeIdx ? styles.railTickActive : ''}`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
