/**
 * Map continuous scroll progress [0..1] along the sticky runway (0..0.88 slides, 0.88..1.0 exit)
 * to the active focal manuscript index [0..count-1] at the exact 0.8 handover midpoint.
 */
export function getWritingActiveIndex(progress, count = 1) {
  if (!count || count <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const slideBand = Math.min(1, clamped / 0.88);
  const scaled = Math.floor(slideBand * count + 0.2);
  return Math.max(0, Math.min(count - 1, scaled));
}
