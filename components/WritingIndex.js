'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ArchiveMedia from './ArchiveMedia';
import SoftLaborFilter from './SoftLaborFilter';
import { filterWritingsByForm, getWritingFormCounts } from '@/lib/writingFormat';
import softStyles from './SoftLabor.module.css';
import styles from './WritingIndex.module.css';

const FORM_TABS = [
  { key: 'ALL', label: 'ALL' },
  { key: 'POEM', label: 'POEMS' },
  { key: 'ESSAY', label: 'ESSAYS' },
  { key: 'FRAGMENT', label: 'FRAGMENTS' },
];

/**
 * WritingIndex — Soft Labor dissolved-to-crisp editorial ledger with form filtering
 * and a fixed-on-scroll desktop stanza/pull-quote preview stage.
 */
export default function WritingIndex({ items = [] }) {
  const splitRef = useRef(null);
  const slotRef = useRef(null);
  const cardRef = useRef(null);
  const [formFilter, setFormFilter] = useState('ALL');
  const [activeKey, setActiveKey] = useState(null);
  const [fixedStyle, setFixedStyle] = useState(null);

  const counts = getWritingFormCounts(items);
  const visibleItems = filterWritingsByForm(items, formFilter);

  const resolvedActive =
    visibleItems.find((item, idx) => `${item.slug}-${item.kind}-${idx}` === activeKey) ||
    visibleItems[0] ||
    null;

  const isPoem =
    resolvedActive?.kind === 'POEM' &&
    Array.isArray(resolvedActive?.stanzaLines) &&
    resolvedActive.stanzaLines.length > 0;
  const previewQuote = resolvedActive?.pullQuote || resolvedActive?.preview || '';

  useEffect(() => {
    const updateDock = () => {
      const slot = slotRef.current;
      const card = cardRef.current;
      const split = splitRef.current;
      if (window.innerWidth >= 1024 && slot && card && split) {
        const slotRect = slot.getBoundingClientRect();
        const splitRect = split.getBoundingClientRect();
        const cardHeight = card.offsetHeight || 340;
        const navClearance = 136;

        if (slotRect.top <= navClearance) {
          const maxTop = splitRect.bottom - cardHeight;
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
    };

    updateDock();
    window.addEventListener('scroll', updateDock, { passive: true });
    window.addEventListener('resize', updateDock, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateDock);
      window.removeEventListener('resize', updateDock);
    };
  }, [formFilter, visibleItems.length, resolvedActive?.slug]);

  return (
    <div className={styles.wrap}>
      <SoftLaborFilter />

      <div className={styles.filterBar} role="tablist" aria-label="Filter writings by form">
        {FORM_TABS.map((tab) => {
          const count = counts[tab.key] || 0;
          if (tab.key !== 'ALL' && count === 0) return null;
          const isSelected = formFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`writing-filter-${tab.key.toLowerCase()}`}
              className={`${styles.filterBtn} ${isSelected ? styles.filterActive : ''}`}
              onClick={() => {
                setFormFilter(tab.key);
                setActiveKey(null);
              }}
            >
              <span>{tab.label}</span>
              <span className={styles.filterCount}>[{String(count).padStart(2, '0')}]</span>
            </button>
          );
        })}
      </div>

      <div ref={splitRef} className={styles.splitStage}>
        <div className={styles.ledger}>
          {visibleItems.map((piece, index) => {
            const itemKey = `${piece.slug}-${piece.kind}-${index}`;
            const isActive =
              resolvedActive &&
              resolvedActive.slug === piece.slug &&
              resolvedActive.kind === piece.kind;

            return (
              <Link
                key={itemKey}
                href={`/writing/${piece.slug}`}
                data-cursor="READ"
                data-testid="writing-row"
                data-active={isActive ? 'true' : 'false'}
                className={`${styles.row} ${softStyles.dissolveTrigger}`}
                onMouseEnter={() => setActiveKey(itemKey)}
                onFocus={() => setActiveKey(itemKey)}
              >
                <div className={styles.rowMeta}>
                  <span className={styles.dot} aria-hidden="true" />
                  <span className="text-mono">
                    {String(index + 1).padStart(2, '0')} · {piece.year} · {piece.kind}
                  </span>
                </div>
                <h2 className={`${styles.rowTitle} ${softStyles.dissolveTitle}`}>{piece.title}</h2>
                <p className={styles.mobileExcerpt}>
                  {piece.kind === 'POEM' && piece.stanzaLines?.length
                    ? piece.stanzaLines.slice(0, 2).join(' / ')
                    : piece.pullQuote || piece.preview}
                </p>
              </Link>
            );
          })}
        </div>

        {resolvedActive ? (
          <aside ref={slotRef} className={styles.previewColumn} aria-label="Active manuscript preview">
            <div
              ref={cardRef}
              className={styles.previewSticky}
              style={fixedStyle || undefined}
            >
              {resolvedActive.backdropImage ? (
                <div className={styles.backdropWrap} aria-hidden="true">
                  <ArchiveMedia
                    src={resolvedActive.backdropImage}
                    alt=""
                    className={styles.backdropMedia}
                    sizes="36vw"
                  />
                </div>
              ) : null}

              <div className={styles.previewInner}>
                <div className={styles.previewHeader}>
                  <span className="text-meta">
                    {resolvedActive.kind} / {resolvedActive.year}
                  </span>
                  <span className={styles.previewRule} aria-hidden="true" />
                </div>

                <h3 className={styles.previewTitle}>{resolvedActive.title}</h3>

                {isPoem ? (
                  <div className={styles.stanzaBlock}>
                    {resolvedActive.stanzaLines.map((line, i) => (
                      <p key={i} className={styles.stanzaLine}>
                        {line}
                      </p>
                    ))}
                  </div>
                ) : previewQuote ? (
                  <p className={styles.pullQuote}>{previewQuote}</p>
                ) : null}

                <Link
                  href={`/writing/${resolvedActive.slug}`}
                  className={styles.readAction}
                  data-cursor="READ"
                >
                  READ MANUSCRIPT →
                </Link>
              </div>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
