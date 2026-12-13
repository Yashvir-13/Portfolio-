'use client';

import Link from 'next/link';
import SoftLaborFilter from './SoftLaborFilter';
import SpotlightText from './SpotlightText';
import softStyles from './SoftLabor.module.css';
import styles from '@/app/notes/notes.module.css';

/**
 * NotesStream — Unified nocturnal thought stream with Soft Labor dissolve-to-crisp
 * focus on every entry and continuous timestamped hairlines.
 */
export default function NotesStream({ notes = [] }) {
  return (
    <>
      <SoftLaborFilter />
      <div className={styles.notesList}>
        {notes.map((note, index) => (
          <Link
            key={note.slug}
            href={`/notes/${note.slug}`}
            data-cursor="READ"
            data-testid="note-row"
            className={`${styles.noteItem} ${softStyles.dissolveTrigger}`}
          >
            <div className={styles.meta}>
              <span className={styles.accentDot} aria-hidden="true" />
              <span className="text-mono">{note.dateLabel}</span>
              <span className="text-mono">{note.title}</span>
              <span className={styles.hairline} aria-hidden="true" />
            </div>
            <SpotlightText
              text={note.lead}
              className={`${styles.question} ${softStyles.dissolveTitle}`}
            />
            {note.rest ? <p className={styles.noteRest}>{note.rest}</p> : null}
          </Link>
        ))}
      </div>
    </>
  );
}
