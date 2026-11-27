'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setAmbientBackdrop } from './AmbientBackdrop';
import TactileFrame from './TactileFrame';
import styles from '@/app/work/page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function isVideoUrl(url) {
  return Boolean(url && url.match(/\.(mp4|webm|ogg)$/i));
}

export default function WorkArchive({ projects }) {
  const listRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !listRef.current) return undefined;

    const ctx = gsap.context(() => {
      const rows = listRef.current.querySelectorAll(`.${styles.projectItem}`);
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0.2, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, listRef);

    return () => {
      ctx.revert();
      setAmbientBackdrop({ src: null, opacity: 0 });
    };
  }, []);

  return (
    <div
      ref={listRef}
      className={styles.projectList}
      onMouseLeave={() => setAmbientBackdrop({ src: null, opacity: 0 })}
    >
      {projects.map((project, index) => (
        <Link
          key={project.slug}
          href={`/work/${project.slug}`}
          data-testid="work-row"
          className={styles.projectItem}
          onMouseEnter={() => setAmbientBackdrop({ src: project.heroImg, opacity: 0.17 })}
          onPointerEnter={() => setAmbientBackdrop({ src: project.heroImg, opacity: 0.17 })}
          onFocus={() => setAmbientBackdrop({ src: project.heroImg, opacity: 0.17 })}
        >
          <div className={styles.itemInfo}>
            <div className={styles.metaRow}>
              <span className={styles.indexNum}>{(index + 1).toString().padStart(2, '0')}</span>
              <span className="text-mono">{project.year}</span>
              <span className={`${styles.category} text-mono`}>{project.category}</span>
              <span
                className={`${styles.statusPill} ${
                  project.isActive ? styles.active : ''
                }`}
              >
                {project.status}
              </span>
            </div>

            <h2 className={styles.itemTitle}>{project.title}</h2>
            <p className={styles.statement}>{project.excerpt}</p>

            {project.stack.length > 0 && (
              <div className={styles.stackList}>
                {project.stack.map((item, idx) => (
                  <span key={idx} className={styles.stackBadge}>
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          <TactileFrame className={styles.previewContainer} intensity={3.5} shift={10}>
            {isVideoUrl(project.heroImg) ? (
              <video
                src={project.heroImg}
                className={styles.previewImage}
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                src={project.heroImg}
                className={styles.previewImage}
                alt={project.title}
                loading="lazy"
              />
            )}
            <div className={styles.arrowHint}>VIEW ARTIFACT →</div>
          </TactileFrame>
        </Link>
      ))}
    </div>
  );
}
