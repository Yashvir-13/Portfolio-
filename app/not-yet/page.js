import styles from './notYet.module.css';
import { getPublishedContent } from '@/lib/content.js';
import DecodeText from '@/components/DecodeText';
import KineticLine from '@/components/KineticLine';
import ArchiveUnavailable from '@/components/ArchiveUnavailable';
import SoftLaborFilter from '@/components/SoftLaborFilter';
import softStyles from '@/components/SoftLabor.module.css';

export default async function NotYet() {
  let notYet = [];
  let dbUnavailable = false;

  try {
    notYet = await getPublishedContent('unfinished');
  } catch (err) {
    console.warn('Not-yet archive query fallback activated:', err?.message || err);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return (
      <ArchiveUnavailable
        section="Not Yet"
        message="The workbench index is temporarily quiet while the database reconnects."
      />
    );
  }

  const now = new Date();
  const timeString = `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  return (
    <div className={styles.container}>
      <SoftLaborFilter />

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
          <li
            key={item.slug}
            tabIndex={0}
            className={`${styles.item} ${softStyles.dissolveTrigger}`}
          >
            <div className={styles.itemHeader}>
              <span className={styles.accentDot} aria-hidden="true" />
              <span className="text-mono">NO. {String(index + 1).padStart(2, '0')}</span>
              <span className={styles.hairline} aria-hidden="true" />
              <div className={styles.meta}>
                <DecodeText
                  className="text-mono"
                  text={`${item.metadata?.unfinished_type || 'DRAFT'} / ${
                    item.date ? item.date.getFullYear() : '2026'
                  }`}
                />
              </div>
            </div>
            <h2 className={`${styles.title} ${softStyles.dissolveTitle}`}>{item.title}</h2>
            {item.excerpt ? <p className={styles.description}>{item.excerpt}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
