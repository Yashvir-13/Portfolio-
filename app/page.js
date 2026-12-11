import HomeShowcase from '@/components/HomeShowcase';
import { getPublishedContent, getPublishedContentMultiType } from '@/lib/content.js';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.yashvirafterhours.me';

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

const FALLBACK_PROJECTS = [
  {
    slug: 'sonus',
    title: 'Sonus',
    excerpt: 'An audio-driven large language architecture built around sound and intent.',
    hero_image: '/images/sonus.jpg',
    metadata: { category: 'Audio / LLM System' },
    date: '2026-01-01',
  },
  {
    slug: 'sira',
    title: 'SIRA',
    excerpt: 'Structured inquiry and reasoning architecture designed for deliberate synthesis.',
    hero_image: '/images/asteria.jpg',
    metadata: { category: 'Reasoning / System' },
    date: '2026-01-01',
  },
  {
    slug: 'fathom',
    title: 'Fathom',
    excerpt: 'An epistemically constrained conversational agent exploring cognitive modeling.',
    hero_image: '/images/fathom.png',
    metadata: { category: 'Cognitive Modeling' },
    date: '2026-01-01',
  },
  {
    slug: 'multiagent-llm',
    title: 'Multi-Agent LLM',
    excerpt: 'Emergent coordination and diversity dynamics across interacting language agents.',
    hero_image: '/images/multiagent-llm.jpg',
    metadata: { category: 'Multi-Agent Research' },
    date: '2026-01-01',
  },
];

function selectFeaturedProjects(projects) {
  const matchers = [
    (p) => `${p.slug} ${p.title}`.toLowerCase().includes('sonus'),
    (p) => `${p.slug} ${p.title}`.toLowerCase().includes('sira'),
    (p) => `${p.slug} ${p.title}`.toLowerCase().includes('fathom'),
    (p) => {
      const hay = `${p.slug} ${p.title}`.toLowerCase();
      return hay.includes('multi') || hay.includes('swarm') || hay.includes('agent') || hay.includes('llm');
    },
  ];

  const picked = [];
  const usedSlugs = new Set();

  for (let i = 0; i < matchers.length; i++) {
    const found = projects.find((p) => !usedSlugs.has(p.slug) && matchers[i](p));
    if (found) {
      usedSlugs.add(found.slug);
      picked.push(found);
    } else {
      const nextFallback = projects.find((p) => !usedSlugs.has(p.slug));
      if (nextFallback) {
        usedSlugs.add(nextFallback.slug);
        picked.push(nextFallback);
      } else {
        picked.push(FALLBACK_PROJECTS[i]);
      }
    }
  }

  return picked.map((proj) => ({
    slug: proj.slug,
    title: proj.title,
    excerpt: proj.excerpt || '',
    category: proj.metadata?.category?.toUpperCase() || 'PROJECT',
    year: proj.date ? String(new Date(proj.date).getFullYear()) : '2026',
    image: getThumbnail(proj.hero_image || '/images/fathom.png'),
  }));
}

