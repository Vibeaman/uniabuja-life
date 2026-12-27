import test from 'node:test';
import assert from 'node:assert/strict';

// Just enough of a canvas for the textures; only the shapes matter here.
const brush = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => brush }) };
const { designPieces, sharedPlanes, DESIGNED } = await import('../src/buildings.js');
const { LOCATIONS } = await import('../src/world.js');

test('no two painted surfaces of a building share a plane, so walls never flicker', () => {
  const bad = [];
  for (const L of LOCATIONS.filter((l) => DESIGNED.includes(l.id))) for (const [a, b] of sharedPlanes(designPieces(L))) bad.push(`${L.id} ${'xyz'[a.axis]}${a.side} at ${a.at.toFixed(2)} / ${b.at.toFixed(2)}`);
  assert.deepEqual(bad, []);
});
