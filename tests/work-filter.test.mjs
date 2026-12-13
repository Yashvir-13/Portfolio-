import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getWorkFilterCounts,
  filterWorkProjects,
  getDepthOfFieldStyle,
} from '../lib/workFilter.js';

const SAMPLE_PROJECTS = [
  { slug: 'sonus', category: 'Audio Systems / Machine Learning', isActive: true },
  { slug: 'fathom', category: 'Cognitive Modeling / Philosophy', isActive: false },
  { slug: 'asteria', category: 'Literary / Digital Architecture', isActive: false },
  { slug: 'swarm', category: 'AI Research / Game Theory', isActive: true },
];

test('getWorkFilterCounts and filterWorkProjects bucket projects accurately', () => {
  assert.deepEqual(getWorkFilterCounts(SAMPLE_PROJECTS), {
    ALL: 4,
    RESEARCH: 3,
    SYSTEMS: 2,
    ACTIVE: 2,
  });

  assert.deepEqual(
    filterWorkProjects(SAMPLE_PROJECTS, 'RESEARCH').map((p) => p.slug),
    ['sonus', 'fathom', 'swarm']
  );
  assert.deepEqual(
    filterWorkProjects(SAMPLE_PROJECTS, 'SYSTEMS').map((p) => p.slug),
    ['sonus', 'asteria']
  );
  assert.deepEqual(
    filterWorkProjects(SAMPLE_PROJECTS, 'ACTIVE').map((p) => p.slug),
    ['sonus', 'swarm']
  );
  assert.equal(filterWorkProjects(SAMPLE_PROJECTS, 'ALL').length, 4);
});

test('getDepthOfFieldStyle attenuates opacity and scale by distance from active row', () => {
  assert.deepEqual(getDepthOfFieldStyle(0), { opacity: 1, scale: 1 });
  assert.deepEqual(getDepthOfFieldStyle(1), { opacity: 0.56, scale: 0.985 });
  assert.deepEqual(getDepthOfFieldStyle(3), { opacity: 0.32, scale: 0.97 });
});
