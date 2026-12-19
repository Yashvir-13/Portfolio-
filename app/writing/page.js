import styles from './writing.module.css';
import { getPublishedContentMultiType } from '@/lib/content.js';
import { formatWritingEntry } from '@/lib/writingFormat.js';
import KineticLine from '@/components/KineticLine';
import ArchiveUnavailable from '@/components/ArchiveUnavailable';
import WritingIndex from '@/components/WritingIndex';

export default async function Writing() {
  let rawWriting = [];
  let dbUnavailable = false;

  try {
    rawWriting = await getPublishedContentMultiType(['poem', 'fragment', 'essay'], {
      limit: 100,
      includeBody: true,
    });
  } catch (err) {
    console.warn('Writing archive query fallback activated:', err?.message || err);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return (
      <ArchiveUnavailable
        section="Writing"
        message="The manuscripts are temporarily quiet while the database reconnects."
      />
    );
  }
  const items = (rawWriting || []).map(formatWritingEntry);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.topMeta}>
          <span className="text-mono">ARCHIVE / WRITING</span>
          <span className="text-mono">
            {String(items.length).padStart(2, '0')} MANUSCRIPTS CATALOGUED
          </span>
        </div>
        <KineticLine as="h1" text="Writing" splitBy="chars" immediate className="text-title" />
      </header>

      <WritingIndex items={items} />
    </div>
  );
}
