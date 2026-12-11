'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BrushReveal from './BrushReveal';
import DecodeText from './DecodeText';
import KineticLine from './KineticLine';
import ReelTelemetry from './ReelTelemetry';
import SpotlightText from './SpotlightText';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import styles from '@/app/page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function isVideoUrl(url) {
  return Boolean(url && url.match(/\.(mp4|webm|ogg)$/i));
}

/**
 * HomeShowcase — Solid #000000 kinetic typography & zoom-in/zoom-out choreography.
 * Preserves every CMS artifact, photograph, and signature phrase intact.
 */
export default function HomeShowcase({
  photo0Image,
  photo0Title,
  activeProject,
  projectImage,
  activeFilm,
  filmImage,
  activePoem,
  photo1Image,
  photo1Title,
  photo1Location,
  photo2Image,
  photo2Title,
  photo2Location,
  activeNotes,
  activeNotYet,
}) {
  const rootRef = useRef(null);
  const heroScrollRef = useRef(null);
  const heroPointerRef = useRef(null);
  const scrollCueRef = useRef(null);
  const shot02MediaRef = useRef(null);
  const shot02MetaRef = useRef(null);
  const shot03StanzaRef = useRef(null);
  const asteriaTitleRef = useRef(null);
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
        xTo(nx * 16);
        yTo(ny * 10);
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
          yPercent: -15,
          scale: 1.15,
          opacity: 0.16,
          ease: 'none',
          scrollTrigger: {
            trigger: `.${styles.shot01}`,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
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
            end: '28% top',
            scrub: true,
          },
        });
      }

      // Background numeral slow parallax drift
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

      // SHOT 02: Darkroom developer exposure scrub on hero photograph
      if (shot02MediaRef.current) {
        gsap.fromTo(
          shot02MediaRef.current,
          {
            filter: 'grayscale(100%) contrast(1.22) brightness(0.58)',
          },
          {
            filter: 'grayscale(38%) contrast(1.06) brightness(0.95)',
            ease: 'none',
            scrollTrigger: {
              trigger: `.${styles.shot02}`,
              start: 'top 85%',
              end: 'center center',
              scrub: 0.9,
            },
          }
        );
      }

      if (shot02MetaRef.current) {
        gsap.fromTo(
          shot02MetaRef.current,
          { opacity: 0.15, y: 20 },
          {
            opacity: 0.78,
            y: 0,
            duration: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: `.${styles.shot02}`,
              start: 'top 65%',
              once: true,
            },
          }
        );
      }

      // Desktop parallax & kinetic zoom splits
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

        if (asteriaTitleRef.current) {
          gsap.fromTo(
            asteriaTitleRef.current,
            { y: 55, scale: 0.94 },
            {
              y: -55,
              scale: 1.06,
              ease: 'none',
              scrollTrigger: {
                trigger: `.${styles.shot04}`,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        }

        if (photoLeftRef.current && photoRightRef.current) {
          gsap.fromTo(
            photoLeftRef.current,
            { y: 42 },
            {
              y: -48,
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
            { y: -38 },
            {
              y: 54,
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

      // SHOT 09: Staggered 1px hairline rules draw left-to-right
      const dividers = rootRef.current?.querySelectorAll(`.${styles.noteDivider}`);
      if (dividers?.length) {
        dividers.forEach((rule) => {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.05,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: rule,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });
      }

      // SHOT 10: Marginalia stagger reveal
      const notYetItems = rootRef.current?.querySelectorAll(`.${styles.notYetItem}`);
      if (notYetItems?.length) {
        gsap.fromTo(
          notYetItems,
          { opacity: 0.15, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.16,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: `.${styles.shot10}`,
              start: 'top 80%',
              once: true,
            },
          }
        );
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

      {/* SHOT 02 — HUGE PHOTOGRAPH */}
      <section data-shot="2" className={styles.shot02}>
        <span className={styles.shotNumeral} aria-hidden="true">02</span>
        <TactileFrame className={styles.shot02Frame} intensity={3.5} shift={16}>
          <ZoomAperture mode="pullback">
            <div data-cursor="PHOTO" style={{ width: '100%', height: '100%' }}>
              {isVideoUrl(photo0Image) ? (
                <video
                  ref={shot02MediaRef}
                  src={photo0Image}
                  className={`${styles.shot02Image} cinematic-image`}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  ref={shot02MediaRef}
                  src={photo0Image}
                  className={`${styles.shot02Image} cinematic-image`}
                  alt={photo0Title || 'Archive'}
                />
              )}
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
          <SpotlightText
            text={'If any of this makes sense,\nlet me know.'}
            className={styles.statement}
          />
        </div>
      </section>

      {/* SHOT 04 — SELECTED WORK */}
      <section data-shot="4" className={styles.shot04}>
        <span className={styles.shotNumeral} aria-hidden="true">04</span>
        <Link href={`/work/${activeProject.slug}`} className={styles.workLink} data-cursor="OPEN">
          <TactileFrame className={styles.asteriaFrame} intensity={3.8} shift={14}>
            <ZoomAperture mode="dolly-in">
              {isVideoUrl(projectImage) ? (
                <video
                  src={projectImage}
                  className={`${styles.asteriaVisual} cinematic-image`}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  src={projectImage}
                  className={`${styles.asteriaVisual} cinematic-image`}
                  alt={activeProject.title}
                />
              )}
            </ZoomAperture>
          </TactileFrame>
          <div ref={asteriaTitleRef} className={styles.asteriaTitleWrap}>
            <KineticLine
              as="h2"
              text={activeProject.title.toUpperCase()}
              splitBy="chars"
              velocityTrack
              className={`${styles.asteriaTitle} text-hero`}
            />
          </div>
          <div className={styles.asteriaMeta}>
            <span className="text-mono">{activeProject.category}</span>
            <span className="text-mono">{activeProject.year}</span>
            <span className={styles.workHint}>VIEW ARTIFACT →</span>
          </div>
        </Link>
      </section>

      {/* SHOT 05 — INTERRUPTION */}
      <section data-shot="5" className={styles.shot05}>
        <BrushReveal as="p" className="interruption">
          Anyway, here we are.
        </BrushReveal>
      </section>

      {/* SHOT 06 — CINEMA */}
      <section data-shot="6" className={styles.shot06}>
        <span className={styles.shotNumeral} aria-hidden="true">06</span>
        <Link href={`/films/${activeFilm.slug}`} className={styles.cinemaLink} data-cursor="FILM">
          <div ref={matteTopRef} className={styles.cinemaMatteTop} aria-hidden="true" />
          <TactileFrame className={styles.cinemaFrameInner} intensity={2} shift={10}>
            <ZoomAperture mode="dolly-in">
              {isVideoUrl(filmImage) ? (
                <video
                  src={filmImage}
                  className={`${styles.cinemaStill} cinematic-image`}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  src={filmImage}
                  className={`${styles.cinemaStill} cinematic-image`}
                  alt={activeFilm.title}
                />
              )}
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
          <SpotlightText text={activePoem.preview} className="text-title" />
          <span className={`${styles.poetryMeta} text-meta`}>
            WRITING / {activePoem.kind} / {activePoem.year}
          </span>
        </Link>
      </section>

      {/* SHOT 08 — PHOTOGRAPHY */}
      <section data-shot="8" className={styles.shot08}>
        <span className={styles.shotNumeral} aria-hidden="true">08</span>
        <div className={styles.contactSheet}>
          <div ref={photoLeftRef} className={styles.photoLeft} data-cursor="PHOTO">
            <TactileFrame intensity={3.5} shift={14}>
              <ZoomAperture mode="dolly-in">
                {isVideoUrl(photo1Image) ? (
                  <video
                    src={photo1Image}
                    className={`${styles.photoPlaceholder} cinematic-image`}
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    src={photo1Image}
                    className={`${styles.photoPlaceholder} cinematic-image`}
                    alt={photo1Title}
                  />
                )}
              </ZoomAperture>
            </TactileFrame>
            <span className="text-meta">{photo1Location} / 02:17</span>
          </div>
          <div ref={photoRightRef} className={styles.photoRight} data-cursor="PHOTO">
            <TactileFrame intensity={3.5} shift={14}>
              <ZoomAperture mode="counter-zoom">
                {isVideoUrl(photo2Image) ? (
                  <video
                    src={photo2Image}
                    className={`${styles.photoPlaceholderTall} cinematic-image`}
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    src={photo2Image}
                    className={`${styles.photoPlaceholderTall} cinematic-image`}
                    alt={photo2Title}
                  />
                )}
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
              <p className="text-title">{note.body || ''}</p>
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
                <h4 className="text-title" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
                  {item.title.toUpperCase()}
                </h4>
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
        <BrushReveal as="p" className={styles.footerStatement}>
          that&apos;s about it.
        </BrushReveal>
        <div className={styles.footerNav}>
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