export default async function Home() {
  let projects = [];
  let films = [];
  let poetry = [];
  let photos = [];
  let notes = [];
  let notYet = [];

  try {
    const results = await Promise.all([
      getPublishedContent('project', { limit: 25 }),
      getPublishedContent('film', { limit: 1 }),
      getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 1 }),
      getPublishedContent('photograph', { limit: 3 }),
      getPublishedContent('note', { limit: 2 }),
      getPublishedContent('unfinished', { limit: 2 }),
    ]);
    projects = results[0] || [];
    films = results[1] || [];
    poetry = results[2] || [];
    photos = results[3] || [];
    notes = results[4] || [];
    notYet = results[5] || [];
  } catch (err) {
    console.warn('Database query fallback activated:', err?.message || err);
  }

  const featuredProjects = selectFeaturedProjects(projects);

  const activeFilmRaw = films[0] || {
    title: 'Where Nothing Happens',
    slug: 'where-nothing-happens',
    hero_image: '/images/where-nothing-happens-thumbnail.png',
    metadata: { duration: '14 MIN' },
    date: new Date('2026-01-01'),
  };
  const filmImage =
    activeFilmRaw.slug === 'where-nothing-happens' || activeFilmRaw.title.includes('Where Nothing')
      ? '/images/where-nothing-happens-thumbnail.png'
      : getThumbnail(
          activeFilmRaw.hero_image ||
            activeFilmRaw.thumbnail ||
            activeFilmRaw.canonical_url ||
            '/images/where-nothing-happens-thumbnail.png'
        );
  const activeFilm = {
    slug: activeFilmRaw.slug,
    title: activeFilmRaw.title,
    duration: activeFilmRaw.metadata?.duration || 'UNKNOWN',
    year: activeFilmRaw.date ? String(new Date(activeFilmRaw.date).getFullYear()) : '2026',
  };

  const activePoemRaw = poetry[0] || {
    title: 'Again',
    slug: 'again',
    type: 'poem',
    body: 'Again the light fails against the window, leaving only the sound of rain on glass...',
    date: new Date('2026-01-01'),
  };
  const poemPreview = activePoemRaw.excerpt
    ? activePoemRaw.excerpt.length > 96
      ? activePoemRaw.excerpt.substring(0, 96) + '...'
      : activePoemRaw.excerpt
    : activePoemRaw.body
      ? activePoemRaw.body.replace(/<[^>]+>/g, '').substring(0, 96) + '...'
      : activePoemRaw.title;
  const activePoem = {
    slug: activePoemRaw.slug,
    title: activePoemRaw.title,
    preview: poemPreview,
    kind: (activePoemRaw.type || 'FRAGMENT').toUpperCase(),
    year: activePoemRaw.date ? String(new Date(activePoemRaw.date).getFullYear()) : '2026',
  };

  const photo0 = photos[0] || {
    hero_image: '/images/sky.jpg',
    title: 'Archive Sky',
    metadata: { location: 'NORTHERN VOID' },
  };
  const photo0Image = getThumbnail(photo0.hero_image || '/images/sky.jpg');

  const photo1 = photos[1] || {
    hero_image: '/images/tree.jpg',
    title: 'Archive Canopy',
    metadata: { location: 'NORTHERN CANOPY' },
  };
  const photo1Image = getThumbnail(photo1.hero_image || '/images/tree.jpg');

  const photo2 = photos[2] || {
    hero_image: '/images/flames.jpg',
    title: 'Archive Night',
    metadata: { location: 'OBSERVATORY' },
  };
  const photo2Image = getThumbnail(photo2.hero_image || '/images/flames.jpg');

  const activeNotesRaw =
    notes.length > 0
      ? notes
      : [
          {
            slug: 'on-time',
            title: 'On Time',
            body: 'Time inside an archive moves differently than time outside.',
          },
          {
            slug: 'on-color',
            title: 'On Color',
            body: 'Darkness is not the absence of light, but an atmosphere that holds it.',
          },
        ];
  const activeNotes = activeNotesRaw.map((n) => ({
    slug: n.slug,
    title: n.title,
    body: n.body || '',
  }));

  const activeNotYetRaw =
    notYet.length > 0
      ? notYet
      : [
          {
            slug: 'untitled-film-idea',
            title: 'Untitled Film Idea',
            metadata: { unfinished_type: 'EXPERIMENT' },
            date: new Date('2026-01-01'),
            excerpt: 'A sequence of empty corridors recorded over thirty nights.',
          },
          {
            slug: 'computer-vision-experiment',
            title: 'Computer Vision Experiment',
            metadata: { unfinished_type: 'PROTOTYPE' },
            date: new Date('2026-01-01'),
            excerpt: 'Tracking the motion of dust particles caught in projector beams.',
          },
        ];
  const activeNotYet = activeNotYetRaw.map((item) => ({
    slug: item.slug,
    title: item.title,
    unfinishedType: item.metadata?.unfinished_type?.toUpperCase() || 'CONCEPT',
    year: item.date ? String(new Date(item.date).getFullYear()) : '2026',
    excerpt: item.excerpt || '',
  }));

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
        {
          '@type': 'ListItem',
          position: featuredProjects.length + 2,
          item: {
            '@type': 'CreativeWork',
            name: activePoem.title,
            url: `${SITE_URL}/writing/${activePoem.slug}`,
          },
        },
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
        photo0Image={photo0Image}
        photo0Title={photo0.title || 'Archive'}
        featuredProjects={featuredProjects}
        activeFilm={activeFilm}
        filmImage={filmImage}
        activePoem={activePoem}
        photo1Image={photo1Image}
        photo1Title={photo1.title || 'Archive Photography'}
        photo1Location={photo1.metadata?.location?.toUpperCase() || 'ARCHIVE'}
        photo2Image={photo2Image}
        photo2Title={photo2.title || 'Archive Photography'}
        photo2Location={photo2.metadata?.location?.toUpperCase() || 'ARCHIVE'}
        activeNotes={activeNotes}
        activeNotYet={activeNotYet}
      />
    </>
  );
}
