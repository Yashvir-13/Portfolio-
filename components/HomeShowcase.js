'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import DecodeText from './DecodeText';
import KineticLine from './KineticLine';
import ReelTelemetry from './ReelTelemetry';
import ScrubType from './ScrubType';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import styles from '@/app/page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * HomeShowcase — Restored solid #000000 vertical 10-shot editorial flow
 * with kinetic typography, reversible ScrubType, calibrated ZoomAperture zooms,
 * direct CDN ArchiveMedia, and 4 curated vertical work showcases.
 */
export default function HomeShowcase({
  photo0Image,
  photo0Title,
  featuredProjects = [],
  activeFilm,
  filmImage,
  activePoem,
  photo1Image,
  photo1Title,
  photo1Location,
  photo2Image,
  photo2Title,
  photo2Location,
  activeNotes = [],
  activeNotYet = [],
}) {
  const rootRef = useRef(null);
  const heroScrollRef = useRef(null);
  const heroPointerRef = useRef(null);
  const scrollCueRef = useRef(null);
  const shot02MediaRef = useRef(null);
  const shot02MetaRef = useRef(null);
  const shot03StanzaRef = useRef(null);
  const matteTopRef = useRef(null);
  const matteBottomRef = useRef(null);
  const photoLeftRef = useRef(null);
  const photoRightRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let removePointer = null;
    if (!prefersReducedMotion && finePointer && heroPointerRef.current) {
      const xTo = gsap.quickTo(heroPointerRef.current, 'x', { duration: 0.85, ease: 'power3.out' });
      const yTo = gsap.quickTo(heroPointerRef.current, 'y', { duration: 0.85, ease: 'power3.out' });
      const onMove = (e) => {
        const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        xTo(nx * 18);
        yTo(ny * 12);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      removePointer = () => window.removeEventListener('pointermove', onMove);
    }

    if (prefersReducedMotion) {
      return () => {
        if (removePointer) removePointer();
      };
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // SHOT 01: Monumental YASHVIR zooms outward & widens as you leave the opening room
      if (heroScrollRef.current) {
        gsap.to(heroScrollRef.current, {
          yPercent: -18,
          scale: 1.22,
          opacity: 0.14,
          ease: 'none',
          scrollTrigger: {
            trigger: `.${styles.shot01}`,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }

      if (scrollCueRef.current) {
        gsap.to(scrollCueRef.current, {
          opacity: 0,
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: `.${styles.shot01}`,
            start: 'top top',
            end: '25% top',
            scrub: true,
          },
        });
      }

      // Background numerals slow parallax drift
      rootRef.current?.querySelectorAll(`.${styles.shotNumeral}`).forEach((num) => {
        gsap.fromTo(
          num,
          { y: -35 },
          {
            y: 55,
            ease: 'none',
            scrollTrigger: {
              trigger: num.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      });

      // SHOT 02: Darkroom tonal exposure scrub on lead photograph
      if (shot02MediaRef.current) {
        gsap.fromTo(
          shot02MediaRef.current,
          { filter: 'grayscale(100%) contrast(1.24) brightness(0.56)' },
          {
            filter: 'grayscale(34%) contrast(1.06) brightness(0.96)',
            ease: 'none',
            scrollTrigger: {
              trigger: `.${styles.shot02}`,
              start: 'top 88%',
              end: 'center center',
              scrub: 0.85,
            },
          }
        );
      }

      if (shot02MetaRef.current) {
        gsap.fromTo(
          shot02MetaRef.current,
          { opacity: 0.12, y: 24 },
          {
            opacity: 0.82,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: `.${styles.shot02}`,
              start: 'top 78%',
              end: 'center center',
              scrub: 0.7,
            },
          }
        );
      }

      // Desktop vertical parallax & opposing title drift across Shots 03, 04, and 08
      mm.add('(min-width: 769px)', () => {
        if (shot03StanzaRef.current) {
          gsap.fromTo(
            shot03StanzaRef.current,
            { x: 28 },
            {
              x: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: `.${styles.shot03}`,
                start: 'top 85%',
                end: 'center center',
                scrub: 0.8,
              },
            }
          );
        }

        rootRef.current?.querySelectorAll(`.${styles.workTitleWrap}`).forEach((titleEl) => {
          const card = titleEl.closest(`.${styles.workShowcase}`);
          if (!card) return;
          gsap.fromTo(
            titleEl,
            { y: 55, scale: 0.94 },
            {
              y: -55,
              scale: 1.05,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        });

        if (photoLeftRef.current && photoRightRef.current) {
          gsap.fromTo(
            photoLeftRef.current,
            { y: 56 },
            {
              y: -62,
              ease: 'none',
              scrollTrigger: {
                trigger: `.${styles.shot08}`,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
          gsap.fromTo(
            photoRightRef.current,
            { y: -48 },
            {
              y: 66,
              ease: 'none',
              scrollTrigger: {
                trigger: `.${styles.shot08}`,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        }
      });

      // SHOT 06: 2.39:1 Widescreen Cinema letterbox mattes breathe open on scroll
      if (matteTopRef.current && matteBottomRef.current) {
        gsap.fromTo(
          [matteTopRef.current, matteBottomRef.current],
          { scaleY: 1 },
          {
            scaleY: 0.34,
            ease: 'none',
            scrollTrigger: {
              trigger: `.${styles.shot06}`,
              start: 'top 85%',
              end: 'center center',
              scrub: 0.85,
            },
          }
        );
      }

      // SHOT 09: Staggered 1px hairline rules draw left-to-right (reversible with scroll)
      const dividers = rootRef.current?.querySelectorAll(`.${styles.noteDivider}`);
      if (dividers?.length) {
        dividers.forEach((rule) => {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: rule,
                start: 'top 90%',
                end: 'top 55%',
                scrub: 0.6,
              },
            }
          );
        });
      }
    }, rootRef);

    return () => {
      ctx.revert();
      if (removePointer) removePointer();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.container}>
      <ReelTelemetry totalShots={10} />

      {/* SHOT 01 — OPENING ROOM */}
      <section data-shot="1" className={styles.shot01}>
        <span className={styles.shotNumeral} aria-hidden="true">01</span>
        <div ref={heroScrollRef} className={styles.heroScrollWrap}>
          <div ref={heroPointerRef}>
            <KineticLine
              as="h1"
              text="YASHVIR"
              splitBy="chars"
              immediate
              velocityTrack
              className={`${styles.heroTitle} text-hero`}
            />
          </div>
        </div>
        <span ref={scrollCueRef} className={`${styles.scrollCue} text-meta`}>
          <DecodeText text="02:17 AM / ENTER ARCHIVE" />
        </span>
      </section>

      {/* SHOT 02 — LEAD PHOTOGRAPH */}
      <section data-shot="2" className={styles.shot02}>
        <span className={styles.shotNumeral} aria-hidden="true">02</span>
        <TactileFrame className={styles.shot02Frame} intensity={4.8} shift={22}>
          <ZoomAperture mode="pullback">
            <div
              data-testid="lcp-hero-media"
              data-cursor="PHOTO"
              style={{ position: 'relative', width: '100%', height: '100%' }}
            >
              <ArchiveMedia
                src={photo0Image}
                alt={photo0Title || 'Archive photograph'}
                className={`${styles.shot02Image} cinematic-image`}
                sizes="(max-width: 768px) 100vw, 76vw"
                isLcp
                mediaRef={shot02MediaRef}
              />
            </div>
          </ZoomAperture>
        </TactileFrame>
        <span ref={shot02MetaRef} className={`${styles.shot02Meta} text-mono`}>
          <DecodeText text="02:17 AM / UNKNOWN / 2026" />
        </span>
      </section>

      {/* SHOT 03 — STATEMENT */}
      <section data-shot="3" className={styles.shot03}>
        <div ref={shot03StanzaRef}>
          <ScrubType
            text={'If any of this makes sense,\nlet me know.'}
            className={styles.statement}
            splitBy="chars"
          />
        </div>
      </section>

      {/* SHOT 04 — SELECTED WORK (VERTICAL EDITORIAL SEQUENCE) */}
      <section data-shot="4" className={styles.shot04}>
        <span className={styles.shotNumeral} aria-hidden="true">04</span>
        <div className={styles.workList}>
          {featuredProjects.map((proj, idx) => {
            const isAlt = idx % 2 === 1;
            return (
              <Link
                key={proj.slug}
                href={`/work/${proj.slug}`}
                data-testid="featured-work-card"
                className={`${styles.workShowcase} ${isAlt ? styles.workShowcaseAlt : ''}`}
                data-cursor="OPEN"
              >
                <TactileFrame className={styles.workFrame} intensity={4.2} shift={18}>
                  <ZoomAperture mode={isAlt ? 'pullback' : 'dolly-in'}>
                    <ArchiveMedia
                      src={proj.image}
                      alt={proj.title}
                      className={`${styles.workVisual} cinematic-image`}
                      sizes="(max-width: 768px) 100vw, 64vw"
                    />
                  </ZoomAperture>
                </TactileFrame>

                <div className={styles.workTitleWrap}>
                  <KineticLine
                    as="h2"
                    text={proj.title.toUpperCase()}
                    splitBy="chars"
                    velocityTrack
                    className={`${styles.workTitle} text-hero`}
                  />
                </div>

                <div className={styles.workMeta}>
                  <span className="text-mono">
                    {(idx + 1).toString().padStart(2, '0')} / {proj.category}
                  </span>
                  <span className="text-mono">{proj.year}</span>
                  {proj.excerpt ? <p className={styles.workExcerpt}>{proj.excerpt}</p> : null}
                  <span className={styles.workHint}>VIEW ARTIFACT →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SHOT 05 — INTERRUPTION */}
      <section data-shot="5" className={styles.shot05}>
        <ScrubType
          text="Anyway, here we are."
          as="p"
          className="interruption"
          splitBy="chars"
        />
      </section>

      {/* SHOT 06 — CINEMA */}
      <section data-shot="6" className={styles.shot06}>
        <span className={styles.shotNumeral} aria-hidden="true">06</span>
        <Link href={`/films/${activeFilm.slug}`} className={styles.cinemaLink} data-cursor="FILM">
          <div ref={matteTopRef} className={styles.cinemaMatteTop} aria-hidden="true" />
          <TactileFrame className={styles.cinemaFrameInner} intensity={3} shift={14}>
            <ZoomAperture mode="dolly-in">
              <ArchiveMedia
                src={filmImage}
                alt={activeFilm.title}
                className={`${styles.cinemaStill} cinematic-image`}
                sizes="(max-width: 768px) 100vw, 92vw"
              />
            </ZoomAperture>
          </TactileFrame>
          <div className={styles.cinemaVignette} aria-hidden="true" />
          <div ref={matteBottomRef} className={styles.cinemaMatteBottom} aria-hidden="true" />
          <div className={styles.cinemaOverlay}>
            <span className="text-meta">
              FILM / {activeFilm.duration} / {activeFilm.year}
            </span>
          </div>
        </Link>
      </section>

      {/* SHOT 07 — WRITING */}
      <section data-shot="7" className={styles.shot07}>
        <Link href={`/writing/${activePoem.slug}`} className={styles.poetryBlock} data-cursor="READ">
          <ScrubType
            text={activePoem.preview}
            as="p"
            className="text-title"
            splitBy="words"
          />
          <span className={`${styles.poetryMeta} text-meta`}>
            WRITING / {activePoem.kind} / {activePoem.year}
          </span>
        </Link>
      </section>

      {/* SHOT 08 — PHOTOGRAPHY CONTACT SHEET */}
      <section data-shot="8" className={styles.shot08}>
        <span className={styles.shotNumeral} aria-hidden="true">08</span>
        <div className={styles.contactSheet}>
          <div ref={photoLeftRef} className={styles.photoLeft} data-cursor="PHOTO">
            <TactileFrame className={styles.photoLeftFrame} intensity={4.5} shift={20}>
              <ZoomAperture mode="dolly-in">
                <ArchiveMedia
                  src={photo1Image}
                  alt={photo1Title}
                  className={`${styles.photoPlaceholder} cinematic-image`}
                  sizes="(max-width: 768px) 100vw, 60vw"
                />
              </ZoomAperture>
            </TactileFrame>
            <span className="text-meta">{photo1Location} / 02:17</span>
          </div>

          <div ref={photoRightRef} className={styles.photoRight} data-cursor="PHOTO">
            <TactileFrame className={styles.photoRightFrame} intensity={4.5} shift={20}>
              <ZoomAperture mode="counter-zoom">
                <ArchiveMedia
                  src={photo2Image}
                  alt={photo2Title}
                  className={`${styles.photoPlaceholderTall} cinematic-image`}
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              </ZoomAperture>
            </TactileFrame>
            <span className="text-meta">{photo2Location} / UNKNOWN</span>
          </div>
        </div>
      </section>

      {/* SHOT 09 — NOTES */}
      {activeNotes.length > 0 && (
        <section data-shot="9" className={styles.shot09}>
          {activeNotes.map((note) => (
            <Link
              key={note.slug}
              href={`/notes/${note.slug}`}
              className={styles.noteItem}
              data-cursor="READ"
            >
              <div className={styles.noteDivider} aria-hidden="true" />
              <span className="text-meta">NOTE / {note.title.toUpperCase()}</span>
              <ScrubType
                text={note.body || ''}
                as="p"
                className="text-title"
                splitBy="words"
              />
            </Link>
          ))}
        </section>
      )}

      {/* SHOT 10 — NOT YET */}
      {activeNotYet.length > 0 && (
        <section data-shot="10" className={styles.shot10}>
          <div className={styles.notYetLabel}>NOT YET</div>
          <div className={styles.notYetList}>
            {activeNotYet.map((item) => (
              <div key={item.slug} className={styles.notYetItem}>
                <ScrubType
                  text={item.title.toUpperCase()}
                  as="h4"
                  className="text-title"
                  splitBy="chars"
                  start="top 94%"
                  end="top 74%"
                />
                <span className="text-meta">
                  <DecodeText text={`${item.unfinishedType} / ${item.year}`} />
                </span>
                <p className={styles.notYetDesc}>{item.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className={styles.footer}>
        <ScrubType
          text="that's about it."
          as="p"
          className={styles.footerStatement}
          splitBy="chars"
          start="top 95%"
          end="top 72%"
        />
        <div className={styles.footerNav}>
          <Link href="/work" className="text-mono" data-cursor="OPEN">
            Work
          </Link>
          <Link href="/films" className="text-mono" data-cursor="OPEN">
            Films
          </Link>
          <Link href="/writing" className="text-mono" data-cursor="OPEN">
            Writing
          </Link>
          <Link href="/photography" className="text-mono" data-cursor="OPEN">
            Photography
          </Link>
          <Link href="/about" className="text-mono" data-cursor="OPEN">
            About
          </Link>
          <a
            href="https://github.com/Yashvir-13"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
            data-cursor="OPEN"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/yashvir-s-71281228a"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
            data-cursor="OPEN"
          >
            LinkedIn
          </a>
          <a href="mailto:yashvir.126@gmail.com" className="text-mono" data-cursor="OPEN">
            Contact
          </a>
        </div>
      </footer>
    </div>
  );
}
