'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BrushReveal from './BrushReveal';
import TactileFrame from './TactileFrame';
import styles from '@/app/page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function isVideoUrl(url) {
  return Boolean(url && url.match(/\.(mp4|webm|ogg)$/i));
}

/**
 * HomeShowcase — Client choreography layer for the Living Archive Home page.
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
  const heroTitleRef = useRef(null);
  const scrollCueRef = useRef(null);
  const shot02MediaRef = useRef(null);
  const shot02MetaRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // SHOT 01: Monumental YASHVIR recedes & scales subtly into the darkroom on scroll
      if (heroTitleRef.current) {
        gsap.to(heroTitleRef.current, {
          yPercent: -14,
          scale: 1.07,
          opacity: 0.22,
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
            end: '30% top',
            scrub: true,
          },
        });
      }

      // SHOT 02: Darkroom developer exposure scrub on hero photograph
      if (shot02MediaRef.current) {
        gsap.fromTo(
          shot02MediaRef.current,
          {
            scale: 1.07,
            filter: 'grayscale(100%) contrast(1.22) brightness(0.62)',
          },
          {
            scale: 1,
            filter: 'grayscale(45%) contrast(1.06) brightness(0.94)',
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
          { opacity: 0.12, y: 20 },
          {
            opacity: 0.62,
            y: 0,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: `.${styles.shot02}`,
              start: 'top 65%',
              once: true,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className={styles.container}>
      {/* SHOT 01 — OPENING ROOM */}
      <section className={styles.shot01}>
        <h1 ref={heroTitleRef} className={`${styles.heroTitle} text-hero fade-in`}>
          YASHVIR
        </h1>
        <span ref={scrollCueRef} className={`${styles.scrollCue} text-meta`}>
          02:17 AM / ENTER ARCHIVE
        </span>
      </section>

      {/* SHOT 02 — HUGE PHOTOGRAPH */}
      <section className={styles.shot02}>
        <TactileFrame className={styles.shot02Frame} intensity={3.5}>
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
        </TactileFrame>
        <span ref={shot02MetaRef} className={`${styles.shot02Meta} text-mono`}>
          02:17 AM / UNKNOWN / 2026
        </span>
      </section>

      {/* SHOT 03 — STATEMENT */}
      <section className={styles.shot03}>
        <BrushReveal as="p" className={styles.statement}>
          If any of this makes sense,
          <br />
          let me know.
        </BrushReveal>
      </section>

      {/* SHOT 04 — SELECTED WORK */}
      <section className={styles.shot04}>
        <Link href={`/work/${activeProject.slug}`} className={styles.workLink}>
          {isVideoUrl(projectImage) ? (
            <video
              src={projectImage}
              className={`${styles.asteriaVisual} reveal-image cinematic-image`}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={projectImage}
              className={`${styles.asteriaVisual} reveal-image cinematic-image`}
              alt={activeProject.title}
            />
          )}
          <h2 className={`${styles.asteriaTitle} text-hero fade-in`}>
            {activeProject.title.toUpperCase()}
          </h2>
          <div className={styles.asteriaMeta}>
            <span className="text-mono">{activeProject.category}</span>
            <span className="text-mono">{activeProject.year}</span>
          </div>
        </Link>
      </section>

      {/* SHOT 05 — INTERRUPTION */}
      <section className={styles.shot05}>
        <p className="interruption drift-up">Anyway, here we are.</p>
      </section>

      {/* SHOT 06 — CINEMA */}
      <section className={styles.shot06}>
        <Link href={`/films/${activeFilm.slug}`} className={styles.cinemaLink}>
          {isVideoUrl(filmImage) ? (
            <video
              src={filmImage}
              className={`${styles.cinemaStill} reveal-image cinematic-image`}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={filmImage}
              className={`${styles.cinemaStill} reveal-image cinematic-image`}
              alt={activeFilm.title}
            />
          )}
          <div className={styles.cinemaOverlay}>
            <span className="text-meta">
              FILM / {activeFilm.duration} / {activeFilm.year}
            </span>
          </div>
        </Link>
      </section>

      {/* SHOT 07 — WRITING */}
      <section className={styles.shot07}>
        <Link href={`/writing/${activePoem.slug}`} className={styles.poetryBlock}>
          <p className="text-title drift-up">{activePoem.preview}</p>
          <span className={`${styles.poetryMeta} text-meta`}>
            WRITING / {activePoem.kind} / {activePoem.year}
          </span>
        </Link>
      </section>

      {/* SHOT 08 — PHOTOGRAPHY */}
      <section className={styles.shot08}>
        <div className={styles.contactSheet}>
          <div className={styles.photoLeft}>
            {isVideoUrl(photo1Image) ? (
              <video
                src={photo1Image}
                className={`${styles.photoPlaceholder} reveal-image cinematic-image`}
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                src={photo1Image}
                className={`${styles.photoPlaceholder} reveal-image cinematic-image`}
                alt={photo1Title}
              />
            )}
            <span className="text-meta">{photo1Location} / 02:17</span>
          </div>
          <div className={styles.photoRight}>
            {isVideoUrl(photo2Image) ? (
              <video
                src={photo2Image}
                className={`${styles.photoPlaceholderTall} reveal-image cinematic-image`}
                style={{ animationDelay: '0.2s' }}
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                src={photo2Image}
                className={`${styles.photoPlaceholderTall} reveal-image cinematic-image`}
                style={{ animationDelay: '0.2s' }}
                alt={photo2Title}
              />
            )}
            <span className="text-meta">{photo2Location} / UNKNOWN</span>
          </div>
        </div>
      </section>

      {/* SHOT 09 — NOTES */}
      {activeNotes.length > 0 && (
        <section className={styles.shot09}>
          {activeNotes.map((note, idx) => (
            <Link key={note.slug} href={`/notes/${note.slug}`} className={styles.noteItem}>
              <span className="text-meta">NOTE / {note.title.toUpperCase()}</span>
              <p className="text-title drift-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                {note.body || ''}
              </p>
            </Link>
          ))}
        </section>
      )}

      {/* SHOT 10 — NOT YET */}
      {activeNotYet.length > 0 && (
        <section className={styles.shot10}>
          <div className={styles.notYetLabel}>NOT YET</div>
          <div className={styles.notYetList}>
            {activeNotYet.map((item) => (
              <div key={item.slug} className={styles.notYetItem}>
                <h4 className="text-title" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
                  {item.title.toUpperCase()}
                </h4>
                <span className="text-meta">
                  {item.unfinishedType} / {item.year}
                </span>
                <p className={styles.notYetDesc}>{item.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className={styles.footer}>
        <p className={styles.footerStatement}>that&apos;s about it.</p>
        <div className={styles.footerNav}>
          <a
            href="https://github.com/Yashvir-13"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/yashvir-s-71281228a"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
          >
            LinkedIn
          </a>
          <a href="mailto:yashvir.126@gmail.com" className="text-mono">
            Contact
          </a>
        </div>
      </footer>
    </div>
  );
}
