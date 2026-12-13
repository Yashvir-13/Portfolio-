/**
 * Map continuous scroll progress [0..1] to the active focal manuscript index [0..count-1].
 * Switches at the 0.75 crossover of each segment so the focal slide and rail stay in sync.
 */
export function getWritingActiveIndex(progress, count = 1) {
  if (!count || count <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const scaled = Math.floor(clamped * count + 0.25);
  return Math.max(0, Math.min(count - 1, scaled));
}
