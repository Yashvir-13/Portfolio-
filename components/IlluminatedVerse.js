'use client';

import Link from 'next/link';
import DarkroomLens3D from './DarkroomLens3D';
import ScrubType from './ScrubType';
import styles from './IlluminatedVerse.module.css';

/**
 * IlluminatedVerse — Scroll-only manuscript centerpiece.
 * Renders the primary poem/fragment with line-by-line tungsten filament write-in
 * paired asymmetrically with a 3D emerging darkroom photograph. Additional returned
 * writings follow cleanly on scroll with zero tab clicks required.
 */
export default function IlluminatedVerse({ writings = [], proofPhoto, onInspectPhoto }) {
  if (!writings.length) return null;
  const primary = writings[0];
  const secondary = writings.slice(1, 3);

  return (
    <div data-testid="illuminated-verse" className={styles.stage}>
      <div className={styles.primaryGrid}>
        <article className={styles.manuscriptCol}>
          <div className={styles.headerRow}>
            <span className="text-mono">
              WRITING / {primary.kind} / {primary.year}
            </span>
          </div>

          <ScrubType
            text={primary.preview}
            as="p"
            className={styles.verseText}
            splitBy="chars"
            start="top 88%"
            end="center 48%"
          />

          <div className={styles.verseFooter}>
            <span className={styles.verseTitle}>{primary.title}</span>
            <Link href={`/writing/${primary.slug}`} className={styles.readLink} data-cursor="READ">
              READ MANUSCRIPT →
            </Link>
          </div>
        </article>

        {proofPhoto ? (
          <div className={styles.floatingProofSlot}>
            <DarkroomLens3D
              photo={proofPhoto}
              index={2}
              lean="left"
              aspect="tall"
              sizes="(max-width: 768px) 84vw, 30vw"
              onInspect={onInspectPhoto}
            />
          </div>
        ) : null}
      </div>

      {secondary.length > 0 ? (
        <div className={styles.secondaryList}>
          {secondary.map((piece, idx) => (
            <article
              key={piece.slug}
              className={`${styles.secondaryItem} ${idx % 2 === 1 ? styles.secondaryRight : ''}`}
            >
              <span className="text-meta">
                {piece.kind} / {piece.year}
              </span>
              <ScrubType
                text={piece.preview}
                as="p"
                className={styles.secondaryText}
                splitBy="words"
                start="top 90%"
                end="center 56%"
              />
              <Link
                href={`/writing/${piece.slug}`}
                className={styles.readLink}
                data-cursor="READ"
              >
                {piece.title.toUpperCase()} →
              </Link>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
