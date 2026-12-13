import styles from './notes.module.css';
import { getPublishedContent } from '@/lib/content.js';
import DecodeText from '@/components/DecodeText';
import NotesStream from '@/components/NotesStream';

export default async function Notes() {
  const rawNotes = await getPublishedContent('note');
  const notes = (rawNotes || []).map((note) => {
    const body = String(note.body || '').trim();
    const firstDot = body.indexOf('.');
    const lead = firstDot > 0 ? body.slice(0, firstDot + 1) : body;
    const rest = firstDot > 0 ? body.slice(firstDot + 1).trim() : '';

    return {
      slug: note.slug,
      title: note.title || 'Note',
      dateLabel: note.date ? note.date.toISOString().split('T')[0] : 'Unknown',
      lead: lead || note.title || '',
      rest,
    };
  });

  return (
    <div className={styles.container}>
      <div className={styles.topMeta}>
        <span className="text-mono fade-in">ARCHIVE / NOTES</span>
        <span className="text-mono fade-in">
          <DecodeText text="02:17" />
        </span>
      </div>

      <NotesStream notes={notes} />
    </div>
  );
}
