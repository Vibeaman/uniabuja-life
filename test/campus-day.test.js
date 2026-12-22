import test from 'node:test';
import assert from 'node:assert/strict';
import { campusDay, openVenue, studentStops } from '../src/campus-day.js';
import { lectureStatus } from '../src/academics.js';
import { ACTIONS, actionStatus, newState, dynamicActions } from '../src/game.js';
import { PLANS, buildNav, entryPoint } from '../src/interior-plans.js';
import { LOCATIONS, nearestRoad, ROAD_HALF } from '../src/world.js';

const at = (day, minutes, changes) => ({ ...newState('Ada'), day, minutes, ...changes });

test('a term of reminders agrees with actual admission including relocations and cancellations', () => {
  let moved = 0, cancelled = 0;
  for (let day = 1; day <= 84; day++) {
    for (const l of campusDay(at(day, 0)).lessons) {
      const m = l.start * 60;
      if (l.status === 'Cancelled') {
        cancelled++;
        assert.notEqual(campusDay(at(day, m)).next?.start, l.start);
        assert.notEqual(campusDay(at(day, m)).session?.start, l.start);
        continue;
      }
      const start = at(day, m - 15), { next, session } = campusDay(start);
      assert.ok(lectureStatus(start, next.venue).ok);
      assert.equal(session.venue, next.venue);
      assert.equal(studentStops(1, campusDay(start), 'hostel-int')[0], next.venue);
      const last = at(day, m + 30);
      const seats = campusDay(last).session.seats;
      assert.equal(campusDay(last).next?.start === l.start, !seats.full);
      assert.equal(lectureStatus(last, l.venue).ok, !seats.full);
      assert.notEqual(campusDay(at(day, m + 31)).next?.start, l.start);
      assert.notEqual(campusDay(at(day, m, { attended: day + '-' + l.start })).next?.start, l.start);
      if (l.moved) {
        moved++;
        assert.equal(lectureStatus(start, start.faculty).ok, false);
      }
    }
  }
  assert.ok(moved && cancelled);
});

test('weekends and strikes suppress classes but campus activities continue', () => {
  for (const s of [at(6, 480), at(7, 480), at(1, 480, { strike: 1 })]) {
    assert.equal(campusDay(s).next, undefined);
    assert.equal(campusDay(s).session, undefined);
  }
  assert.equal(studentStops(0, campusDay(at(5, 760)), 'hostel-int')[0], 'mosque');
  assert.equal(campusDay(at(7, 960)).football, true);
  assert.equal(campusDay(at(7, 1110)).football, false);
  assert.equal(campusDay(at(1, 857)).rain, true);
  assert.equal(campusDay(at(1, 889)).rain, false);
  assert.equal(campusDay(at(16, 1013)).football, false);
});

test('every stop exists, and students go home at night', () => {
  const ids = new Set(LOCATIONS.map(l => l.id));
  for (let m = 0; m < 1440; m += 5) {
    const d = campusDay(at(1, m));
    for (let i = 0; i < 8; i++) {
      const stops = studentStops(i, d, 'hostel-ng');
      for (const id of stops) assert.ok(ids.has(id));
      if (d.night) assert.deepEqual(stops, ['hostel-ng']);
      if (m < 390 || m >= 1260) assert.ok(!stops.includes('keke'));
    }
  }
});

test('market gates respect half hours and individual stalls keep their own hours', () => {
  const food = ACTIONS.market.find(a => a.label.startsWith('Mai shai: indomie'));
  for (const [m, ok] of [[399,false], [400,true], [1409,true], [1410,false]]) {
    assert.equal(openVenue('market', m), ok);
    assert.equal(actionStatus(at(2, m), food).ok, ok);
  }
  assert.equal(actionStatus(at(2, 405), ACTIONS.market[0]).ok, false);
});

test('students can reach lecture seats from the entrance and tap Attend at each venue', () => {
  for (const type of ['faculty', 'sug', 'library', 'senate']) {
    const plan = PLANS[type], floor = plan.floors[0], nav = buildNav(plan, 0);
    assert.ok(floor.stations.some(s => new RegExp(s.pattern, 'i').test('Attend GST 111')));
    for (const [x,z,,pose,role] of floor.people) if (role === 'lecturer' || (pose === 'sit' && x < 0)) {
      assert.ok(nav.path(entryPoint(plan), { x,z })?.length);
    }
  }
});

