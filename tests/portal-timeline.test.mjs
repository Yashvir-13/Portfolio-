import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActivePortalIndex,
  getInteractivePortalIndex,
  getPortalLayerSpecs,
} from '../lib/portalTimeline.js';

test('getActivePortalIndex maps continuous scroll progress 0..1 across 4 nested portals', () => {
  assert.equal(getActivePortalIndex(-0.1, 4), 0);
  assert.equal(getActivePortalIndex(0, 4), 0);
  assert.equal(getActivePortalIndex(0.18, 4), 0);
  assert.equal(getActivePortalIndex(0.35, 4), 1);
  assert.equal(getActivePortalIndex(0.6, 4), 2);
  assert.equal(getActivePortalIndex(0.88, 4), 3);
  assert.equal(getActivePortalIndex(1.2, 4), 3);
});

test('getInteractivePortalIndex gates invisible scaled-up transitions and exited final portal', () => {
  assert.equal(getInteractivePortalIndex(0, 4), 0);
  assert.equal(getInteractivePortalIndex(0.16, 4), -1);
  assert.equal(getInteractivePortalIndex(0.28, 4), 1);
  assert.equal(getInteractivePortalIndex(0.41, 4), -1);
  assert.equal(getInteractivePortalIndex(0.55, 4), 2);
  assert.equal(getInteractivePortalIndex(0.66, 4), -1);
  assert.equal(getInteractivePortalIndex(0.8, 4), 3);
  assert.equal(getInteractivePortalIndex(0.95, 4), -1);
});

test('getPortalLayerSpecs returns ordered normalized keyframe ranges for each nested layer', () => {
  const specs = getPortalLayerSpecs(4);
  assert.equal(specs.length, 4);
  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    assert.equal(s.index, i);
    assert.ok(s.emergeStart >= 0 && s.emergeEnd <= 1);
    assert.ok(s.emergeStart <= s.emergeEnd);
    assert.ok(s.passThroughStart >= s.emergeEnd);
    assert.ok(s.passThroughEnd <= 1);
    assert.ok(s.passThroughStart < s.passThroughEnd);
  }
});
