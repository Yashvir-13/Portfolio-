'use client';

import Link from 'next/link';
import SoftLaborFilter from './SoftLaborFilter';
import softStyles from './SoftLabor.module.css';
import styles from '@/app/notes/notes.module.css';

/**
 * NotesStream — Soft Labor editorial note feed: resting entries break into charcoal
 * ink stipple and snap into razor-sharp focus upon pointer hover or keyboard focus.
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
              <span className="text-mono">
                NO. {String(index + 1).padStart(2, '0')} · {note.dateLabel}
              </span>
              <span className={styles.hairline} aria-hidden="true" />
              <span className="text-mono">{note.title}</span>
            </div>
            <h2 className={`${styles.question} ${softStyles.dissolveTitle}`}>{note.lead}</h2>
            {note.rest ? <p className={styles.noteRest}>{note.rest}</p> : null}
            <span className={styles.readMore}>READ NOTE →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
