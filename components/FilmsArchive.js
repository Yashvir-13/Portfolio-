'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { setAmbientBackdrop } from './AmbientBackdrop';
import TactileFrame from './TactileFrame';
import styles from '@/app/films/films.module.css';

export default function FilmsArchive({ films }) {
  useEffect(() => {
    return () => setAmbientBackdrop({ src: null, opacity: 0 });
  }, []);

  return (
    <div
      className={styles.filmList}
      onMouseLeave={() => setAmbientBackdrop({ src: null, opacity: 0 })}
    >
      {films.map((film, index) => (
        <Link
          key={film.slug}
          href={`/films/${film.slug}`}
          className={`${styles.filmItem} fade-in`}
          style={{ animationDelay: `${0.15 + index * 0.08}s` }}
          onMouseEnter={() =>
            film.thumb ? setAmbientBackdrop({ src: film.thumb, opacity: 0.16 }) : null
          }
          onPointerEnter={() =>
            film.thumb ? setAmbientBackdrop({ src: film.thumb, opacity: 0.16 }) : null
          }
          onFocus={() =>
            film.thumb ? setAmbientBackdrop({ src: film.thumb, opacity: 0.16 }) : null
          }
        >
          <TactileFrame className={styles.posterFrame} intensity={3} shift={12}>
            {film.thumb ? (
              <img
                src={film.thumb}
                className={`${styles.posterPlaceholder} cinematic-image`}
                alt={film.title}
              />
            ) : (
              <div className={styles.posterPlaceholder} />
            )}
            <span className={styles.letterboxTop} aria-hidden="true" />
            <span className={styles.letterboxBottom} aria-hidden="true" />
          </TactileFrame>
          <div className={styles.filmInfo}>
            <h2>{film.title}</h2>
            <div className={styles.meta}>
              <span className="text-mono">{film.year}</span>
              <span className="text-mono">{film.duration}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
