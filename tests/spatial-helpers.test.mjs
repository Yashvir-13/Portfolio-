import test from 'node:test';
import assert from 'node:assert/strict';
import { isClickWithinDragThreshold, resolveProjectStep } from '../lib/spatialHelpers.js';

test('resolveProjectStep steps cleanly forward, backward, Home, and End across project index', () => {
  assert.equal(resolveProjectStep(0, 'ArrowDown', 4), 1);
  assert.equal(resolveProjectStep(3, 'ArrowDown', 4), 0);
  assert.equal(resolveProjectStep(0, 'ArrowUp', 4), 3);
  assert.equal(resolveProjectStep(2, 'ArrowUp', 4), 1);
  assert.equal(resolveProjectStep(2, 'Home', 4), 0);
  assert.equal(resolveProjectStep(1, 'End', 4), 3);
  assert.equal(resolveProjectStep(0, 'Enter', 4), null);
});

test('isClickWithinDragThreshold separates clicks (<6px) from drags (>=6px)', () => {
  assert.equal(isClickWithinDragThreshold(0, 0), true);
  assert.equal(isClickWithinDragThreshold(3, 4), true);
  assert.equal(isClickWithinDragThreshold(6, 0), false);
  assert.equal(isClickWithinDragThreshold(-5, 5), false);
});
