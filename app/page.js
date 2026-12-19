import HomeShowcase from '@/components/HomeShowcase';
import { getPublishedContent, getPublishedContentMultiType } from '@/lib/content.js';
import { buildHomeData } from '@/lib/homeData.js';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.yashvirafterhours.me';

export default async function Home() {
  let projects = [];
  let films = [];
  let writings = [];
  let photos = [];
  let notes = [];
  let notYet = [];

  const results = await Promise.allSettled([
    getPublishedContent('project', { limit: 25 }),
    getPublishedContent('film', { limit: 1 }),
    getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 5, includeBody: true }),
    getPublishedContent('photograph', { limit: 6 }),
    getPublishedContent('note', { limit: 2 }),
    getPublishedContent('unfinished', { limit: 2 }),
  ]);

  const labels = ['projects', 'films', 'writings', 'photos', 'notes', 'notYet'];
  const unpack = (idx) => {
    const entry = results[idx];
    if (entry.status === 'fulfilled') return entry.value || [];
    console.warn(`Home ${labels[idx]} query fallback activated:`, entry.reason?.message || entry.reason);
    return [];
  };

  projects = unpack(0);
  films = unpack(1);
  writings = unpack(2);
  photos = unpack(3);
  notes = unpack(4);
  notYet = unpack(5);

  const {
    featuredProjects,
    activeFilm,
    featuredWritings,
    featuredPhotos,
    activeNotes,
    activeNotYet,
  } = buildHomeData({ projects, films, writings, photos, notes, notYet });

  const primaryWriting = featuredWritings[0];

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/#home`,
    url: `${SITE_URL}/`,
    name: 'Yashvir Singh — Software, Films, Photography & Writing',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#person` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [
        ...featuredProjects.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'CreativeWork',
            name: p.title,
            description: p.excerpt,
            url: `${SITE_URL}/work/${p.slug}`,
          },
        })),
        {
          '@type': 'ListItem',
          position: featuredProjects.length + 1,
          item: {
            '@type': 'Movie',
            name: activeFilm.title,
            url: `${SITE_URL}/films/${activeFilm.slug}`,
          },
        },
        ...(primaryWriting
          ? [
              {
                '@type': 'ListItem',
                position: featuredProjects.length + 2,
                item: {
                  '@type': 'CreativeWork',
                  name: primaryWriting.title,
                  url: `${SITE_URL}/writing/${primaryWriting.slug}`,
                },
              },
            ]
          : []),
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <HomeShowcase
        featuredProjects={featuredProjects}
        activeFilm={activeFilm}
        featuredWritings={featuredWritings}
        featuredPhotos={featuredPhotos}
        activeNotes={activeNotes}
        activeNotYet={activeNotYet}
      />
    </>
  );
}
