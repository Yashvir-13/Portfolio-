import styles from './note.module.css';
import { getContentBySlug } from '@/lib/content.js';
import { notFound } from 'next/navigation';
import ArchiveUnavailable from '@/components/ArchiveUnavailable';

export default async function NoteDetail({ params }) {
  const { slug } = await params;
  let note = null;
  try {
    note = await getContentBySlug(slug, 'note');
  } catch (err) {
    console.warn('Note detail query fallback activated:', err?.message || err);
    return (
      <ArchiveUnavailable
        section="Notes"
        message="This note is temporarily quiet while the database reconnects."
        backHref="/notes"
        backLabel="Return to Notes"
      />
    );
  }

  if (!note) {
    notFound();
  }

  return (
    <article className={styles.container}>
      <header className={styles.header}>
        <div className={styles.meta}>
          <span className="text-mono">{note.date ? note.date.toISOString().split('T')[0] : 'Unknown'}</span>
        </div>
        <h1 className="text-title fade-in">{note.title}</h1>
      </header>

      <div className={`${styles.content} fade-in`} style={{ animationDelay: '0.2s' }}>
        {(note.body || '').split('\n').map((line, i) => (
          <p key={i} className={line.trim() === '' ? styles.emptyLine : ''}>
            {line}
          </p>
        ))}
      </div>
    </article>
  );
}
