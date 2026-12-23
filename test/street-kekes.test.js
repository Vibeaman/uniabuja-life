import test from 'node:test';
import assert from 'node:assert/strict';
import { pickHail, KEKE_SEATS, HAIL_RANGE } from '../src/street-kekes.js';

const keke = (x, passengers, extra = {}) => ({ state: 'drive', pos: { x, z: 0 }, passengers, refusedAt: -1e9, ...extra });

test('the nearest keke answers your wave, and says so when it is full', () => {
  const full = keke(10, KEKE_SEATS), free = keke(30, 1);
  assert.deepEqual(pickHail([full, free], { x: 0, z: 0 }, 0), { keke: full, full: true });
  assert.equal(pickHail([keke(10, 2)], { x: 0, z: 0 }, 0).full, false);
});

test('a keke that just refused you lets the next one come', () => {
  const full = keke(10, KEKE_SEATS, { refusedAt: 5 }), free = keke(30, 0);
  assert.equal(pickHail([full, free], { x: 0, z: 0 }, 8).keke, free);
});

test('with nothing close, a keke with a seat drives over; if all are packed one comes past full', () => {
  const p = { x: 0, z: 0 };
  const farFree = keke(HAIL_RANGE + 50, 1), farFull = keke(HAIL_RANGE + 5, KEKE_SEATS);
  assert.equal(pickHail([farFull, farFree], p, 0).keke, farFree);
  assert.deepEqual(pickHail([farFull], p, 0), { keke: farFull, full: true, far: true });
});

test('kekes carrying you, or already pulled over, cannot be flagged', () => {
  assert.equal(pickHail([keke(5, 0, { state: 'gone' }), keke(6, 0, { state: 'waiting' })], { x: 0, z: 0 }, 0), null);
});

test('the "full" bubble is the size of a name tag, and a full keke keeps its passengers', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/street-kekes.js', import.meta.url), 'utf8');
  assert.ok(+src.match(/E don full o!', \{ size: 40, scale: ([\d.]+)/)[1] <= 0.6);
  const passing = src.match(/k\.state === 'passing'\) \{([^}]*)\}/)[1];
  assert.doesNotMatch(passing, /wander|setPassengers/);
});

test('a tag beside the camera shrinks to fit the screen and grows back', async () => {
  const THREE = await import('three');
  const { capLabel } = await import('../src/world.js');
  const camera = new THREE.PerspectiveCamera(55, 390 / 664), tag = new THREE.Sprite();
  tag.scale.set(4, 0.7, 1);
  tag.position.z = -3; capLabel(tag, camera);
  const seen = 2 * 3 * Math.tan(55 * Math.PI / 360) * camera.aspect;
  assert.ok(tag.scale.x <= seen * 0.6 + 1e-9);
  assert.ok(Math.abs(tag.scale.x / tag.scale.y - 4 / 0.7) < 1e-9);
  tag.position.z = -40; capLabel(tag, camera);
  assert.equal(tag.scale.x, 4);
});
