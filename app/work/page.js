import styles from './page.module.css';
import { getPublishedContent } from '@/lib/content.js';
import KineticLine from '@/components/KineticLine';
import ArchiveUnavailable from '@/components/ArchiveUnavailable';
import WorkArchive from '@/components/WorkArchive';

export const metadata = {
  title: 'Work & Research Systems — Yashvir Singh',
  description:
    'Selected technical systems, academic inquiries, game-theoretic multi-agent simulations, and computational artifacts by Yashvir Singh.',
};

export default async function Work() {
  let rawProjects = [];
  let dbUnavailable = false;

  try {
    rawProjects = await getPublishedContent('project');
  } catch (err) {
    console.warn('Work archive query fallback activated:', err?.message || err);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return (
      <ArchiveUnavailable
        section="Work"
        message="The project archive is temporarily quiet while the database reconnects."
      />
    );
  }

  const projects = rawProjects.map((project) => {
    const year = project.date ? String(new Date(project.date).getFullYear()) : '2026';
    const category = project.metadata?.category || 'Computational System';
    const status = project.metadata?.project_status || 'Archived';
    const stack = Array.isArray(project.metadata?.stack)
      ? project.metadata.stack.slice(0, 5)
      : typeof project.metadata?.technical === 'string'
        ? project.metadata.technical
            .split(',')
            .map((s) => s.trim())
            .slice(0, 5)
        : [];
    const isActive =
      status.toLowerCase().includes('development') ||
      status.toLowerCase().includes('ongoing') ||
      status.toLowerCase().includes('print') ||
      status.toLowerCase().includes('zenodo');

    return {
      slug: project.slug,
      title: project.title,
      excerpt: project.excerpt || '',
      year,
      category,
      status,
      stack,
      isActive,
      heroImg: project.hero_image || '/images/fathom.png',
    };
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerMeta}>
          <span className="text-mono">SECTION 01 / LIVING ARCHIVE</span>
          <span className="text-mono">
            {(projects.length || 0).toString().padStart(2, '0')} ARTIFACTS CATALOGUED
          </span>
        </div>
        <KineticLine as="h1" text="Work" splitBy="chars" immediate className={styles.title} />
        <p className={`${styles.subtitle} text-mono fade-in`} style={{ animationDelay: '0.15s' }}>
          Selected technical architectures, game-theoretic simulations, multi-agent frameworks, and
          computational artifacts.
        </p>
      </header>

      <WorkArchive projects={projects} />
    </div>
  );
}
