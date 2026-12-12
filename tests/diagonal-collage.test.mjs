import test from 'node:test';
import assert from 'node:assert/strict';
import { getDiagonalActiveIndex, getProjectCollageTiles } from '../lib/diagonalCollage.js';

test('getProjectCollageTiles returns 4 unique mosaic tiles led by the project image', () => {
  const tiles = getProjectCollageTiles(
    { slug: 'sonus', title: 'Sonus', image: '/images/sonus.jpg' },
    0
  );
  assert.equal(tiles.length, 4);
  assert.equal(tiles[0].src, '/images/sonus.jpg');
  assert.equal(new Set(tiles.map((t) => t.src)).size, 4);
  for (const tile of tiles) {
    assert.ok(tile.id && tile.src && tile.alt);
  }
});

test('getDiagonalActiveIndex clamps continuous scroll progress 0..1 across 4 projects', () => {
  assert.equal(getDiagonalActiveIndex(-0.2, 4), 0);
  assert.equal(getDiagonalActiveIndex(0, 4), 0);
  assert.equal(getDiagonalActiveIndex(0.3, 4), 1);
  assert.equal(getDiagonalActiveIndex(0.6, 4), 2);
  assert.equal(getDiagonalActiveIndex(0.88, 4), 3);
  assert.equal(getDiagonalActiveIndex(1.3, 4), 3);
});
