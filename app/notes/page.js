import styles from './notes.module.css';
import Link from 'next/link';
import { getPublishedContent } from '@/lib/content.js';
import DecodeText from '@/components/DecodeText';
import SpotlightText from '@/components/SpotlightText';

export default async function Notes() {
  const notes = await getPublishedContent('note');
  return (
    <div className={styles.container}>
      <div className={styles.topMeta}>
        <span className="text-mono fade-in">ARCHIVE / NOTES</span>
        <span className="text-mono fade-in">
          <DecodeText text="02:17" />
        </span>
      </div>

      <div className={styles.notesList}>
        {notes.map((note, index) => {
          const question = note.body ? note.body.split('.')[0] + '.' : '';
          return (
            <Link key={note.slug} href={`/notes/${note.slug}`} data-cursor="READ" className={styles.noteItem}>
              <div
                className={`${styles.meta} fade-in`}
                style={{ animationDelay: `${0.15 + index * 0.08}s` }}
              >
                <DecodeText
                  className="text-mono"
                  text={note.date ? note.date.toISOString().split('T')[0] : 'Unknown'}
                />
                <span className="text-mono">{note.title}</span>
              </div>
              {index === 0 ? (
                <SpotlightText text={question} className={styles.question} />
              ) : (
                <p
                  className={`${styles.question} drift-up`}
                  style={{ animationDelay: `${0.3 + index * 0.08}s` }}
                >
                  {question}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
