import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerDown, tapSlop } from '../src/fingers.js';
const down = (pointerId, isPrimary) => ({ pointerId, isPrimary, pointerType: 'touch', clientX: 1, clientY: 2 });

test('a finger lift the phone never reported does not block later taps', () => {
  const f = new Map();
  assert.equal(fingerDown(f, down(1, true)), 1); // its lift is lost
  assert.equal(fingerDown(f, down(2, true)), 1);
  assert.deepEqual([...f.keys()], [2]);
});
test('two real fingers still pinch, even after a lost lift', () => {
  const f = new Map(); fingerDown(f, down(1, true)); fingerDown(f, down(2, true));
  assert.equal(fingerDown(f, down(3, false)), 2);
});
test('a mouse is not counted as a finger, and a thumb may roll more than a mouse', () => {
  const f = new Map(); assert.equal(fingerDown(f, { ...down(1, true), pointerType: 'mouse' }), 0);
  assert.ok(tapSlop({ pointerType: 'touch' }) > tapSlop({ pointerType: 'mouse' }));
});
