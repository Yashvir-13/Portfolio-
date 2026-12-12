import styles from './notYet.module.css';
import { getPublishedContent } from '@/lib/content.js';
import DecodeText from '@/components/DecodeText';
import KineticLine from '@/components/KineticLine';

export default async function NotYet() {
  const notYet = await getPublishedContent('unfinished');

  const now = new Date();
  const timeString = `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  return (
    <div className={styles.container}>
      <div className={styles.topMeta}>
        <span className="text-mono fade-in">ARCHIVE / NOT YET</span>
        <span className="text-mono fade-in">
          <DecodeText text={timeString} />
        </span>
      </div>

      <header className={styles.header}>
        <KineticLine as="h1" text="NOT YET" splitBy="chars" immediate className="text-title" />
      </header>

      <ul className={styles.list}>
        {notYet.map((item, index) => (
          <li key={item.slug} className={styles.item}>
            <h2
              className={`${styles.title} fade-in`}
              style={{ animationDelay: `${0.15 + index * 0.08}s` }}
            >
              {item.title}
            </h2>
            <div
              className={`${styles.meta} fade-in`}
              style={{ animationDelay: `${0.3 + index * 0.08}s` }}
            >
              <DecodeText
                className="text-mono"
                text={`${item.metadata?.unfinished_type || 'Unknown'} / ${
                  item.date ? item.date.getFullYear() : 'Unknown'
                }`}
              />
            </div>
            <p
              className={`${styles.description} drift-up`}
              style={{ animationDelay: `${0.45 + index * 0.08}s` }}
            >
              {item.excerpt}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
