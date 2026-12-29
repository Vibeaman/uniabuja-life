import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNav, planFor } from '../src/interior-plans.js';
import { clipWall, fitHome } from '../src/my-home.js';
import { trayCount, trayHtml } from '../src/tray.js';
const room = { layout: 'cosy', equipped: {}, place: {}, things: {} };
test('every house shows by itself, with nothing of the street, and everything in it can be reached', () => {
  for (const house of ['faceme', 'selfcon', 'mini', 'flat', 'duplex']) for (const area of ['giri', 'iddo', 'gwagwalada']) {
    const whole = planFor('lodge', { area, house, room }), p = planFor('lodge', { area, house, room, alone: true }), nav = buildNav(p, 0), [x1, z1, x2, z2] = p.frame;
    assert.equal(x2 - x1, 18); assert.equal(z2 - z1, 12); assert.equal(p.floors.length, whole.floors.length); assert.ok(!p.town && !p.clubAt && !p.floors[0].traffic && !p.floors[0].strollers);
    for (const f of p.floors) for (const i of f.items) assert.ok(i[1] >= x1 && i[1] <= x2 && i[2] >= z1 && i[2] <= z2, house + ' ' + i[0]);
    for (const s of p.floors[0].stations) { assert.ok(nav.path(p.start, { x: s.at[0], z: s.at[1] }, true), `${house} ${s.id}`); assert.deepEqual(s.at, whole.floors[0].stations.find((w) => w.id === s.id).at, 'the same place as on the street'); }
    assert.ok(!nav.walkable({ x: x2 + 2, z: z2 + 2 }), 'nobody wanders off the plot');
  }
});
test('a hostel shows your own room, on its own floor, and lets you out into the corridor', () => {
  const p = planFor('hostel', { room, alone: true }), nav = buildNav(p, 1); assert.equal(p.homeFloor, 1); assert.deepEqual(p.floors.map((f) => f.rooms.length), [0, 1]);
  assert.ok(nav.walkable(p.start)); assert.ok(buildNav(planFor('hostel', { room }), 1).walkable(p.outside)); assert.deepEqual(p.floors[1].stations.map((s) => s.id).sort(), ['bed', 'read']);
  assert.ok(!planFor('hostel', { visitor: true, alone: true }).alone, 'a visitor has no room here'); assert.ok(!planFor('library', { alone: true }).alone);
});
test('walls are cut at the edge of the home and keep their doors', () => {
  assert.deepEqual(clipWall([0, 2, 20, 2, [[3, 1], [15, 1]]], [0, 0, 10, 10]), [0, 2, 10, 2, [[3, 1]], undefined]); assert.equal(clipWall([0, 12, 20, 12], [0, 0, 10, 10]), null);
  for (const az of [0, 1, 2, 4]) { const w = fitHome([-9, -6, 9, 6], az, .95, .46); assert.ok(w > 6 && w < 13); }
});
test('the drop-down counts only what is waiting, and nothing typed can become part of the page', () => {
  assert.equal(trayCount([{ n: 3 }, { quiet: true }, {}, { n: 0 }]), 4); const h = trayHtml((t) => String(t).replace(/</g, '&lt;'), [{ key: 'a', icon: '🎁', title: '<img>', label: 'Go' }, { key: 'b', icon: '🔔', title: 'x' }], { time: '3', line: 'y' });
  assert.doesNotMatch(h, /<img/); assert.match(h, /tr-go" data-tray="a"/); assert.match(h, /tr-row" data-tray="b"/);
});
