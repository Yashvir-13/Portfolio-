'use client';

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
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
 * Pixabay-inspired 3-frame 35mm celluloid leader bridge separating reel items:
 * 1) Dark striated stock with splice bar & SAFETY FILM mark
 * 2) Centered Diamond alignment frame
 * 3) Feathered rounded light gate with registration target & frame numeral
 */
function FilmLeaderBridge({ code, numeral, accent = 'amber' }) {
  return (
    <div className={styles.leaderSequence} data-accent={accent} aria-hidden="true">
      {/* Frame A: Striated dark celluloid spacer */}
      <div className={`${styles.leaderCell} ${styles.leaderStock}`}>
        <span className={styles.chalkBarTop} />
        <span className={styles.redCueTick} />
        <span className={styles.safetyStamp}>SAFETY FILM / {code}</span>
        <span className={styles.chalkBarBottom} />
      </div>

      {/* Frame B: Diamond alignment aperture */}
      <div className={`${styles.leaderCell} ${styles.leaderDiamond}`}>
        <span className={styles.chalkBarTop} />
        <svg viewBox="0 0 120 120" className={styles.diamondSvg} focusable="false">
          <polygon points="60,18 102,60 60,102 18,60" className={styles.diamondGlow} />
          <polygon points="60,22 98,60 60,98 22,60" className={styles.diamondCore} />
          <line x1="8" y1="60" x2="26" y2="60" className={styles.diamondTick} />
          <line x1="94" y1="60" x2="112" y2="60" className={styles.diamondTick} />
        </svg>
        <span className={styles.leaderSub}>{code} / ALIGN</span>
        <span className={styles.chalkBarBottom} />
      </div>

      {/* Frame C: Feathered rounded gate with registration circle & countdown numeral */}
      <div className={`${styles.leaderCell} ${styles.leaderGate}`}>
        <div className={styles.gateFlashAperture}>
          <svg viewBox="0 0 120 120" className={styles.targetSvg} focusable="false">
            <circle cx="60" cy="60" r="38" className={styles.targetCircle} />
            <line x1="18" y1="60" x2="32" y2="60" className={styles.targetNotch} />
            <line x1="88" y1="60" x2="102" y2="60" className={styles.targetNotch} />
          </svg>
          <span className={styles.gateNumeral}>{numeral}</span>
        </div>
        <span className={styles.leaderSub}>24 FPS</span>
      </div>
    </div>
  );
}

/**
 * Builds a high-contrast 35mm film-reel ScrollTrigger timeline:
 * - Slow-motion glide & clear focus while passing each [data-reel-card]
 * - Fast blurred whip-pan across the 3-frame diamond/target leader sequence
 */
function buildReelTimeline({ wrap, track, reverse = false }) {
  const cards = Array.from(track.querySelectorAll('[data-reel-card]'));
  const vw = window.innerWidth;
  const maxDist = Math.max(0, track.scrollWidth - vw);

  const getTargetX = (card) => {
    const centerOffset = card.offsetLeft + card.offsetWidth / 2 - vw / 2;
    return -Math.max(0, Math.min(maxDist, centerOffset));
  };

  // flex-direction: row-reverse places cards[0] near -maxDist so cards[0..N-1] advance L -> R
  const startX = cards.length ? getTargetX(cards[0]) : reverse ? -maxDist : 0;
  gsap.set(track, { x: startX, y: 0 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: wrap,
      pin: true,
      scrub: 1.05,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      end: () => `+=${Math.max(1600, track.scrollWidth * 0.92)}`,
    },
  });

  tl.fromTo(
    track,
    { opacity: 0.6 },
    { opacity: 1, duration: 0.18, ease: 'power1.out' }
  );

  cards.forEach((card, idx) => {
    const cx = getTargetX(card);
    const drift = reverse ? 44 : -44;
    const dwellEnd =
      idx === cards.length - 1
        ? cx
        : Math.max(-maxDist, Math.min(0, cx + drift));

    // Slow-motion passage while inside projector gate (~1.5x–2s scroll cadence feel)
    tl.to(track, {
      x: dwellEnd,
      duration: 1.55,
      ease: 'none',
    });

    // Rapid whip-pan across the 3-frame diamond & countdown leader sequence
    if (idx < cards.length - 1) {
      const nextX = getTargetX(cards[idx + 1]);
      const whipDur = 0.42;
      const whipStart = tl.duration();

      tl.to(track, {
        x: nextX,
        duration: whipDur,
        ease: 'power2.inOut',
      });

      // Subtle gate weave vertical tremor during whip, dead steady during slow-motion dwell
      tl.to(
        track,
        {
          y: idx % 2 === 0 ? -1.5 : 1.5,
          duration: whipDur * 0.45,
          ease: 'power1.inOut',
        },
        whipStart
      ).to(
        track,
        {
          y: 0,
          duration: whipDur * 0.55,
          ease: 'power1.out',
        },
        whipStart + whipDur * 0.45
      );

      // Directional blur pulse across streaking celluloid frames, snapping tack-sharp at arrival
      tl.to(
        track,
        {
          '--reel-blur': '5px',
          '--reel-stretch': '1.032',
          duration: whipDur * 0.48,
          ease: 'power1.in',
        },
        whipStart
      ).to(
        track,
        {
          '--reel-blur': '0px',
          '--reel-stretch': '1',
          duration: whipDur * 0.52,
          ease: 'power2.out',
        },
        whipStart + whipDur * 0.48
      );
    }
  });

  tl.to(track, { opacity: 0.72, duration: 0.18, ease: 'power1.in' });

  return tl;
}

