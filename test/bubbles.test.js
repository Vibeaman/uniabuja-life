import test from 'node:test';
import assert from 'node:assert/strict';
import { place, isLong } from '../src/bubbles.js';
import { firstHello, greetStranger } from '../src/greet.js';
import { newState } from '../src/game.js';
import * as L from '../src/student-life.js';

const hit = (a, b) => a.x < b.x + b.w - .5 && b.x < a.x + a.w - .5 && a.y < b.y + b.h - .5 && b.y < a.y + a.h - .5;
test('bubbles never leave the screen or sit on each other, wherever the person stands', () => {
  for (const [W, H] of [[390, 664], [375, 560], [844, 390], [1280, 800]]) for (const long of [false, true]) for (let n = 0; n <= (long ? 6 : 7); n++) for (const x of [0, 60, W / 2, W - 30, W + 50]) for (const y of [-40, 120, H / 2, H - 80]) for (const tall of [40, 120]) {
    const pills = Array.from({ length: n }, (_, i) => ({ w: long ? 300 : 110 + (i % 3) * 20, h: H < 400 ? 36 : 44 })), say = { w: 260, h: 78 };
    const p = place({ at: { x, top: y, bottom: y + tall }, say, pills, W, H, long }), all = [{ ...p.say, ...say }, ...p.spots.map((s, i) => ({ ...s, ...pills[i], ...(p.w ? { w: p.w } : {}) }))], tag = JSON.stringify({ W, H, long, n, x, y, tall });
    assert.equal(p.spots.length, n);
    all.forEach((a, i) => { assert.ok(a.x >= 0 && a.x + a.w <= W + .5, 'x ' + tag); if (H > 500) assert.ok(a.y >= 0 && a.y + a.h <= H + .5, 'y ' + tag); for (const b of all.slice(i + 1)) assert.ok(!hit(a, b), 'over ' + tag); });
  }
});
test('two sides leave the person showing between them; long words go in one stack', () => {
  const p = place({ at: { x: 195, top: 250, bottom: 380 }, say: { w: 260, h: 80 }, pills: Array(6).fill({ w: 140, h: 44 }), W: 390, H: 664, long: false }); assert.equal(p.sides, true); assert.equal(p.beside, true);
  assert.equal(new Set(p.spots.map((s) => s.x)).size, 2, 'two straight columns'); p.spots.forEach((s, i) => assert.ok(i % 2 ? s.x > 215 : s.x + p.w < 175)); assert.equal(isLong(['Wave', 'Gist']), false); assert.equal(isLong(['“Your shoe has seen three VCs.”']), true);
});
test('a first hello lands by who they are, and a rude one is remembered', () => {
  const s = Object.assign(newState('Ada'), { day: 5 }); firstHello(s, 'Chidi', 'funny'); assert.ok(L.feelOf(s, 'Chidi') >= 8); firstHello(s, 'Amaka', 'funny'); assert.ok(L.feelOf(s, 'Amaka') < 0);
  firstHello(s, 'Aisha', 'rude'); assert.ok(L.remembers(s, 'Aisha', 'hurt')); firstHello(s, 'Sani', 'friendly'); assert.ok(L.feelOf(s, 'Sani') > 0);
  for (const k of ['friendly', 'funny', 'rude']) for (const x of [.1, .9]) assert.ok(greetStranger(s, k, '', () => x).say);
});
