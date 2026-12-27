import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLANS, planFor, buildNav, entryPoint, landing } from '../src/interior-plans.js';
import { presetsFor, portraits, presetNames } from '../src/face-presets.js';

test('in every building you can walk to the open floor of every room', () => {
  for (const type of Object.keys(PLANS)) {
    const plan = planFor(type);
    plan.floors.forEach((floor, fi) => {
      const nav = buildNav(plan, fi), rooms = floor.rooms.filter(r => !r.small);
      let total = 0, reached = 0;
      const from = fi ? landing() : entryPoint(plan);
      for (const { name, rect: [a, b, c, d] } of rooms) {
        let open = 0;
        for (let x = a + 0.7; x < c - 0.5; x += 0.8) for (let z = b + 0.7; z < d - 0.5; z += 0.8) {
          const p = { x, z };
          if (!nav.walkable(p)) continue;
          open++;
          const route = nav.path(from, p, true), end = route?.at(-1) || from;
          assert.ok(route, `${type} floor ${fi}: a tap in ${name} always walks`);
          if (Math.hypot(end.x - x, end.z - z) < 2.2) reached++;
        }
        assert.ok(open > 0, `${type} floor ${fi}: ${name} has standing room`);
        total += open;
      }
      // The rest are staff spots behind counters and gaps between shelves.
      assert.ok(reached / total > 0.93, `${type} floor ${fi}: ${reached}/${total}`);
    });
  }
});

test('a floor tap never sends you to an activity', () => {
  const src = readFileSync(new URL('../src/interiors.js', import.meta.url), 'utf8');
  const pick = src.slice(src.indexOf('  function pick(e)'), src.indexOf('  function talkTo(npc)'));
  assert.doesNotMatch(pick, /roomStation/);
  assert.match(pick, /walkTo\(p, me\.floor/);
});

test('each gender has fourteen different ready-made faces', () => {
  const men = presetsFor('male'), women = presetsFor('female');
  assert.equal(men.length, 14); assert.equal(women.length, 14);
  assert.equal(new Set([...men, ...women]).size, portraits.length);
  assert.equal(new Set(portraits.map(p => JSON.stringify(p))).size, 28);
  assert.equal(new Set(presetNames).size, 28);
  for (const i of women) assert.equal(portraits[i].beard, 'none');
});
