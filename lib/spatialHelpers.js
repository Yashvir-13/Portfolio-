/**
 * Pure interaction helpers for Spatial Index keyboard navigation,
 * drag-vs-click disambiguation, and verse index cycling.
 */

export function resolveProjectStep(currentIndex, key, total) {
  if (!total || total <= 0) return null;
  if (key === 'ArrowDown') {
    return (currentIndex + 1) % total;
  }
  if (key === 'ArrowUp') {
    return (currentIndex - 1 + total) % total;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return total - 1;
  }
  return null;
}

export function isClickWithinDragThreshold(dx, dy, maxPx = 6) {
  return Math.hypot(dx, dy) < maxPx;
}

export function cycleIndex(current, delta, total) {
  if (!total || total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}
