/**
 * Pure server-side normalization for Home (`/`) archive slices.
 * Ensures curated projects, film, multi-verse writings, 6 Lighttable-ready
 * photographs, notes, and Not Yet items resolve cleanly without DB noise.
 */

export function getThumbnail(url) {
  if (!url) return '';
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
  );
  if (ytMatch) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
  }
  return url;
}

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
    title: 'Intermediate Motion Study',
    hero_image: '/images/frame-interpolation.jpg',
    location: 'DARKROOM',
    year: '2026',
    excerpt: 'Ghosting between two adjacent frames.',
  },
  {
    id: 'fallback-swarm',
    title: 'Latent Trajectory',
    hero_image: '/images/darwin-swarm.jpg',
    location: 'STUDIO',
    year: '2026',
    excerpt: 'Traces recorded across synthetic runs.',
  },
  {
    id: 'fallback-nyayabot',
    title: 'Quiet Paperwork',
    hero_image: '/images/nyayabot.jpg',
    location: 'DESK',
    year: '2026',
    excerpt: 'Marginalia gathered before dawn.',
  },
];

const FALLBACK_WRITING = {
  slug: 'again',
  title: 'Again',
  kind: 'POEM',
  year: '2026',
  preview: 'Again the light fails against the window, leaving only the sound of rain on glass.',
  bodyLines: ['Again the light fails against the window,', 'leaving only the sound of rain on glass.'],
};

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
    image: getThumbnail(proj.hero_image || '/images/fathom.png'),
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
      : getThumbnail(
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

function cleanWritingText(raw) {
  return String(raw || '')
    .replace(/<\/?(?:a|span|em|strong|b|i|u|code)\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/Photo\s+by[\s\S]{1,120}?on\s+Unsplash\.?/gi, '')
    .replace(/\b([a-z]{2,})([A-Z][a-z]+)\b/g, '$1. $2')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function normalizeWritings(writings = []) {
  if (!Array.isArray(writings) || writings.length === 0) {
    return [FALLBACK_WRITING];
  }

  return writings.slice(0, 3).map((piece) => {
    const cleanBody = cleanWritingText(piece.body);

    const bodyLines = cleanBody
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter((line) => line && !/^Photo\s+by\b|^on\s+Unsplash$/i.test(line))
      .slice(0, 6);

    const cleanedExcerpt = cleanWritingText(piece.excerpt);
    const previewSource = (cleanedExcerpt || bodyLines.join(' ') || piece.title)
      .replace(/Photo\s+by[\s\S]{1,120}?on\s+Unsplash\.?/gi, '')
      .replace(/[ \t]+/g, ' ')
      .trim();
    const preview =
      previewSource.length > 180 ? `${previewSource.slice(0, 177).trim()}...` : previewSource;

    return {
      slug: piece.slug,
      title: piece.title,
      preview,
      bodyLines: bodyLines.length > 0 ? bodyLines : [preview],
      kind: cleanMetaToken(piece.type) || 'FRAGMENT',
      year: resolveYear(piece.date, '2025'),
    };
  });
}

function normalizePhotos(photos = []) {
  const normalized = [];
  const usedSrcs = new Set();

  for (let i = 0; i < photos.length && normalized.length < 6; i++) {
    const raw = photos[i];
    const heroImage = getThumbnail(raw?.hero_image || '');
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
