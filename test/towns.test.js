import test from 'node:test';
import assert from 'node:assert/strict';
import { planFor, buildNav, entryPoint } from '../src/interior-plans.js';
import { ACTIONS, newState, actionStatus, perform, dynamicActions } from '../src/game.js';
import { actionSecs } from '../src/realtime.js';

const AREAS = ['giri', 'iddo', 'gwagwalada'];
for (const area of AREAS) {
  const plan = planFor('lodge', { area }), floor = plan.floors[0], nav = buildNav(plan, 0), start = entryPoint(plan);
  test(`${area}: every person can be spoken to and every open room can be walked`, () => {
    for (const [x, z] of floor.people) assert.ok(nav.conversationPath(start, { x, z }), `${area} person ${x},${z}`);
    for (const { name, rect: [a, b, c, d] } of floor.rooms) {
      let open = 0, reached = 0;
      for (let x = a + 0.7; x < c - 0.5; x += 0.8) for (let z = b + 0.7; z < d - 0.5; z += 0.8) {
        if (!nav.walkable({ x, z })) continue;
        open++; const end = nav.path(start, { x, z }, true).at(-1);
        if (Math.hypot(end.x - x, end.z - z) < 2.2) reached++;
      }
      assert.ok(reached / open > 0.85, `${area} ${name} ${reached}/${open}`);
    }
  });
  test(`${area}: every activity has its own place in town`, () => {
    for (const a of ACTIONS['area-' + area]) {
      if (/roommate/.test(a.label)) continue;
      assert.ok(floor.stations.some((s) => new RegExp(s.pattern, 'i').test(a.label)), `${area}: nowhere to ${a.label}`);
    }
    const ids = floor.stations.map((s) => s.id); assert.equal(new Set(ids).size, ids.length);
  });
  test(`${area}: work pays once a day and nothing but sleep keeps you over three minutes`, () => {
    const s = newState('A', { gender: 'male', residence: area }); Object.assign(s, { here: area, away: area, day: 9, minutes: 19 * 60, energy: 90 });
    const job = ACTIONS['area-' + area].find((a) => /Serve customers/.test(a.label)), before = s.money;
    assert.equal(actionStatus(s, job).ok, true); perform(s, job, () => {}, { clock: false });
    assert.ok(s.money > before); assert.equal(actionStatus(s, job).ok, false);
    s.day++; assert.equal(actionStatus(s, job).ok, true);
    for (const a of ACTIONS['area-' + area]) if (!a.sleep && !a.ride) assert.ok(actionSecs(a, s) <= 180, `${a.label} ${actionSecs(a, s)}s`);
  });
}
test('dates and parties off campus are short, and the chapel opens on Sunday morning', () => {
  const s = newState('A', { gender: 'male', residence: 'gwagwalada' }); Object.assign(s, { here: 'gwagwalada', away: 'gwagwalada', day: 7, minutes: 600, partner: 'Aisha' });
  const extra = dynamicActions(s, 'area-gwagwalada'); assert.ok(extra.some((a) => /Date with/.test(a.label)));
  for (const a of extra) assert.ok(actionSecs(a, s) <= 180, `${a.label} ${actionSecs(a, s)}s`);
  const service = ACTIONS['area-gwagwalada'].find((a) => /Sunday service/.test(a.label));
  assert.equal(actionStatus(s, service).ok, true); s.day++; assert.equal(actionStatus(s, service).ok, false);
});
