/**
 * Pure timeline keyframes and focal-layer math for the concentric Doctor-Strange Z-Portal.
 * Divides scroll progress [0..1] into `count` synchronized zoom-through acts so layer `i+1`
 * rises smoothly out of the center of layer `i` as layer `i` expands past the camera.
 */

export function getPortalLayerSpecs(count = 4) {
  if (!count || count <= 0) return [];
  const step = 1 / count;
  const specs = [];

  for (let i = 0; i < count; i++) {
    const passThroughStart = i === 0 ? Math.min(0.05, step * 0.2) : i * step + step * 0.16;
    const passThroughEnd = i === count - 1 ? 1 : (i + 1) * step;
    const emergeStart = i === 0 ? 0 : specs[i - 1].passThroughStart;
    const emergeEnd = i === 0 ? 0 : specs[i - 1].passThroughEnd;

    specs.push({
      index: i,
      emergeStart,
      emergeEnd,
      passThroughStart,
      passThroughEnd,
    });
  }

  return specs;
}

export function getActivePortalIndex(progress, count = 4) {
  if (!count || count <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const specs = getPortalLayerSpecs(count);

  for (let i = specs.length - 1; i >= 0; i--) {
    const midpoint = specs[i].emergeStart + (specs[i].emergeEnd - specs[i].emergeStart) * 0.78;
    if (clamped >= midpoint) {
      return i;
    }
  }
  return 0;
}
