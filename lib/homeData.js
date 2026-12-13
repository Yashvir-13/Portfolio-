/**
 * Pure server-side normalization for Home (`/`) archive slices.
 * Ensures curated projects, film, multi-verse writings, 6 Lighttable-ready
 * photographs, notes, and Not Yet items resolve cleanly without DB noise.
 */

import { formatWritingEntry, getWritingThumbnailUrl } from './writingFormat.js';

export { getWritingThumbnailUrl as getThumbnail };

function cleanMetaToken(value) {
  const str = String(value || '').trim();
  if (!str || str.toUpperCase() === 'UNKNOWN') return '';
  return str.toUpperCase();
}

function resolveYear(dateVal, fallback = '2026') {
  if (!dateVal) return fallback;
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return String(parsed.getFullYear());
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

const FALLBACK_PHOTOS = [
  {
    id: 'fallback-sky',
    title: 'The sky always looks heavier at night.',
    hero_image: '/images/sky.jpg',
    location: 'ARCHIVE',
    year: '2026',
    excerpt: 'The sky always looks heavier at night.',
  },
  {
    id: 'fallback-tree',
    title: 'Archive Canopy',
    hero_image: '/images/tree.jpg',
    location: 'NORTHERN CANOPY',
    year: '2026',
    excerpt: 'Upward gaze beneath silver bark and winter sky.',
  },
  {
    id: 'fallback-flames',
    title: 'Archive Night',
    hero_image: '/images/flames.jpg',
    location: 'OBSERVATORY',
    year: '2026',
    excerpt: 'Low exposure over late embers.',
  },
  {
    id: 'fallback-frames',
    title: 'Night Sky II',
    hero_image: '/images/sky.jpg',
    location: 'DARKROOM',
    year: '2026',
    excerpt: 'Long exposure beneath quiet clouds.',
  },
  {
    id: 'fallback-swarm',
    title: 'Winter Branches',
    hero_image: '/images/tree.jpg',
    location: 'CANOPY',
    year: '2026',
    excerpt: 'Silver light filtering through still leaves.',
  },
  {
    id: 'fallback-nyayabot',
    title: 'Ember Study',
    hero_image: '/images/flames.jpg',
    location: 'ARCHIVE',
    year: '2026',
    excerpt: 'Warm light suspended against midnight.',
  },
];

const HTML_ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
  '&nbsp;': ' ',
};

const FALLBACK_WRITINGS = [
  {
    slug: 'again',
    title: 'Again',
    kind: 'POEM',
    year: '2026',
    preview: 'Again the light fails against the window, leaving only the sound of rain on glass.',
    bodyLines: ['Again the light fails against the window,', 'leaving only the sound of rain on glass.'],
    stanzaLines: [
      'Again the light fails against the window,',
      'leaving only the sound of rain on glass,',
      'and a room that remembers every voice',
      'long after the tape has run out.',
    ],
    pullQuote: '',
    backdropImage: null,
  },
  {
    slug: 'on-silence-in-interfaces',
    title: 'On Silence in Interfaces',
    kind: 'ESSAY',
    year: '2026',
    preview:
      'Most software fears an empty room; an archive should feel like stepping into lamplight after midnight.',
    bodyLines: [
      'Most software fears an empty room; an archive should feel like stepping into lamplight after midnight.',
    ],
    stanzaLines: [],
    pullQuote:
      'Most software fears an empty room; an archive should feel like stepping into lamplight after midnight.',
    backdropImage: null,
  },
  {
    slug: '0217-transmission',
    title: '02:17 Transmission',
    kind: 'FRAGMENT',
    year: '2026',
    preview:
      'Recorded between edits: three minutes of rain outside the corridor window before the projector cooled down.',
    bodyLines: [
      'Recorded between edits: three minutes of rain outside the corridor window before the projector cooled down.',
    ],
    stanzaLines: [],
    pullQuote:
      'Recorded between edits: three minutes of rain outside the corridor window before the projector cooled down.',
    backdropImage: null,
  },
];

