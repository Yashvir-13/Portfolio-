import test from 'node:test';
import assert from 'node:assert/strict';
import {
  stripBioPlainText,
  sampleLuminanceGridToGlyphs,
  stepGlyphPhysics,
  findHoveredGlyphMeta,
  evaluateStormEntrance,
  detectLightBackdropMask,
} from '../lib/bioGlyphSampler.js';

test('stripBioPlainText strips HTML and falls back cleanly on empty bio', () => {
  assert.equal(stripBioPlainText('<p>Hello <em>world</em>.</p>'), 'Hello world.');
  assert.ok(stripBioPlainText('').includes('Yashvir Singh'));
});

test('sampleLuminanceGridToGlyphs skips dark shadow cells and assigns sequential bio characters', () => {
  // 2x2 RGBA buffer: top-left black, top-right bright white, bottom-left mid-gray, bottom-right black
  const rgba = new Uint8ClampedArray([
    0, 0, 0, 255,
    255, 255, 255, 255,
    140, 140, 140, 255,
    0, 0, 0, 255,
  ]);

  const glyphs = sampleLuminanceGridToGlyphs({
    rgba,
    width: 2,
    height: 2,
    cols: 2,
    rows: 2,
    canvasWidth: 200,
    canvasHeight: 200,
    bioText: 'AB',
  });

  assert.equal(glyphs.length, 2);
  assert.equal(glyphs[0].char, 'A');
  assert.equal(glyphs[1].char, 'B');
  assert.ok(glyphs[0].brightness > glyphs[1].brightness);
});

test('stepGlyphPhysics repels nearby glyphs on hover and springs them home when pointer leaves', () => {
  const glyphs = [
    { homeX: 100, homeY: 100, x: 100, y: 100, vx: 0, vy: 0, char: 'Y', brightness: 0.9 },
  ];

  // Pointer just left of particle triggers rightward repulsion
  stepGlyphPhysics(glyphs, { x: 90, y: 100, active: true, attract: false }, { radius: 80 });
  assert.ok(glyphs[0].x > 100);

  // Release pointer -> particle springs smoothly back toward homeX
  const displacedX = glyphs[0].x;
  for (let i = 0; i < 40; i++) {
    stepGlyphPhysics(glyphs, { x: -999, y: -999, active: false, attract: false });
  }
  assert.ok(Math.abs(glyphs[0].x - 100) < Math.abs(displacedX - 100));
});

test('findHoveredGlyphMeta detects encoded sentence and keyword theme under pointer', () => {
  const glyphs = [
    { x: 10, y: 10, sentence: 'I study computer science.', keyword: 'cs' },
    { x: 90, y: 90, sentence: 'I love cinema.', keyword: 'film' },
  ];
  const hit = findHoveredGlyphMeta(glyphs, 14, 12);
  assert.equal(hit.keyword, 'cs');
  assert.equal(hit.sentence, 'I study computer science.');
});

test('evaluateStormEntrance scatters in 3D orbit at t=0 and converges onto home coordinates at t=1', () => {
  const glyphs = [
    {
      homeX: 180,
      homeY: 220,
      x: 180,
      y: 220,
      z: 0,
      scale: 1,
      orbitAngle: 0.8,
      orbitRadius: 210,
      orbitZ: 180,
      spinSpeed: 2.1,
      settleDelay: 0.1,
    },
  ];
  const settledAtStart = evaluateStormEntrance(glyphs, 0.05, 400, 520);
  assert.equal(settledAtStart, false);
  assert.ok(Math.hypot(glyphs[0].x - 180, glyphs[0].y - 220) > 20);

  const settledAtEnd = evaluateStormEntrance(glyphs, 1, 400, 520);
  assert.equal(settledAtEnd, true);
  assert.equal(glyphs[0].x, 180);
  assert.equal(glyphs[0].y, 220);
});

test('detectLightBackdropMask removes outer white studio wall while preserving dark center subject', () => {
  // 5x5 grid: white outer wall (240,240,240), dark silhouette (45,45,45) at center (2,2) & (3,2)
  const colors = new Float32Array(25 * 3);
  for (let i = 0; i < 25; i++) {
    colors[i * 3] = 240;
    colors[i * 3 + 1] = 240;
    colors[i * 3 + 2] = 240;
  }
  for (const idx of [12, 17, 22]) {
    colors[idx * 3] = 45;
    colors[idx * 3 + 1] = 45;
    colors[idx * 3 + 2] = 45;
  }
  const mask = detectLightBackdropMask(colors, 5, 5);
  assert.equal(mask[0], 1);
  assert.equal(mask[4], 1);
  assert.equal(mask[12], 0);
  assert.equal(mask[17], 0);
});
