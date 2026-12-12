'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import ScatteredPhoto from './ScatteredPhoto';
import styles from './DarkroomProofCluster.module.css';

const SCATTERED_SLOTS = [
  { className: styles.slotA, tilt: -4.5 },
  { className: styles.slotB, tilt: 3 },
  { className: styles.slotC, tilt: -2 },
];

const GATHERED_SLOTS = [
  { className: styles.gatheredA, tilt: -2 },
  { className: styles.gatheredB, tilt: 1.5 },
  { className: styles.gatheredC, tilt: 0 },
];

/**
 * DarkroomProofCluster — Interactive overlapping proof cluster on #000000.
 * Desktop supports dragging prints + [SCATTER / GATHER] layout spring transitions;
 * mobile collapses cleanly to a native CSS scroll-snap deck.
 */
export default function DarkroomProofCluster({ photos = [], onInspectPhoto }) {
  const tableRef = useRef(null);
  const [isGathered, setIsGathered] = useState(false);

  const clusterPhotos = photos.slice(3, 6);
  if (!clusterPhotos.length) return null;

  const slots = isGathered ? GATHERED_SLOTS : SCATTERED_SLOTS;

  return (
    <div data-testid="darkroom-proof-cluster" className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div className={styles.headingGroup}>
          <span className="text-mono">04 / DARKROOM PROOF TABLE</span>
          <span className="text-meta">DRAG PRINTS OR CLICK TO INSPECT</span>
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            data-testid="scatter-gather-toggle"
            className={styles.toggleBtn}
            onClick={() => setIsGathered((prev) => !prev)}
          >
            {isGathered ? '[ SCATTER PRINTS ]' : '[ GATHER DECK ]'}
          </button>
          <Link href="/photography" className={styles.archiveLink} data-cursor="OPEN">
            ALL PHOTOGRAPHS →
          </Link>
        </div>
      </div>

      <div
        ref={tableRef}
        role="region"
        aria-label="Darkroom proofs"
        tabIndex={0}
        className={`${styles.tableSurface} ${isGathered ? styles.tableGathered : ''}`}
      >
        {clusterPhotos.map((photo, idx) => {
          const slot = slots[idx] || slots[0];
          const lighttableIdx = 3 + idx;
          return (
            <div key={photo.id} className={`${styles.slotBase} ${slot.className}`}>
              <ScatteredPhoto
                photo={photo}
                index={lighttableIdx}
                variant="proof"
                constraintsRef={tableRef}
                initialTilt={slot.tilt}
                sizes="(max-width: 768px) 80vw, 28vw"
                onInspect={onInspectPhoto}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
