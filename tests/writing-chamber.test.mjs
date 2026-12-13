import test from 'node:test';
import assert from 'node:assert/strict';
import { getWritingActiveIndex } from '../lib/writingChamber.js';

test('getWritingActiveIndex clamps continuous scroll progress 0..1 across writings', () => {
  assert.equal(getWritingActiveIndex(0, 4), 0);
  assert.equal(getWritingActiveIndex(0.24, 4), 0);
  assert.equal(getWritingActiveIndex(0.26, 4), 1);
  assert.equal(getWritingActiveIndex(0.55, 4), 2);
  assert.equal(getWritingActiveIndex(0.99, 4), 3);
  assert.equal(getWritingActiveIndex(1, 4), 3);
  assert.equal(getWritingActiveIndex(-0.5, 4), 0);
  assert.equal(getWritingActiveIndex(2.0, 4), 3);
  assert.equal(getWritingActiveIndex(0.5, 1), 0);
});
