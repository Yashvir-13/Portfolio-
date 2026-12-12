import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveProjectStep } from '../lib/spatialHelpers.js';

test('resolveProjectStep steps cleanly forward, backward, Home, and End across project index', () => {
  assert.equal(resolveProjectStep(0, 'ArrowDown', 4), 1);
  assert.equal(resolveProjectStep(3, 'ArrowDown', 4), 0);
  assert.equal(resolveProjectStep(0, 'ArrowUp', 4), 3);
  assert.equal(resolveProjectStep(2, 'ArrowUp', 4), 1);
  assert.equal(resolveProjectStep(2, 'Home', 4), 0);
  assert.equal(resolveProjectStep(1, 'End', 4), 3);
  assert.equal(resolveProjectStep(0, 'Enter', 4), null);
});
