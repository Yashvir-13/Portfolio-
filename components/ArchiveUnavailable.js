import Link from 'next/link';
import styles from './ArchiveUnavailable.module.css';

/**
 * Minimal monochrome fallback rendered when live archive queries are temporarily
 * unavailable so public routes degrade cleanly instead of returning HTTP 500.
 */
export default function ArchiveUnavailable({
  section = 'Archive',
  message = 'This section of the archive is temporarily offline while the database reconnects.',
  backHref = '/',
  backLabel = 'Return Home',
}) {
  return (
    <article className={styles.container} data-testid="archive-unavailable">
      <span className={styles.meta}>02:17 AM / {section.toUpperCase()}</span>
      <h1 className={styles.title}>Temporarily quiet.</h1>
      <p className={styles.message}>{message}</p>
      <Link href={backHref} className={styles.link}>
        ← {backLabel}
      </Link>
    </article>
  );
}
