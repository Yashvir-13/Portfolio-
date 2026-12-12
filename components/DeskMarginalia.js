'use client';

import Link from 'next/link';
import DecodeText from './DecodeText';
import ScrubType from './ScrubType';
import styles from './DeskMarginalia.module.css';

/**
 * DeskMarginalia — Beat 5: Compact two-column Notes + Not Yet nocturnal desk
 * followed by the quiet archival footer with clearance above ReelTelemetry.
 */
export default function DeskMarginalia({ activeNotes = [], activeNotYet = [] }) {
  return (
    <section data-shot="5" data-testid="desk-marginalia" className={styles.section}>
      <div className={styles.deskGrid}>
        {/* Left Column: Notes */}
        {activeNotes.length > 0 ? (
          <div className={styles.notesColumn}>
            <div className={styles.colHeader}>
              <span className="text-mono">05 / NOTES</span>
              <Link href="/notes" className={styles.colLink} data-cursor="OPEN">
                ALL NOTES →
              </Link>
            </div>
            <div className={styles.notesList}>
              {activeNotes.map((note) => (
                <Link
                  key={note.slug}
                  href={`/notes/${note.slug}`}
                  className={styles.noteRow}
                  data-cursor="READ"
                >
                  <span className="text-meta">NOTE / {note.title.toUpperCase()}</span>
                  <ScrubType
                    text={note.body || ''}
                    as="p"
                    className={styles.noteText}
                    splitBy="words"
                    start="top 94%"
                    end="top 74%"
                  />
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {/* Right Column: Not Yet */}
        {activeNotYet.length > 0 ? (
          <div className={styles.notYetColumn}>
            <div className={styles.colHeader}>
              <span className="text-mono">NOT YET</span>
              <Link href="/not-yet" className={styles.colLink} data-cursor="OPEN">
                DESK →
              </Link>
            </div>
            <div className={styles.notYetList}>
              {activeNotYet.map((item) => (
                <div key={item.slug} className={styles.notYetItem}>
                  <ScrubType
                    text={item.title.toUpperCase()}
                    as="h3"
                    className={styles.notYetTitle}
                    splitBy="chars"
                    start="top 95%"
                    end="top 76%"
                  />
                  <span className="text-meta">
                    <DecodeText text={`${item.unfinishedType} / ${item.year}`} />
                  </span>
                  {item.excerpt ? <p className={styles.notYetDesc}>{item.excerpt}</p> : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <footer className={styles.footer}>
        <ScrubType
          text="that's about it."
          as="p"
          className={styles.footerStatement}
          splitBy="chars"
          start="top 97%"
          end="clamp(top 82%)"
        />
        <nav aria-label="Footer archive navigation" className={styles.footerNav}>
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
          <Link href="/notes" className="text-mono" data-cursor="OPEN">
            Notes
          </Link>
          <Link href="/not-yet" className="text-mono" data-cursor="OPEN">
            Not Yet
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
          <a
            href="mailto:yashvir.126@gmail.com"
            data-testid="footer-contact-link"
            className="text-mono"
            data-cursor="OPEN"
          >
            Contact
          </a>
        </nav>
      </footer>
    </section>
  );
}
