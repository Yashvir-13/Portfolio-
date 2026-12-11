import styles from './writing.module.css';
import Link from 'next/link';
import { getPublishedContentMultiType } from '@/lib/content.js';
import KineticLine from '@/components/KineticLine';

export default async function Writing() {
  const writing = await getPublishedContentMultiType(['poem', 'fragment', 'essay']);
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <KineticLine as="h1" text="Writing" splitBy="chars" immediate className="text-title" />
      </header>

      <div className={styles.writingList}>
        {writing.map((piece, index) => (
          <Link
            key={piece.slug}
            href={`/writing/${piece.slug}`}
            data-cursor="READ"
            className={`${styles.writingItem} fade-in`}
            style={{ animationDelay: `${0.15 + index * 0.08}s` }}
          >
            <div className={styles.meta}>
              <span className="text-mono">{piece.date ? piece.date.getFullYear() : 'Unknown'}</span>
              <span className="text-mono">{piece.type}</span>
            </div>
            <h2>{piece.title}</h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
