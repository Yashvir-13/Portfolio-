'use client';

import { useState } from 'react';
import Link from 'next/link';
import ArchiveMedia from './ArchiveMedia';
import TactileFrame from './TactileFrame';
import ZoomAperture from './ZoomAperture';
import {
  filterWorkProjects,
  getDepthOfFieldStyle,
  getWorkFilterCounts,
} from '@/lib/workFilter';
import styles from '@/app/work/page.module.css';

const WORK_TABS = [
  { key: 'ALL', label: 'ALL' },
  { key: 'RESEARCH', label: 'AI / RESEARCH' },
  { key: 'SYSTEMS', label: 'SYSTEMS' },
  { key: 'ACTIVE', label: 'ACTIVE' },
];

/**
 * WorkArchive — Hemispherical Stacks depth-of-field index paired with a sticky
 * right-hand Artifact Dossier on desktop, collapsing cleanly on tablet/mobile.
 */
export default function WorkArchive({ projects = [] }) {
  const [filterKey, setFilterKey] = useState('ALL');
  const [activeSlug, setActiveSlug] = useState(null);

  const counts = getWorkFilterCounts(projects);
  const visibleProjects = filterWorkProjects(projects, filterKey);
  const activeIdx = Math.max(
    0,
    visibleProjects.findIndex((p) => p.slug === activeSlug)
  );
  const activeProject = visibleProjects[activeIdx] || visibleProjects[0] || null;

  return (
    <div className={styles.archiveWrap}>
      <div className={styles.filterBar} role="tablist" aria-label="Filter projects by domain">
        {WORK_TABS.map((tab) => {
          const count = counts[tab.key] || 0;
          if (tab.key !== 'ALL' && count === 0) return null;
          const isSelected = filterKey === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`work-filter-${tab.key.toLowerCase()}`}
              className={`${styles.filterBtn} ${isSelected ? styles.filterActive : ''}`}
              onClick={() => {
                setFilterKey(tab.key);
                setActiveSlug(null);
              }}
            >
              <span>{tab.label}</span>
              <span className={styles.filterCount}>[{String(count).padStart(2, '0')}]</span>
            </button>
          );
        })}
      </div>

      <div className={styles.hemisphericalStage}>
        <div className={styles.projectList}>
          {visibleProjects.map((project, index) => {
            const dof = getDepthOfFieldStyle(index - activeIdx);
            const isFocal = activeProject?.slug === project.slug;

            return (
              <Link
                key={project.slug}
                href={`/work/${project.slug}`}
                data-testid="work-row"
                data-cursor="OPEN"
                data-active={isFocal ? 'true' : 'false'}
                className={styles.projectItem}
                style={{
                  opacity: dof.opacity,
                  transform: `scale(${dof.scale})`,
                }}
                onMouseEnter={() => setActiveSlug(project.slug)}
                onFocus={() => setActiveSlug(project.slug)}
              >
                <div className={styles.itemInfo}>
                  <div className={styles.metaRow}>
                    <span className={styles.accentDot} aria-hidden="true" />
                    <span className={styles.indexNum}>
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                    <span className="text-mono">{project.year}</span>
                    <span className={`${styles.category} text-mono`}>{project.category}</span>
                    <span className={`${styles.statusPill} ${project.isActive ? styles.active : ''}`}>
                      {project.status}
                    </span>
                  </div>

                  <h2 className={styles.itemTitle}>{project.title}</h2>
                  <p className={styles.mobileExcerpt}>{project.excerpt}</p>
                </div>

                {/* Inline visual fallback shown only below desktop (<= 1023px) */}
                <div className={styles.mobileVisual}>
                  <div className={styles.previewContainer}>
                    <ArchiveMedia
                      src={project.heroImg}
                      alt={project.title}
                      className={styles.previewImage}
                      sizes="(max-width: 768px) 92vw, 72vw"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {activeProject ? (
          <aside className={styles.dossierColumn} aria-label="Active project dossier">
            <div className={styles.dossierSticky}>
              <div className={styles.dossierHeader}>
                <span className="text-meta">
                  {(activeIdx + 1).toString().padStart(2, '0')} /{' '}
                  {visibleProjects.length.toString().padStart(2, '0')} ·{' '}
                  {activeProject.category.toUpperCase()}
                </span>
                <span className={`${styles.statusPill} ${activeProject.isActive ? styles.active : ''}`}>
                  {activeProject.status}
                </span>
              </div>

              <TactileFrame className={styles.previewContainer} intensity={3.2} shift={10}>
                <ZoomAperture mode="dolly-in">
                  <ArchiveMedia
                    src={activeProject.heroImg}
                    alt={activeProject.title}
                    className={styles.previewImage}
                    sizes="38vw"
                  />
                </ZoomAperture>
              </TactileFrame>

              <p className={styles.statement}>{activeProject.excerpt}</p>

              {activeProject.stack.length > 0 ? (
                <div className={styles.stackList}>
                  {activeProject.stack.map((item, idx) => (
                    <span key={idx} className={styles.stackBadge}>
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}

              <Link
                href={`/work/${activeProject.slug}`}
                className={styles.dossierLink}
                data-cursor="OPEN"
              >
                OPEN MONOGRAPH →
              </Link>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
