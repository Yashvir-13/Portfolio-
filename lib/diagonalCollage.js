const COMPANION_PLATES = [
  '/images/sky.jpg',
  '/images/flames.jpg',
  '/images/tree.jpg',
  '/images/frame-interpolation.jpg',
  '/images/darwin-swarm.jpg',
  '/images/nyayabot.jpg',
  '/images/where-nothing-happens-thumbnail.png',
];

/**
 * Maps a featured project to 4 distinct photographic plates for the tilted
 * 2x2 DiagonalThumbnails mosaic, anchored by the project's primary visual.
 */
export function getProjectCollageTiles(project = {}, projectIndex = 0) {
  const leadSrc = project.image || '/images/fathom.png';
  const title = project.title || 'Archive system';
  const tiles = [
    {
      id: `${project.slug || projectIndex}-tile-0`,
      src: leadSrc,
      alt: `${title} primary artifact frame`,
    },
  ];

  const used = new Set([leadSrc]);
  const offset = (projectIndex * 2) % COMPANION_PLATES.length;

  for (let step = 0; step < COMPANION_PLATES.length && tiles.length < 4; step++) {
    const candidate = COMPANION_PLATES[(offset + step) % COMPANION_PLATES.length];
    if (!used.has(candidate)) {
      used.add(candidate);
      tiles.push({
        id: `${project.slug || projectIndex}-tile-${tiles.length}`,
        src: candidate,
        alt: `${title} companion still ${tiles.length}`,
      });
    }
  }

  return tiles;
}

/**
 * Clamps continuous scroll progress [0..1] smoothly to the focal project index [0..count-1].
 */
export function getDiagonalActiveIndex(progress, count = 4) {
  if (!count || count <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const scaled = Math.floor(clamped * count);
  return Math.max(0, Math.min(count - 1, scaled));
}