/**
 * HomeShowcase — Solid #000000 Living Archive featuring continuous 35mm horizontal filmstrips,
 * diamond/target leader sequences, slow-motion projector gates, reversible ScrubType, and ZoomAperture.
 */
export default function HomeShowcase({
  photo0Image,
  photo0Title,
  featuredProjects,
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
  const workWrapRef = useRef(null);
  const workTrackRef = useRef(null);
  const photoWrapRef = useRef(null);
  const photoTrackRef = useRef(null);
  const autoScrollRef = useRef({ rafId: null, reel: null });

  const [workTween, setWorkTween] = useState(null);
  const [photoTween, setPhotoTween] = useState(null);
  const [playingReel, setPlayingReel] = useState(null);

  const stopAutoPlay = useCallback(() => {
    if (autoScrollRef.current.rafId !== null) {
      window.cancelAnimationFrame(autoScrollRef.current.rafId);
      autoScrollRef.current.rafId = null;
      autoScrollRef.current.reel = null;
      setPlayingReel(null);
    }
  }, []);

  const toggleAutoPlay = useCallback(
    (reelName, tween) => {
      if (playingReel === reelName) {
        stopAutoPlay();
        return;
      }

      stopAutoPlay();
      const st = tween?.scrollTrigger;
      if (!st) return;

      const startY = st.start + 12;
      const endY = st.end - 12;
      if (endY <= startY) return;

      if (window.scrollY < startY - 40 || window.scrollY >= endY) {
        window.scrollTo({ top: startY, behavior: 'auto' });
      }

      setPlayingReel(reelName);
      autoScrollRef.current.reel = reelName;

      // Speed calibrated to ~1.5s slow-motion project passage & ~0.4s diamond leader whip
      const pxPerSec = Math.max(260, (endY - startY) / 14.5);
      let lastTs = performance.now();

      const step = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const nextY = Math.min(endY, window.scrollY + pxPerSec * dt);
        window.scrollTo(0, nextY);

        if (nextY >= endY - 2) {
          stopAutoPlay();
          return;
        }
        autoScrollRef.current.rafId = window.requestAnimationFrame(step);
      };

      autoScrollRef.current.rafId = window.requestAnimationFrame(step);
    },
    [playingReel, stopAutoPlay]
  );

  useEffect(() => {
    const cancelOnManualInput = () => stopAutoPlay();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ') {
        stopAutoPlay();
      }
    };

    window.addEventListener('wheel', cancelOnManualInput, { passive: true });
    window.addEventListener('touchstart', cancelOnManualInput, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      stopAutoPlay();
      window.removeEventListener('wheel', cancelOnManualInput);
      window.removeEventListener('touchstart', cancelOnManualInput);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [stopAutoPlay]);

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

      // Movement I: Monumental YASHVIR zooms outward into darkness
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

      // Shot 02: Darkroom tonal exposure scrub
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

      // Movement II & III: Pinned 35mm horizontal filmstrip reels on desktop/tablet
      mm.add('(min-width: 769px)', () => {
        if (workWrapRef.current && workTrackRef.current) {
          const wt = buildReelTimeline({
            wrap: workWrapRef.current,
            track: workTrackRef.current,
            reverse: false,
          });
          setWorkTween(wt);
        }

        if (photoWrapRef.current && photoTrackRef.current) {
          const pt = buildReelTimeline({
            wrap: photoWrapRef.current,
            track: photoTrackRef.current,
            reverse: true,
          });
          setPhotoTween(pt);
        }

        return () => {
          setWorkTween(null);
          setPhotoTween(null);
        };
      });
    }, rootRef);

    return () => {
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

      {/* MOVEMENT II — 35MM HORIZONTAL FILMSTRIP REEL I (R -> L) */}
      <section
        ref={workWrapRef}
        data-shot="3"
        data-testid="horizontal-work-track"
        className={styles.horizontalSection}
      >
        <div className={styles.trackHeader}>
          <span className="text-mono">REEL I / 35MM WORK, FILM &amp; VERSE</span>
          <div className={styles.trackControls}>
            <span className="text-meta">SCROLL FOR SLOW-MO GATE →</span>
            <button
              type="button"
              data-testid="reel-play-work"
              className={styles.playToggle}
              onClick={() => toggleAutoPlay('work', workTween)}
            >
              {playingReel === 'work' ? 'PAUSE REEL' : 'PLAY REEL'}
            </button>
          </div>
        </div>

        <div className={styles.filmstripViewport}>
          <div className={styles.projectorGateFrame} aria-hidden="true" />
          <div ref={workTrackRef} className={styles.horizontalTrack}>
            <FilmLeaderBridge code="HEAD" numeral="00" accent="amber" />

            {featuredProjects.map((proj, idx) => (
              <Fragment key={proj.slug}>
                <article
                  data-reel-card
                  data-testid="featured-work-card"
                  className={styles.workCell}
                >
                  <Link href={`/work/${proj.slug}`} className={styles.workCardLink} data-cursor="OPEN">
                    <div className={styles.gateAperture}>
                      <TactileFrame className={styles.workCardFrame} intensity={4.5} shift={18}>
                        <ZoomAperture
                          mode={idx % 2 === 0 ? 'dolly-in' : 'pullback'}
                          containerAnimation={workTween}
                        >
                          <ArchiveMedia
                            src={proj.image}
                            alt={proj.title}
                            className={`${styles.cardMedia} ${styles.reelBlurTarget} cinematic-image`}
                            sizes="(max-width: 768px) 84vw, 44vw"
                          />
                        </ZoomAperture>
                      </TactileFrame>
                    </div>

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
                <FilmLeaderBridge
                  code={`0${idx + 1}A`}
                  numeral={String(idx + 2).padStart(2, '0')}
                  accent={idx % 2 === 0 ? 'emerald' : 'amber'}
                />
              </Fragment>
            ))}

            {/* Interruption Panel */}
            <div data-reel-card className={styles.interruptionCell}>
              <div className={styles.textGateAperture}>
                <ScrubType
                  text="Anyway, here we are."
                  as="p"
                  className="interruption"
                  splitBy="chars"
                  containerAnimation={workTween}
                />
              </div>
            </div>
            <FilmLeaderBridge code="05B" numeral="06" accent="indigo" />

            {/* Cinema Panel */}
            <article data-reel-card className={styles.cinemaCell}>
              <Link href={`/films/${activeFilm.slug}`} className={styles.cinemaCardLink} data-cursor="FILM">
                <div className={`${styles.gateAperture} ${styles.cinemaLetterbox}`}>
                  <TactileFrame className={styles.cinemaInnerFrame} intensity={3.5} shift={14}>
                    <ZoomAperture mode="dolly-in" containerAnimation={workTween}>
                      <ArchiveMedia
                        src={filmImage}
                        alt={activeFilm.title}
                        className={`${styles.cardMedia} ${styles.reelBlurTarget} cinematic-image`}
                        sizes="(max-width: 768px) 88vw, 52vw"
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
            <FilmLeaderBridge code="06C" numeral="07" accent="amber" />

            {/* Writing Panel */}
            <article data-reel-card className={styles.writingCell}>
              <Link href={`/writing/${activePoem.slug}`} className={styles.writingLink} data-cursor="READ">
                <div className={styles.textGateAperture}>
                  <ScrubType
                    text={activePoem.preview}
                    as="p"
                    className={styles.writingExcerpt}
                    splitBy="words"
                    containerAnimation={workTween}
                  />
                </div>
                <span className="text-meta">
                  WRITING / {activePoem.kind} / {activePoem.year}
                </span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* MOVEMENT III — REVERSE 35MM FILMSTRIP REEL II (L -> R) */}
      <section
        ref={photoWrapRef}
        data-shot="4"
        data-testid="horizontal-photo-track"
        className={styles.horizontalSection}
      >
        <div className={styles.trackHeader}>
          <span className="text-mono">REEL II / 35MM PHOTOGRAPHY &amp; NOTES</span>
          <div className={styles.trackControls}>
            <span className="text-meta">← REVERSE REEL</span>
            <button
              type="button"
              data-testid="reel-play-photo"
              className={styles.playToggle}
              onClick={() => toggleAutoPlay('photo', photoTween)}
            >
              {playingReel === 'photo' ? 'PAUSE REEL' : 'PLAY REEL'}
            </button>
          </div>
        </div>

        <div className={styles.filmstripViewport}>
          <div className={styles.projectorGateFrame} aria-hidden="true" />
          <div ref={photoTrackRef} className={styles.horizontalTrackReverse}>
            <figure data-reel-card className={styles.photoCellWide} data-cursor="PHOTO">
              <div className={styles.gateApertureWide}>
                <TactileFrame className={styles.photoCardWideFrame} intensity={4.5} shift={20}>
                  <ZoomAperture mode="dolly-in" containerAnimation={photoTween} reverse>
                    <ArchiveMedia
                      src={photo1Image}
                      alt={photo1Title}
                      className={`${styles.cardMedia} ${styles.reelBlurTarget} cinematic-image`}
                      sizes="(max-width: 768px) 86vw, 44vw"
                    />
                  </ZoomAperture>
                </TactileFrame>
              </div>
              <figcaption className="text-meta">{photo1Location} / 02:17</figcaption>
            </figure>
            <FilmLeaderBridge code="07A" numeral="P1" accent="indigo" />

            <figure data-reel-card className={styles.photoCellTall} data-cursor="PHOTO">
              <div className={styles.gateApertureTall}>
                <TactileFrame className={styles.photoCardTallFrame} intensity={4.5} shift={20}>
                  <ZoomAperture mode="counter-zoom" containerAnimation={photoTween} reverse>
                    <ArchiveMedia
                      src={photo2Image}
                      alt={photo2Title}
                      className={`${styles.cardMedia} ${styles.reelBlurTarget} cinematic-image`}
                      sizes="(max-width: 768px) 78vw, 32vw"
                    />
                  </ZoomAperture>
                </TactileFrame>
              </div>
              <figcaption className="text-meta">{photo2Location} / UNKNOWN</figcaption>
            </figure>

            {activeNotes.map((note, idx) => (
              <Fragment key={note.slug}>
                <FilmLeaderBridge
                  code={`0${idx + 8}N`}
                  numeral={`N${idx + 1}`}
                  accent={idx % 2 === 0 ? 'emerald' : 'amber'}
                />
                <Link
                  data-reel-card
                  href={`/notes/${note.slug}`}
                  className={styles.noteCell}
                  data-cursor="READ"
                >
                  <div className={styles.textGateAperture}>
                    <span className="text-meta">NOTE / {note.title.toUpperCase()}</span>
                    <ScrubType
                      text={note.body || ''}
                      as="p"
                      className={styles.noteCardText}
                      splitBy="words"
                      containerAnimation={photoTween}
                      reverse
                    />
                  </div>
                </Link>
              </Fragment>
            ))}
          </div>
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
