import test from 'node:test';
import assert from 'node:assert/strict';
import { planFor, buildNav, entryPoint } from '../src/interior-plans.js';
import { ACTIONS, newState, actionStatus, perform, dynamicActions } from '../src/game.js';
import { makeTraffic, strollAt } from '../src/town-traffic.js';
import { FURNITURE_KINDS } from '../src/interior-furniture.js';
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
      if (/roommate/.test(a.label) || /(on|with|from) your (TV|Game console|Home theatre|Treadmill|Washing machine|Microwave|Water dispenser)/.test(a.label)) continue; // these come with the thing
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

let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
test('traffic keeps moving, never overlaps and never runs anyone over', () => {
  for (const area of AREAS) {
    const F = planFor('lodge', { area }).floors[0], T = makeTraffic(F.traffic, F.w, rnd), travelled = T.cars.map(() => 0);
    const check = (person) => { for (const a of T.cars) {
      for (const b of T.cars) if (a !== b && a.lane === b.lane) assert.ok(Math.abs(a.x - b.x) > (a.len + b.len) / 2 - 0.05, `${area} ${a.kind} ${b.kind} touch`);
      if (person) assert.ok(Math.abs(a.x - person.x) > a.len / 2 || Math.abs(a.z - person.z) > a.wide / 2, `${area} ${a.kind} hit you`);
    } };
    for (let i = 0; i < 9000; i++) { const x0 = T.cars.map((c) => c.x); T.update(i % 50 ? 0.033 : 0.1); T.cars.forEach((c, k) => { travelled[k] += Math.min(5, Math.abs(c.x - x0[k])); }); check(); }
    travelled.forEach((d, k) => assert.ok(d > 200, `${area} ${T.cars[k].kind} got stuck ${d}`));
    // Stand on the road at every lane: drivers stop, honk, and carry on once you leave.
    for (const lane of F.traffic) {
      let person = { x: 0, z: lane.z }; while (T.at(person.x, person.z, 1.5) || T.cars.some((c) => c.lane === F.traffic.indexOf(lane) && (0 - c.x) * c.dir > 0 && (0 - c.x) * c.dir < 6)) T.update(0.033);
      let honked = false; for (let i = 0; i < 2400; i++) { T.update(0.033, person); check(person); honked ||= T.cars.some((c) => c.honk); }
      assert.ok(honked, `${area} lane ${lane.z}`);
    }
  }
});
test('pedestrians keep to walkable kerbs and stay in town', () => {
  for (const area of AREAS) {
    const plan = planFor('lodge', { area }), F = plan.floors[0], nav = buildNav(plan, 0); assert.ok(F.strollers.length >= 12);
    for (const s of F.strollers) for (let t = 0; t < 300; t += 0.7) { const { x } = strollAt(s, t); assert.ok(nav.walkable({ x, z: s.z }), `${area} ${x.toFixed(1)},${s.z}`); }
  }
});
test('every piece of street furniture and every vehicle has a model', () => {
  for (const area of AREAS) { const F = planFor('lodge', { area }).floors[0]; for (const k of [...F.items.map((i) => i[0]), ...F.traffic.flatMap((l) => l.kinds)]) assert.ok(/^(own|car):/.test(k) || FURNITURE_KINDS.includes(k), k); }
});
test('betting is limited to three tickets a day and the shop has the edge', () => {
  const bets = ACTIONS['area-giri'].filter((a) => /^Betting shop/.test(a.label)); assert.equal(bets.length, 3);
  for (const a of bets) {
    const s = newState('A', { gender: 'male', residence: 'giri' }); Object.assign(s, { here: 'giri', away: 'giri', day: 9, minutes: 720, money: 1e6 });
    const before = s.money; let r; for (let i = 0; i < 20000; i++) { s.bets = null; r = perform(s, a, () => {}, { clock: false }); assert.ok(r.msg); }
    assert.ok(s.money < before, a.label);
    s.money = 1e5; s.bets = null; for (let i = 0; i < 3; i++) { assert.equal(actionStatus(s, a).ok, true); perform(s, a, () => {}, { clock: false }); }
    for (const b of bets) assert.equal(actionStatus(s, b).ok, false);
    s.day++; assert.equal(actionStatus(s, a).ok, true);
  }
});
test('student shops really give you the thing: battery, gear, medicine', () => {
  const s = newState('A', { gender: 'male', residence: 'giri' }); Object.assign(s, { here: 'giri', away: 'giri', day: 9, minutes: 720, money: 1e5, battery: 5 });
  const go = (re, area = 'giri') => { const a = ACTIONS['area-' + area].find((x) => re.test(x.label)); assert.equal(actionStatus(s, a).ok, true, a.label); return perform(s, a, () => {}, { clock: false }); };
  go(/Phone shop: charge/); assert.equal(s.battery, 100);
  go(/Phone shop: buy a power bank/); assert.ok(s.gear.powerbank); assert.equal(s.money, 1e5 - 100 - 7000);
  s.sick = { kind: 'malaria', stage: 'mild', since: 0 }; go(/Chemist: buy drugs/); assert.equal(s.sick, null);
});
test('buying bread does not send you to your reading table', () => {
  const st = planFor('lodge', { area: 'giri' }).floors[0].stations, at = (l) => st.find((x) => new RegExp(x.pattern, 'i').test(l)).id;
  assert.equal(at('Bread & egg from the kiosk'), 'kiosk'); assert.equal(at('Bakery: hot bread & butter'), 'bakery'); assert.equal(at('Read at your reading table'), 'read');
});
test('customers at roadside stands and people on the walkway are never in the way of traffic', () => {
  for (const area of AREAS) {
    const plan = planFor('lodge', { area }), F = plan.floors[0], T = makeTraffic(F.traffic, F.w, rnd);
    for (const s of [...F.stations.filter((x) => x.at[1] > 11).map((x) => ({ x: x.at[0], z: x.at[1] })), plan.start])
      for (let i = 0; i < 1500; i++) { T.update(0.033, s); assert.ok(!T.cars.some((c) => c.waited > 0), `${area} ${s.x},${s.z}`); }
  }
});
