import styles from './films.module.css';
import { getPublishedContent } from '@/lib/content.js';
import FilmsArchive from '@/components/FilmsArchive';

function getThumbnail(url) {
  if (!url) return '';
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
  );
  if (ytMatch) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
  }
  return url;
}

export default async function Films() {
  const rawFilms = await getPublishedContent('film');
  const films = rawFilms.map((film) => ({
    slug: film.slug,
    title: film.title,
    year: film.date ? String(film.date.getFullYear()) : 'Unknown',
    duration: film.metadata?.duration || '',
    thumb: getThumbnail(film.hero_image || film.thumbnail || film.canonical_url),
  }));

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className="text-title fade-in">Films</h1>
      </header>

      <FilmsArchive films={films} />
    </div>
  );
}