test('park passengers board, alight and resume walking, then take shelter and go home', async t => {
  const { Scene, Group } = await import('three');
  const { createCampusNpcs, campusTraffic } = await import('../src/campus-npcs.js');
  const { createNavigator } = await import('../src/navigation.js');
  // Only canvas textures need a browser. Exercise the actual scene graph and movement.
  const ctx = new Proxy({ measureText: () => ({ width: 80 }) }, { get: (obj, key) => obj[key] ?? (() => {}) });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  t.after(() => { delete globalThis.document; });
  const locations = LOCATIONS.map(l => ({ ...l, doorPoint: {
    x: l.x + l.door[0] * (l.w / 2 + 2.5), z: l.z + l.door[1] * (l.d / 2 + 2.5),
  } }));
  const scene = new Scene(), player = new Group(), camera = new Group();
  const students = createCampusNpcs(scene, { locations }, createNavigator([], [{ x: 5.5, z: 85, r: .15 }]));
  const tick = campusTraffic(scene, students);
  function advance(minute, seconds) {
    const day = campusDay(at(1, minute));
    for (let i = 0; i < seconds * 10; i++) tick(.1, player, camera, day);
  }
  advance(420, 12);
  const aboard = students.filter(n => n.aboard);
  assert.equal(aboard.length, 2);
  assert.ok(aboard.every(n => n.mesh.parent !== scene));
  const shuttle = aboard[0].mesh.parent;
  const day = campusDay(at(1, 420));
  for (let i = 0; i < 130; i++) {
    tick(.1, player, camera, day);
    const { x, z } = shuttle.position;
    assert.ok(nearestRoad(x, z).dist < ROAD_HALF, 'shuttle left the campus road');
  }
  assert.ok(aboard.every(n => !n.aboard && n.mesh.parent === scene && n.route));
  advance(857, 40);
  assert.ok(students.every(n => !n.mesh.visible));
  advance(975, 10);
  assert.ok(students.some(n => n.mesh.visible && n.loc.id === 'sports'));
  advance(1380, 120);
  assert.ok(students.every(n => !n.mesh.visible && n.loc.id === n.home));
});

test('early arrivals see the same room and start time as the map before admission opens', () => {
  const attend = ACTIONS.faculty.find(a => a.lecture);
  let cases = 0;
  for (let day = 1; day <= 84; day++) {
    const s = at(day, 0);
    const first = campusDay(s).next;
    if (!first?.moved || !LOCATIONS.some(l => l.id === first.venue && l.actions === 'faculty')) continue;
    s.minutes = first.start * 60 - 16;
    s.here = first.venue;
    const early = actionStatus(s, attend);
    assert.equal(early.ok, false);
    assert.ok(early.reason.includes(first.code) && early.reason.includes('here'), early.reason);
    assert.ok(early.reason.includes(String(first.start).padStart(2, '0') + ':00'));
    assert.ok(actionStatus({ ...s, here: s.faculty }, attend).reason.includes(first.place));
    s.minutes++;
    assert.equal(actionStatus(s, attend).ok, true);
    assert.equal(actionStatus({ ...s, here: s.faculty }, attend).ok, false);
    cases++;
  }
  assert.ok(cases > 0);
});

test('moved lessons offer one attendance action at the venue before and during class', () => {
  const seen = new Set();
  for (let day = 1; day <= 365; day++) {
    const s = at(day, 0);
    const next = campusDay(s).next;
    if (!next?.moved) continue;
    const key = LOCATIONS.find(l => l.id === next.venue).actions;
    if (seen.has(key)) continue;
    seen.add(key);
    s.here = next.venue;
    for (const offset of [-20, -15, 0, 30]) {
      s.minutes = next.start * 60 + offset;
      const actions = [...ACTIONS[key], ...dynamicActions(s, key)].filter(a => a.lecture);
      assert.equal(actions.length, 1, key);
      assert.equal(actionStatus(s, actions[0]).ok, offset >= -15 && !campusDay(s).session.seats.full);
    }
  }
  for (const key of ['faculty', 'halls', 'library', 'sug', 'senate']) assert.ok(seen.has(key), key);
});
