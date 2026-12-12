'use client';

import Link from 'next/link';
import DarkroomLens3D from './DarkroomLens3D';
import styles from './DarkroomRibbonStrip.module.css';

const RIBBON_LAYOUT = [
  { lean: 'left', aspect: 'wide', slotClass: styles.slotLeft },
  { lean: 'right', aspect: 'tall', slotClass: styles.slotRightStagger },
  { lean: 'left', aspect: 'portrait', slotClass: styles.slotCenter },
];

/**
 * DarkroomRibbonStrip — Scroll-driven 2-column staggered 3D photography ribbon.
 * Photographs materialize out of #000000 darkness with opposing skew and vertical
 * lens stretch as the user scrolls—zero required clicks or toggles.
 */
export default function DarkroomRibbonStrip({ photos = [], onInspectPhoto }) {
  const ribbonPhotos = photos.slice(3, 6);
  if (!ribbonPhotos.length) return null;

  return (
    <div data-testid="darkroom-ribbon-strip" className={styles.wrapper}>
      <div className={styles.headerRow}>
        <span className="text-mono">04 / DARKROOM STILLS</span>
        <Link href="/photography" className={styles.archiveLink} data-cursor="OPEN">
          ALL PHOTOGRAPHS →
        </Link>
      </div>

      <div className={styles.ribbonGrid}>
        {ribbonPhotos.map((photo, idx) => {
          const layout = RIBBON_LAYOUT[idx % RIBBON_LAYOUT.length];
          return (
            <div key={photo.id} className={layout.slotClass}>
              <DarkroomLens3D
                photo={photo}
                index={3 + idx}
                lean={layout.lean}
                aspect={layout.aspect}
                sizes="(max-width: 768px) 88vw, 40vw"
                onInspect={onInspectPhoto}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
