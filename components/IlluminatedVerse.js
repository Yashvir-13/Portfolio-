'use client';

import { useEffect, useRef, useState, ViewTransition } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import { usePrefersReducedMotion } from '@/lib/useReducedMotion';
import { getWritingActiveIndex } from '@/lib/writingChamber';
import styles from './IlluminatedVerse.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * IlluminatedVerse — Silky 60fps sticky Z-axis darkroom manuscript chamber.
 * Animates exclusively compositor-friendly transform (z, scale, yPercent) and opacity
 * inside a single ScrollTrigger timeline so scroll momentum stays effortless.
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
      gsap.set(zoomStage, { z: -200, scale: 0.94, opacity: 0.86, force3D: true });

      writings.forEach((_, idx) => {
        const slideEl = slideRefs.current[idx];
        const revealNodes = textLayerRefs.current[idx]?.querySelectorAll('[data-reveal-line]') || [];

        if (!slideEl) return;
        if (idx === 0) {
          gsap.set(slideEl, { z: 0, yPercent: 0, scale: 1, opacity: 1, force3D: true });
          if (revealNodes.length) {
            gsap.set(revealNodes, { opacity: 1, y: 0, force3D: true });
          }
        } else {
          gsap.set(slideEl, {
            z: -420,
            yPercent: 3,
            scale: 0.92,
            opacity: 0.14,
            force3D: true,
          });
          if (revealNodes.length) {
            gsap.set(revealNodes, { opacity: 0.25, y: 18, force3D: true });
          }
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = getWritingActiveIndex(self.progress, count);
            setActiveIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      tl.to(zoomStage, { z: 0, scale: 1, opacity: 1, duration: 0.05, ease: 'power2.out' }, 0);

      if (count > 1) {
        const band = 0.88 / count;
        for (let i = 0; i < count - 1; i++) {
          const transStart = (i + 0.6) * band;
          const transDur = band * 0.4;
          const outSlide = slideRefs.current[i];
          const inSlide = slideRefs.current[i + 1];
          const inLines =
            textLayerRefs.current[i + 1]?.querySelectorAll('[data-reveal-line]') || [];

          if (outSlide) {
            tl.to(
              outSlide,
              {
                z: 240,
                yPercent: -5,
                scale: 1.05,
                opacity: 0,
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
                ease: 'power2.out',
                duration: transDur * 0.9,
              },
              transStart + transDur * 0.08
            );
          }

          if (inLines.length) {
            tl.to(
              inLines,
              {
                opacity: 1,
                y: 0,
                stagger: { amount: transDur * 0.26 },
                ease: 'power2.out',
                duration: transDur * 0.48,
              },
              transStart + transDur * 0.1
            );
          }
        }
      }

      tl.to(
        zoomStage,
        { z: -380, scale: 0.78, opacity: 0, ease: 'power2.in', duration: 0.12 },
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
            const isPoem =
              piece.kind === 'POEM' &&
              Array.isArray(piece.stanzaLines) &&
              piece.stanzaLines.length > 0;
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
                      <ViewTransition
                        name={`writing-title-${piece.slug}`}
                        share="morph"
                        default="none"
                      >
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
                        <div className={styles.stanzaBlock}>
                          {piece.stanzaLines.map((line, lineIdx) => (
                            <p key={lineIdx} data-reveal-line="" className={styles.stanzaLine}>
                              {line}
                            </p>
                          ))}
                        </div>
                      ) : quoteText ? (
                        <p data-reveal-line="" className={styles.pullQuote}>
                          {quoteText}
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
