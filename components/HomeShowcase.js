'use client';

import { useEffect, useRef, useState } from 'react';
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
 * HomeShowcase — Nocturnal Tape Reel on solid #000000 black.
 * Smooth pinned horizontal scroll tracks (R -> L and L -> R) with inner windowed parallax
 * and bidirectional ScrubType character choreography.
 */
export default function HomeShowcase({
  photo0Image: legacyPhoto0Image,
  photo0Title: legacyPhoto0Title,
  featuredProjects = [],
  activeFilm = { slug: 'where-nothing-happens', title: 'Where Nothing Happens', duration: '', year: '2026', image: '/images/where-nothing-happens-thumbnail.png' },
  filmImage: legacyFilmImage,
  activePoem: legacyActivePoem,
  featuredWritings = [],
  featuredPhotos = [],
  photo1Image: legacyPhoto1Image,
  photo1Title: legacyPhoto1Title,
  photo1Location: legacyPhoto1Location,
  photo2Image: legacyPhoto2Image,
  photo2Title: legacyPhoto2Title,
  photo2Location: legacyPhoto2Location,
  activeNotes = [],
  activeNotYet = [],
}) {
  const photo0Image = legacyPhoto0Image || featuredPhotos[0]?.hero_image || '/images/sky.jpg';
  const photo0Title = legacyPhoto0Title || featuredPhotos[0]?.title || 'Archive';
  const filmImage = legacyFilmImage || activeFilm?.image || '/images/where-nothing-happens-thumbnail.png';
  const activePoem = legacyActivePoem || featuredWritings[0] || {
    slug: 'again',
    title: 'Again',
    preview: 'Again the light fails against the window.',
    kind: 'POEM',
    year: '2026',
  };
  const photo1Image = legacyPhoto1Image || featuredPhotos[1]?.hero_image || '/images/tree.jpg';
  const photo1Title = legacyPhoto1Title || featuredPhotos[1]?.title || 'Archive Photography';
  const photo1Location = legacyPhoto1Location || featuredPhotos[1]?.location || 'ARCHIVE';
  const photo2Image = legacyPhoto2Image || featuredPhotos[2]?.hero_image || '/images/flames.jpg';
  const photo2Title = legacyPhoto2Title || featuredPhotos[2]?.title || 'Archive Photography';
  const photo2Location = legacyPhoto2Location || featuredPhotos[2]?.location || 'ARCHIVE';
  const rootRef = useRef(null);
  const heroScrollRef = useRef(null);
  const heroPointerRef = useRef(null);
  const scrollCueRef = useRef(null);
  const shot02MediaRef = useRef(null);
  const shot02MetaRef = useRef(null);
  const workWrapRef = useRef(null);
  const workTrackRef = useRef(null);
  const photoWrapRef = useRef(null);
  const photoTrackRef = useRef(null);

  const [workTween, setWorkTween] = useState(null);
  const [photoTween, setPhotoTween] = useState(null);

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

      mm.add('(min-width: 769px)', () => {
        if (workWrapRef.current && workTrackRef.current) {
          const getWorkDist = () =>
            workTrackRef.current
              ? Math.max(0, workTrackRef.current.scrollWidth - window.innerWidth)
              : 0;

          // Smooth vertical entry breath before pin engages
          gsap.fromTo(
            workWrapRef.current,
            { opacity: 0.55 },
            {
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: workWrapRef.current,
                start: 'top 85%',
                end: 'top top',
                scrub: true,
              },
            }
          );

          const wt = gsap.to(workTrackRef.current, {
            x: () => -getWorkDist(),
            ease: 'none',
            scrollTrigger: {
              trigger: workWrapRef.current,
              pin: true,
              scrub: 1.35,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              end: () => `+=${Math.max(1400, getWorkDist() * 1.15)}`,
            },
          });

          // Alternating vertical parallax drift on cards inside horizontal reel
          workTrackRef.current.querySelectorAll(`.${styles.workCard}`).forEach((card, idx) => {
            gsap.fromTo(
              card,
              { y: idx % 2 === 0 ? 28 : -28 },
              {
                y: idx % 2 === 0 ? -28 : 28,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: wt,
                  start: 'left right',
                  end: 'right left',
                  scrub: 0.8,
                },
              }
            );
          });

          setWorkTween(wt);
        }

        if (photoWrapRef.current && photoTrackRef.current) {
          const getPhotoDist = () =>
            photoTrackRef.current
              ? Math.max(0, photoTrackRef.current.scrollWidth - window.innerWidth)
              : 0;

          gsap.fromTo(
            photoWrapRef.current,
            { opacity: 0.55 },
            {
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: photoWrapRef.current,
                start: 'top 85%',
                end: 'top top',
                scrub: true,
              },
            }
          );

          const pt = gsap.fromTo(
            photoTrackRef.current,
            { x: () => -getPhotoDist() },
            {
              x: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: photoWrapRef.current,
                pin: true,
                scrub: 1.35,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                end: () => `+=${Math.max(1300, getPhotoDist() * 1.15)}`,
              },
            }
          );
          setPhotoTween(pt);
        }

        return () => {
          setWorkTween(null);
          setPhotoTween(null);
        };
      });
    }, rootRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
      if (removePointer) removePointer();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.container}>
      <ReelTelemetry totalShots={5} />

      {/* MOVEMENT I — OPENING ROOM & LEAD PHOTOGRAPH */}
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

      <section data-shot="2" className={styles.shot03}>
        <ScrubType
          text={'If any of this makes sense,\nlet me know.'}
          className={styles.statement}
          splitBy="chars"
        />
      </section>

      {/* MOVEMENT II — HORIZONTAL TRACK (SCROLLS RIGHT-TO-LEFT ON SCROLL DOWN) */}
      <section
        ref={workWrapRef}
        data-shot="3"
        data-testid="horizontal-work-track"
        className={styles.horizontalSection}
      >
        <div className={styles.trackHeader}>
          <span className="text-mono">REEL I / WORK, FILM &amp; VERSE</span>
          <span className="text-meta">SCROLL TO PAN →</span>
        </div>

        <div ref={workTrackRef} className={styles.horizontalTrack}>
          {featuredProjects.map((proj, idx) => (
            <article
              key={proj.slug}
              data-testid="featured-work-card"
              className={styles.workCard}
            >
              <Link href={`/work/${proj.slug}`} className={styles.workCardLink} data-cursor="OPEN">
                <TactileFrame className={styles.workCardFrame} intensity={4.5} shift={18}>
                  <ZoomAperture
                    mode={idx % 2 === 0 ? 'dolly-in' : 'pullback'}
                    containerAnimation={workTween}
                  >
                    <ArchiveMedia
                      src={proj.image}
                      alt={proj.title}
                      className={`${styles.cardMedia} cinematic-image`}
                      sizes="(max-width: 768px) 84vw, 44vw"
                    />
                  </ZoomAperture>
                </TactileFrame>

                <div className={styles.cardMetaRow}>
                  <span className="text-meta">{(idx + 1).toString().padStart(2, '0')}</span>
                  <span className="text-meta">{proj.category}</span>
                  <span className="text-meta">{proj.year}</span>
                </div>
                <h2 className={styles.cardTitle}>{proj.title}</h2>
                {proj.excerpt ? <p className={styles.cardExcerpt}>{proj.excerpt}</p> : null}
                <span className={styles.cardHint}>VIEW ARTIFACT →</span>
              </Link>
            </article>
          ))}

          {/* Interruption Panel */}
          <div className={styles.interruptionPanel}>
            <ScrubType
              text="Anyway, here we are."
              as="p"
              className="interruption"
              splitBy="chars"
              containerAnimation={workTween}
            />
          </div>

          {/* Cinema Panel */}
          <article className={styles.cinemaCard}>
            <Link href={`/films/${activeFilm.slug}`} className={styles.cinemaCardLink} data-cursor="FILM">
              <div className={styles.cinemaLetterbox}>
                <TactileFrame className={styles.cinemaInnerFrame} intensity={3.5} shift={14}>
                  <ZoomAperture mode="dolly-in" containerAnimation={workTween}>
                    <ArchiveMedia
                      src={filmImage}
                      alt={activeFilm.title}
                      className={`${styles.cardMedia} cinematic-image`}
                      sizes="(max-width: 768px) 88vw, 58vw"
                    />
                  </ZoomAperture>
                </TactileFrame>
                <span className={styles.letterboxTop} aria-hidden="true" />
                <span className={styles.letterboxBottom} aria-hidden="true" />
              </div>
              <div className={styles.cardMetaRow}>
                <span className="text-meta">FILM / {activeFilm.duration} / {activeFilm.year}</span>
              </div>
              <h2 className={styles.cardTitle}>{activeFilm.title}</h2>
            </Link>
          </article>

          {/* Writing Panel */}
          <article className={styles.writingPanel}>
            <Link href={`/writing/${activePoem.slug}`} className={styles.writingLink} data-cursor="READ">
              <ScrubType
                text={activePoem.preview}
                as="p"
                className={styles.writingExcerpt}
                splitBy="words"
                containerAnimation={workTween}
              />
              <span className="text-meta">
                WRITING / {activePoem.kind} / {activePoem.year}
              </span>
            </Link>
          </article>
        </div>
      </section>

      {/* MOVEMENT III — COUNTER-DIRECTIONAL HORIZONTAL TRACK (SCROLLS LEFT-TO-RIGHT ON SCROLL DOWN)
          Ordered in reverse on desktop so items enter smoothly from the left into center view */}
      <section
        ref={photoWrapRef}
        data-shot="4"
        data-testid="horizontal-photo-track"
        className={styles.horizontalSection}
      >
        <div className={styles.trackHeader}>
          <span className="text-mono">REEL II / PHOTOGRAPHY &amp; NOTES</span>
          <span className="text-meta">← REVERSE TRACK</span>
        </div>

        <div ref={photoTrackRef} className={styles.horizontalTrackReverse}>
          {[...activeNotes].reverse().map((note) => (
            <Link
              key={note.slug}
              href={`/notes/${note.slug}`}
              className={styles.noteCard}
              data-cursor="READ"
            >
              <span className="text-meta">NOTE / {note.title.toUpperCase()}</span>
              <ScrubType
                text={note.body || ''}
                as="p"
                className={styles.noteCardText}
                splitBy="words"
                containerAnimation={photoTween}
                reverse
              />
            </Link>
          ))}

          <figure className={styles.photoCardTall} data-cursor="PHOTO">
            <TactileFrame className={styles.photoCardTallFrame} intensity={4.5} shift={20}>
              <ZoomAperture mode="counter-zoom" containerAnimation={photoTween} reverse>
                <ArchiveMedia
                  src={photo2Image}
                  alt={photo2Title}
                  className={`${styles.cardMedia} cinematic-image`}
                  sizes="(max-width: 768px) 78vw, 34vw"
                />
              </ZoomAperture>
            </TactileFrame>
            <figcaption className="text-meta">{photo2Location} / UNKNOWN</figcaption>
          </figure>

          <figure className={styles.photoCardWide} data-cursor="PHOTO">
            <TactileFrame className={styles.photoCardWideFrame} intensity={4.5} shift={20}>
              <ZoomAperture mode="dolly-in" containerAnimation={photoTween} reverse>
                <ArchiveMedia
                  src={photo1Image}
                  alt={photo1Title}
                  className={`${styles.cardMedia} cinematic-image`}
                  sizes="(max-width: 768px) 86vw, 48vw"
                />
              </ZoomAperture>
            </TactileFrame>
            <figcaption className="text-meta">{photo1Location} / 02:17</figcaption>
          </figure>
        </div>
      </section>

      {/* MOVEMENT IV — NOT YET & CLOSING */}
      {activeNotYet.length > 0 && (
        <section data-shot="5" className={styles.shot10}>
          <div className={styles.notYetLabel}>NOT YET</div>
          <div className={styles.notYetList}>
            {activeNotYet.map((item) => (
              <div key={item.slug} className={styles.notYetItem}>
                <ScrubType
                  text={item.title.toUpperCase()}
                  as="h3"
                  className="text-title"
                  splitBy="chars"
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
