import test from 'node:test';
import assert from 'node:assert/strict';
import { hasComplexScript, segmentGraphemes } from '../lib/textSegmentation.js';

test('hasComplexScript detects Devanagari and Arabic shaping scripts while skipping Latin ASCII', () => {
  assert.equal(hasComplexScript('YASHVIR'), false);
  assert.equal(hasComplexScript('Anyway, here we are.'), false);
  assert.equal(hasComplexScript('ज़िंदगी'), true);
  assert.equal(hasComplexScript('फ़क़त'), true);
});

test('segmentGraphemes keeps combining accents and grapheme clusters intact', () => {
  assert.deepEqual(segmentGraphemes('café'), ['c', 'a', 'f', 'é']);
  assert.deepEqual(segmentGraphemes('cafe\u0301'), ['c', 'a', 'f', 'e\u0301']);
  assert.deepEqual(segmentGraphemes('ज़िंदगी'), ['ज़िं', 'द', 'गी']);
});