const FALLBACK_NOTES = [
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

const FALLBACK_NOT_YET = [
  {
    slug: 'untitled-film-idea',
    title: 'Untitled Film Idea',
    unfinishedType: 'EXPERIMENT',
    year: '2026',
    excerpt: 'A sequence of empty corridors recorded over thirty nights.',
  },
  {
    slug: 'computer-vision-experiment',
    title: 'Computer Vision Experiment',
    unfinishedType: 'PROTOTYPE',
    year: '2026',
    excerpt: 'Tracking the motion of dust particles caught in projector beams.',
  },
];

export function selectFeaturedProjects(projects = []) {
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
        const unusedDefault =
          FALLBACK_PROJECTS.find((p) => !usedSlugs.has(p.slug)) || FALLBACK_PROJECTS[i];
        usedSlugs.add(unusedDefault.slug);
        picked.push(unusedDefault);
      }
    }
  }

  return picked.map((proj) => ({
    slug: proj.slug,
    title: proj.title,
    excerpt: proj.excerpt || '',
    category: cleanMetaToken(proj.metadata?.category) || 'PROJECT',
    year: resolveYear(proj.date, '2026'),
    image: getWritingThumbnailUrl(proj.hero_image || '/images/fathom.png'),
  }));
}

function normalizeFilm(films = []) {
  const raw = films[0] || {
    title: 'Where Nothing Happens',
    slug: 'where-nothing-happens',
    hero_image: '/images/where-nothing-happens-thumbnail.png',
    metadata: { duration: '14 MIN' },
    date: '2026-01-01',
  };

  const title = raw.title || 'Where Nothing Happens';
  const image =
    raw.slug === 'where-nothing-happens' || title.includes('Where Nothing')
      ? '/images/where-nothing-happens-thumbnail.png'
      : getWritingThumbnailUrl(
          raw.hero_image || raw.thumbnail || raw.canonical_url || '/images/where-nothing-happens-thumbnail.png'
        );

  return {
    slug: raw.slug,
    title,
    duration: cleanMetaToken(raw.metadata?.duration),
    year: resolveYear(raw.date, '2026'),
    excerpt: raw.excerpt || '',
    image,
  };
}

function normalizeWritings(writings = []) {
  if (!Array.isArray(writings) || writings.length === 0) {
    return FALLBACK_WRITINGS;
  }

  return writings.slice(0, 5).map(formatWritingEntry);
}

function normalizePhotos(photos = []) {
  const normalized = [];
  const usedSrcs = new Set();

  for (let i = 0; i < photos.length && normalized.length < 6; i++) {
    const raw = photos[i];
    const heroImage = getWritingThumbnailUrl(raw?.hero_image || '');
    if (!heroImage) continue;
    usedSrcs.add(heroImage);
    normalized.push({
      id: raw.id ? String(raw.id) : `photo-${i}`,
      title: raw.title || 'Archive photograph',
      hero_image: heroImage,
      location: cleanMetaToken(raw.metadata?.location),
      year: resolveYear(raw.date, '2026'),
      excerpt: raw.excerpt || raw.title || '',
    });
  }

  for (const fallback of FALLBACK_PHOTOS) {
    if (normalized.length >= 6) break;
    if (!usedSrcs.has(fallback.hero_image)) {
      usedSrcs.add(fallback.hero_image);
      normalized.push(fallback);
    }
  }

  let idx = 0;
  while (normalized.length < 6) {
    const template = FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length];
    normalized.push({ ...template, id: `${template.id}-${normalized.length}` });
    idx++;
  }

  return normalized;
}

export function buildHomeData({
  projects = [],
  films = [],
  writings = [],
  photos = [],
  notes = [],
  notYet = [],
} = {}) {
  const featuredProjects = selectFeaturedProjects(projects);
  const activeFilm = normalizeFilm(films);
  const featuredWritings = normalizeWritings(writings);
  const featuredPhotos = normalizePhotos(photos);

  const activeNotes =
    Array.isArray(notes) && notes.length > 0
      ? notes.map((n) => ({
          slug: n.slug,
          title: n.title,
          body: n.body || '',
        }))
      : FALLBACK_NOTES;

  const activeNotYet =
    Array.isArray(notYet) && notYet.length > 0
      ? notYet.map((item) => ({
          slug: item.slug,
          title: item.title,
          unfinishedType: cleanMetaToken(item.metadata?.unfinished_type) || 'CONCEPT',
          year: resolveYear(item.date, '2026'),
          excerpt: item.excerpt || '',
        }))
      : FALLBACK_NOT_YET;

  return {
    featuredProjects,
    activeFilm,
    featuredWritings,
    featuredPhotos,
    activeNotes,
    activeNotYet,
  };
}
