import styles from './photography.module.css';
import { getPublishedContent } from '@/lib/content.js';
import ArchiveUnavailable from '@/components/ArchiveUnavailable';
import PhotographyGallery from '@/components/PhotographyGallery';

export default async function Photography() {
  let rawPhotography = [];
  let dbUnavailable = false;

  try {
    rawPhotography = await getPublishedContent('photograph');
  } catch (err) {
    console.warn('Photography archive query fallback activated:', err?.message || err);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return (
      <ArchiveUnavailable
        section="Photography"
        message="The contact sheets are temporarily quiet while the database reconnects."
      />
    );
  }
  const photos = rawPhotography.map((photo) => ({
    id: photo.id,
    title: photo.title || 'Archive photograph',
    hero_image: photo.hero_image || '',
    location: photo.metadata?.location || 'Unknown',
    year: photo.date ? String(photo.date.getFullYear()) : 'Unknown',
    excerpt: photo.excerpt || '',
  }));

  return (
    <div className={styles.container}>
      <div className={styles.topMeta}>
        <span className="text-mono fade-in">ARCHIVE / PHOTOGRAPHY</span>
        <span className="text-mono fade-in">02:17</span>
      </div>

      <PhotographyGallery photos={photos} />
    </div>
  );
}
