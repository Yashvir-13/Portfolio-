import test from 'node:test';
import assert from 'node:assert/strict';
import { getWritingActiveIndex } from '../lib/writingChamber.js';

test('getWritingActiveIndex aligns 0..0.88 runway progress with visual crossovers', () => {
  assert.equal(getWritingActiveIndex(0, 3), 0);
  // Crossover 0->1 at 0.88 * (0.8 / 3) = 0.2347
  assert.equal(getWritingActiveIndex(0.22, 3), 0);
  assert.equal(getWritingActiveIndex(0.25, 3), 1);
  // Crossover 1->2 at 0.88 * (1.8 / 3) = 0.528
  assert.equal(getWritingActiveIndex(0.51, 3), 1);
  assert.equal(getWritingActiveIndex(0.54, 3), 2);
  // Remains on last slide during exit band 0.88..1.0
  assert.equal(getWritingActiveIndex(0.95, 3), 2);
  assert.equal(getWritingActiveIndex(1, 3), 2);
  assert.equal(getWritingActiveIndex(-0.5, 3), 0);
  assert.equal(getWritingActiveIndex(0.5, 1), 0);
});
