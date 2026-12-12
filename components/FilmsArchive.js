'use client';

import Link from 'next/link';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import styles from '@/app/films/films.module.css';

export default function FilmsArchive({ films }) {
  return (
    <div className={styles.filmList}>
      {films.map((film, index) => (
        <Link
          key={film.slug}
          href={`/films/${film.slug}`}
          data-cursor="FILM"
          className={`${styles.filmItem} fade-in`}
          style={{ animationDelay: `${0.15 + index * 0.08}s` }}
        >
          <TactileFrame className={styles.posterFrame} intensity={3} shift={12}>
            <ZoomAperture mode={index % 2 === 0 ? 'dolly-in' : 'pullback'}>
              {film.thumb ? (
                <img
                  src={film.thumb}
                  className={`${styles.posterPlaceholder} cinematic-image`}
                  alt={film.title}
                />
              ) : (
                <div className={styles.posterPlaceholder} />
              )}
            </ZoomAperture>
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
