'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ArchiveMedia from './ArchiveMedia';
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
 * WorkArchive — True Hemispherical Stacks focal publication index:
 * full-viewport pointer-lit atmospheric scene, fixed-on-scroll left excerpt + stepper
 * controls, and a 2-column ledger where only the focal plane sits razor-sharp while
 * surrounding entries attenuate into progressive Gaussian depth-of-field blur.
 */
export default function WorkArchive({ projects = [] }) {
  const stageRef = useRef(null);
  const gridRef = useRef(null);
  const dossierSlotRef = useRef(null);
  const dossierCardRef = useRef(null);
  const pointerHoveredRef = useRef(false);
  const [filterKey, setFilterKey] = useState('ALL');
  const [activeSlug, setActiveSlug] = useState(null);
  const [fixedStyle, setFixedStyle] = useState(null);

  const counts = getWorkFilterCounts(projects);
  const visibleProjects = filterWorkProjects(projects, filterKey);
  const activeIdx = Math.max(
    0,
    visibleProjects.findIndex((p) => p.slug === activeSlug)
  );
  const activeProject = visibleProjects[activeIdx] || visibleProjects[0] || null;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const updateLayout = () => {
      const isDesktop = window.innerWidth >= 1024;

      // Keep left dossier fixed smoothly below navbar once scrolled past header
      const slot = dossierSlotRef.current;
      const card = dossierCardRef.current;
      const grid = gridRef.current;
      if (isDesktop && slot && card && grid) {
        const slotRect = slot.getBoundingClientRect();
        const gridRect = grid.getBoundingClientRect();
        const cardHeight = card.offsetHeight || 380;
        const navClearance = 136;

        if (slotRect.top <= navClearance) {
          const maxTop = gridRect.bottom - cardHeight;
          const clampedTop = Math.min(navClearance, maxTop);
          setFixedStyle({
            position: 'fixed',
            top: `${clampedTop}px`,
            left: `${slotRect.left}px`,
            width: `${slotRect.width}px`,
          });
        } else {
          setFixedStyle(null);
        }
      } else {
        setFixedStyle(null);
      }

      // Sweep optical focal plane naturally on scroll unless hovering a specific row
      if (!pointerHoveredRef.current) {
        const rows = stage.querySelectorAll('[data-work-slug]');
        if (!rows.length) return;
        const targetY = window.innerHeight * 0.46;
        let bestSlug = null;
        let bestDist = Infinity;
        rows.forEach((row) => {
          const rect = row.getBoundingClientRect();
          const center = rect.top + rect.height * 0.5;
          const dist = Math.abs(center - targetY);
          if (dist < bestDist) {
            bestDist = dist;
            bestSlug = row.getAttribute('data-work-slug');
          }
        });
        if (bestSlug) setActiveSlug(bestSlug);
      }
    };

    updateLayout();
    window.addEventListener('scroll', updateLayout, { passive: true });
    window.addEventListener('resize', updateLayout, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateLayout);
      window.removeEventListener('resize', updateLayout);
    };
  }, [filterKey, visibleProjects.length]);

  const handleStep = (delta) => {
    if (!visibleProjects.length) return;
    const nextIdx = (activeIdx + delta + visibleProjects.length) % visibleProjects.length;
    const nextProject = visibleProjects[nextIdx];
    if (!nextProject) return;
    setActiveSlug(nextProject.slug);
    const el = stageRef.current?.querySelector(`[data-work-slug="${nextProject.slug}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handlePointerMove = (event) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const xPct = (((event.clientX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(2);
    const yPct = (((event.clientY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(2);
    stage.style.setProperty('--mx', `${xPct}%`);
    stage.style.setProperty('--my', `${yPct}%`);
  };

  return (
    <div
      ref={stageRef}
      className={styles.archiveWrap}
      onPointerMove={handlePointerMove}
    >
      {/* Pointer-lit atmospheric background scene (no ambient-backdrop testid) */}
      {activeProject?.heroImg ? (
        <div className={styles.hemiScene} aria-hidden="true">
          <ArchiveMedia
            key={activeProject.heroImg}
            src={activeProject.heroImg}
            alt=""
            className={styles.hemiSceneMedia}
            sizes="100vw"
          />
          <div className={styles.hemiSpotlight} />
        </div>
      ) : null}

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

      <div ref={gridRef} className={styles.hemisphericalStage}>
        {activeProject ? (
          <aside ref={dossierSlotRef} className={styles.dossierColumn} aria-label="Active project dossier">
            <div
              ref={dossierCardRef}
              className={styles.dossierSticky}
              style={fixedStyle || undefined}
            >
              <div className={styles.dossierHeader}>
                <span className="text-meta">
                  {(activeIdx + 1).toString().padStart(2, '0')} /{' '}
                  {visibleProjects.length.toString().padStart(2, '0')} · {activeProject.year}
                </span>
                <span className={`${styles.statusPill} ${activeProject.isActive ? styles.active : ''}`}>
                  {activeProject.status}
                </span>
              </div>

              <div className={styles.previewContainer}>
                <ArchiveMedia
                  src={activeProject.heroImg}
                  alt={activeProject.title}
                  className={styles.previewImage}
                  sizes="24vw"
                />
              </div>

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

              <div className={styles.dossierActions}>
                <Link
                  href={`/work/${activeProject.slug}`}
                  className={styles.readMorePill}
                  data-cursor="OPEN"
                >
                  READ MORE
                </Link>

                <div className={styles.stepperGroup}>
                  <button
                    type="button"
                    aria-label="Focus previous project"
                    className={styles.stepBtn}
                    onClick={() => handleStep(-1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Focus next project"
                    className={styles.stepBtn}
                    onClick={() => handleStep(1)}
                  >
                    ↓
                  </button>
                </div>
              </div>
            </div>
          </aside>
        ) : null}

        <div
          className={styles.projectList}
          onMouseEnter={() => {
            pointerHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            pointerHoveredRef.current = false;
          }}
        >
          {visibleProjects.map((project, index) => {
            const dist = Math.abs(index - activeIdx);
            const dof = getDepthOfFieldStyle(dist);
            const blurPx = dist === 0 ? 0 : Math.min(6.4, dist * 1.75);
            const isFocal = activeProject?.slug === project.slug;

            return (
              <Link
                key={project.slug}
                href={`/work/${project.slug}`}
                data-work-slug={project.slug}
                data-testid="work-row"
                data-cursor="OPEN"
                data-active={isFocal ? 'true' : 'false'}
                className={styles.projectItem}
                style={{
                  opacity: isFocal ? 1 : Math.max(0.2, dof.opacity - dist * 0.08),
                  transform: `scale(${dof.scale})`,
                  filter: `blur(${blurPx.toFixed(2)}px)`,
                }}
                onMouseEnter={() => setActiveSlug(project.slug)}
                onFocus={() => setActiveSlug(project.slug)}
              >
                <div className={styles.hemiDomainCol}>
                  <span className={styles.accentDot} aria-hidden="true" />
                  <span className={styles.hemiDomainText}>{project.category}</span>
                </div>

                <div className={styles.hemiTitleCol}>
                  <h2 className={styles.itemTitle}>{project.title}</h2>
                  <span className={styles.hemiYearTag}>
                    {project.year} · {project.status}
                  </span>
                </div>

                {/* Inline fallback visible only on tablet/mobile (<= 1023px) */}
                <div className={styles.mobileVisual}>
                  <p className={styles.mobileExcerpt}>{project.excerpt}</p>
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
      </div>
    </div>
  );
}
