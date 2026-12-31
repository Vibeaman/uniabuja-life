import { routeSeconds } from '../src/realtime.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the actual frame handlers with a small scene instead of a WebGL canvas.
const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
function handler(name, context) {
  context.occupied ??= () => context.taskActive?.() ?? false;
  context.realPeople ??= () => [];
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1);
  const end = source.indexOf('\n}', start);
  return runInNewContext('(' + source.slice(start, end + 2) + ')', context);
}
const noop = () => {};
function scene() {
  const s = {
    phoneApp: 'chats', panelOpen: false, busy: false, keys: new Set(), joy: { x: 0, y: 0 },
    player: { position: { x: 0, z: 0 }, rotation: {}, userData: {} }, cam: { yaw: 0, dist: 20 },
    travelRoute: [{ x: 9, z: 0 }], travelLoc: null, travelPerson: null, moving: false, isRunning: false,
    riding: null, exhausted: false, walkPhase: 0, autoPlan: null, KEKE_SPEED: 11,
    freeTarget: { x: 0, z: 0 }, clamp: (n, a, b) => Math.max(a, Math.min(n, b)),
    animateWalk: noop, resolve: noop, lerpAngle: noop, audio: { sfx: { step: noop } },
    performance: { now: () => 0 }, taskActive: () => false, pauseAuto: noop,
    stopTravel: () => { s.travelRoute = []; }, guideTo: noop, toast: noop, save: noop, trackAll: noop, recordRide: noop,
  };
  s.rode = () => { s.trackAll({ type: 'ride' }); s.recordRide(s.state); }; // as in main.js
  return s;
}

test('walking and keke trips reach the destination with the phone open', () => {
  for (const riding of [null, { mesh: { position: {} }, onboard: true }]) {
    const s = scene();
    s.riding = riding;
    s.state = { rides: 0 };
    s.events = [];
    s.trackAll = e => s.events.push(e.type);
    s.recordRide = state => state.rides++;
    const tick = handler('updatePlayer', s);
    tick(0.1);
    assert.equal(s.player.position.x, riding ? 1.1 : 0.45);
    for (let i = 0; i < 25; i++) tick(0.1);
    assert.equal(s.player.position.x, 9);
    assert.equal(s.travelRoute.length, 0);
    assert.equal(s.phoneApp, 'chats');
    assert.equal(s.state.rides, riding ? 1 : 0);
    assert.deepEqual(s.events, riding ? ['ride'] : []);
  }
});

test('panning the map keeps a route, manual steering still cancels it', () => {
  const s = scene();
  s.phoneApp = null;
  s.cam.free = true;
  s.keys.add('KeyW');
  const tick = handler('updatePlayer', s);
  tick(0.1);
  assert.ok(s.freeTarget.z < 0 && s.player.position.x > 0);
  assert.equal(s.travelRoute.length, 1);
  s.cam.free = false;
  s.phoneApp = 'wallet';
  tick(0.1);
  assert.ok(s.player.position.z < 0);
  assert.equal(s.travelRoute.length, 0);
});

test('automatic care still plans movement while browsing', () => {
  for (const free of [true, false]) {
    const s = Object.assign(scene(), {
      state: {}, autoNext: 0, autoPause: 0, autoBusy: false, collapsing: false,
      document: { getElementById: noop, querySelector: noop }, travelRoute: [],
      AREAS: [], autoPlaces: noop, autoWalking: false, $: () => ({}),
      pickPlan: () => ({ place: { dist: 30, L: { doorPoint: { x: 30, z: 0 } } } }),
      walkTo: p => { assert.ok(s.autoWalking); s.travelRoute.push(p); },
    });
    s.cam.free = free;
    handler('autoTick', s)(1500);
    assert.equal(s.travelRoute[0].x, 30);
  }
});

test('a hostel opponent finishes its turn without redrawing a different app', () => {
  const game = { id: 'ayo', st: { turn: 1 } };
  const s = {
    gameTimer: 0, clearTimeout: noop, setTimeout: fn => { s.next = fn; },
    gameOn: () => game, checkOver: noop, state: {}, phoneApp: 'games',
    aiStep: () => { game.st.turn = 0; }, renderPhone: () => assert.fail('replaced current app'),
  };
  handler('runGame', s)();
  s.phoneApp = 'chats';
  s.next();
  assert.equal(game.st.turn, 0);
});

import { createNavigator } from '../src/navigation.js';

test('paths respect the same rectangular limits as manual movement', () => {
  const bounds = { minX: -124.5, maxX: 124.5, minZ: -104.5, maxZ: 118 };
  const nav = createNavigator([], [], { bounds });
  const start = { x: 0, z: 0 };
  for (const p of [{ x: 125, z: 0 }, { x: -125, z: 0 }, { x: 0, z: -105 }, { x: 0, z: 119 }])
    assert.equal(nav.route(start, p), null);
  assert.ok(nav.route(start, { x: 36, z: 107.5 }), 'outside park remains accessible');
});

test('campus ride includes both walks, changes status and credits one ride', () => {
  const s = scene(), status = {}, mesh = { position: {} };
  Object.assign(s, {
    roadRoute: () => [{ x: 4.5, z: 0 }, { x: 15.5, z: 0 }],
    keepRight: points => points, navigator: { route: (_, to) => [{ ...to }] },
    departureNavigator: { clear: () => true }, WALK_SPEED: 4.5,
    $: () => status, travelLoc: { name: 'Library' }, state: { rides: 0 },
    recordRide: state => state.rides++, trackAll: noop, riding: { mesh, onboard: false },
  });
  const plan = handler('planCampusRide', s);
  const to = { x: 20, z: 0 };
  const ride = plan(s.player.position, to);
  assert.equal(ride.seconds, 3);
  s.exhausted = true;
  assert.equal(plan(s.player.position, to).seconds, 4);
  s.exhausted = false;
  s.travelRoute = ride.points;
  s.player.add = s.player.remove = obj => assert.equal(obj, mesh);
  const tick = handler('updatePlayer', s);
  const phases = new Set();
  for (let i = 0; i < 40; i++) { tick(.1); phases.add(status.textContent); }
  assert.ok(phases.has('🛺 Riding to Library'));
  assert.ok(phases.has('Walking to Library'));
  assert.equal(s.player.position.x, 20);
  assert.equal(s.state.rides, 1);
  s.departureNavigator.clear = () => false;
  assert.equal(plan(s.player.position, to), null);
  s.roadRoute = () => null;
  assert.equal(plan(s.player.position, to), null);
});

test('camera eases equally at 30 and 60 fps, and never shakes when frames are uneven', () => {
  function rig() {
    const player = { position: new THREE.Vector3() }, cam = { free: false, pitch: .6, yaw: 0, dist: 25 }, camera = new THREE.PerspectiveCamera(60, 1, .1, 600);
    const tick = handler('updateCamera', { riding: null, updateSightPlanes: noop, sightPlanes: [], state: {}, cam, player, camera, Math, clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
      camTarget: new THREE.Vector3(), camDesired: new THREE.Vector3(), camOffset: new THREE.Vector3() });
    tick(true); return { player, cam, camera, tick };
  }
  const turn = (fps) => { const r = rig(); r.cam.yaw = 1; for (let i = 0; i < fps / 10; i++) r.tick(false, 1 / fps); return r.camera.position; };
  assert.ok(turn(30).distanceTo(turn(60)) < 1e-6);
  // Walking at a steady speed with uneven frames: the camera keeps exactly the same distance.
  const r = rig(), gap = r.camera.position.clone();
  for (const dt of [1 / 60, 1 / 30, 1 / 20, 1 / 60, 1 / 25, 1 / 60]) { r.player.position.x += 6 * dt; r.tick(false, dt); assert.ok(r.camera.position.clone().sub(r.player.position).distanceTo(gap) < 1e-9); }
  assert.ok(r.camera.near > 1 && r.camera.near < 3);
});

const indoorSource = readFileSync(new URL('../src/interiors.js', import.meta.url), 'utf8');
function indoorHandler(name, context) {
  context.occupied ??= () => context.routine?.active() ?? false;
  const start = indoorSource.indexOf('  function ' + name + '(');
  assert.notEqual(start, -1);
  return runInNewContext('(' + indoorSource.slice(start, indoorSource.indexOf('\n  }', start) + 4) + ')', context);
}

test('indoor walks spend the full step across short corners and stop exactly at the fixture', () => {
  const advance = indoorHandler('advancePath', {});
  const student = { x: 0, z: 0, path: [{ x: 0, z: 0 }, { x: .1, z: 0 }, { x: .1, z: .4 }] };
  const model = { rotation: {} };
  assert.equal(advance(student, .25, model), .25);
  assert.equal(student.z, .15);
  assert.equal(advance(student, .5, model), .25);
  assert.equal(student.path.length, 0);
  assert.equal(student.z, .4);
  assert.equal(advance(student, .5, model), 0);
});

test('a student blocked by furniture stays idle and silent', () => {
  const frames = [], sounds = [];
  const context = { me: { phase: 0 }, player: {}, stepT: 0, SOFT: new Set(), surfaceAt: () => 'tile',
    animateWalk: (_, phase, weight) => frames.push(weight), sound: { sfx: { step: s => sounds.push(s) } } };
  const feedback = indoorHandler('walkFeedback', context);
  feedback(0);
  assert.deepEqual(frames, [0]);
  assert.deepEqual(sounds, []);
  feedback(.26);
  assert.deepEqual(frames, [0, 1]);
  assert.deepEqual(sounds, ['hard']);
});

test('outdoor travel uses the rest of a frame after turns and arrives once', () => {
  for (const fps of [10, 30, 60]) {
    const s = scene();
    let arrivals = 0;
    { const stop = s.stopTravel; s.stopTravel = () => { arrivals++; stop(); }; }
    s.travelRoute = [{ x: 0, z: 0 }, { x: .1, z: 0 }, { x: .1, z: .2 }, { x: 1, z: .2 }];
    const tick = handler('updatePlayer', s);
    for (let i = 0; i < fps / 10; i++) tick(1 / fps);
    assert.ok(Math.abs(s.player.position.x - .25) < 1e-8);
    assert.equal(s.player.position.z, .2);
    for (let i = 0; i < fps; i++) tick(1 / fps);
    assert.equal(arrivals, 1);
    assert.equal(s.travelRoute.length, 0);
  }
});

test('manual movement into a solid wall is silent and does not count as running', () => {
  const s = scene();
  s.travelRoute = [];
  s.keys.add('KeyW'); s.keys.add('ShiftLeft');
  s.resolve = p => { p.z = 0; };
  s.audio.sfx.step = () => assert.fail('footstep while blocked');
  const tick = handler('updatePlayer', s);
  for (let i = 0; i < 10; i++) tick(.1);
  assert.equal(s.moving, false);
  assert.equal(s.walkPhase, 0);
});

test('stopping a trip clears the route, destination and direction arrow', () => {
  const s = scene();
  s.routeLine = { visible: true };
  s.destinationRing = { visible: true };
  s.guide = { name: 'Science' };
  s.guideTo = value => { s.guide = value; };
  s.$ = () => ({ classList: { add: noop } });
  handler('stopTravel', s)();
  assert.equal(s.guide, null);
  assert.equal(s.destinationRing.visible, false);
  assert.equal(s.travelRoute.length, 0);
});

test('pickup and drop-off can share one frame without using the wrong speed', () => {
  const s = scene(), calls = [];
  s.$ = () => ({});
  s.travelLoc = { name: 'Library' };
  s.riding = { mesh: { position: {} }, onboard: false };
  s.player.add = () => calls.push('pickup');
  s.player.remove = () => calls.push('dropoff');
  s.travelRoute = [{ x: .09, z: 0, pickup: true }, { x: .64, z: 0, dropoff: true }, { x: 2, z: 0 }];
  handler('updatePlayer', s)(.1);
  assert.deepEqual(calls, ['pickup', 'dropoff']);
  assert.ok(Math.abs(s.player.position.x - .775) < 1e-8);
  assert.equal(s.travelRoute.length, 1);
  assert.ok(Math.abs(s.walkPhase - .225 * 2.2) < 1e-8);
});

import { PLANS, buildNav, entryPoint, landing, footprint } from '../src/interior-plans.js';

test('indoor conversations go around walls and can pass through open doors', () => {
  const nav = buildNav({ entrance: 0, floors: [{ items: [], walls: [[0, -6, 0, 6, [[2, 1.5]]]] }] }, 0);
  const from = { x: -.6, z: 0 }, person = { x: .6, z: 0 };
  assert.equal(nav.canTalk(from, person), false);
  assert.equal(nav.canTalk({ x: -.6, z: 2 }, { x: .6, z: 2 }), true);
  const route = nav.conversationPath(from, person);
  assert.ok(route.some(p => p.z > 1));
  assert.ok(route.at(-1).x > 0);
});

test('every awake floor-plan character has a clear conversation route from the entrance or stairs', () => {
  for (const [name, plan] of Object.entries(PLANS)) plan.floors.forEach((floor, i) => {
    const nav = buildNav(plan, i);
    for (const [x, z, , pose] of floor.people || []) {
      if (pose === 'lie') continue;
      const label = [name, i, x, z].join(' ');
      let prev = i ? landing() : entryPoint(plan);
      const route = nav.conversationPath(prev, { x, z });
      assert.ok(route, label);
      for (const point of route) {
        assert.ok(nav.clear(prev, point), label);
        prev = point;
      }
      assert.ok(nav.canTalk(prev, { x, z }), label);
    }
  });
});

test('a character who walked away cannot open a remote conversation', () => {
  const me = { floor: 0, x: 0, z: 0 }, npc = { name: 'Sani', title: 'Student' };
  const nav = buildNav({ entrance: 0, floors: [{ walls: [], items: [] }] }, 0);
  const ch = { visible: true, position: { x: 4, z: 0 } }, status = {};
  const talk = indoorHandler('talkTo', { me, onLeaveTalk: noop, floors: [{ nav, people: [{ ch, npc }] }],
    pending: null, routine: { active: () => false }, selected: null, held: new Set(), status,
    player: { rotation: {} }, sound: null, onTalk: () => assert.fail('remote greeting') });
  talk(npc);
  Object.assign(me, me.path.at(-1));
  ch.position.x = -4;
  me.after();
  assert.match(status.textContent, /moved away/);
});

test('face the chosen fixture from the actual stopping point', () => {
  const items = [['wc', -2, -5, 0, 'bath'], ['wc', 2, -5, 0, 'bath']];
  const face = indoorHandler('faceToward', { plan: { floors: [{ items }] }, footprint, me: { x: 2, z: -3 } });
  assert.equal(face({ floor: 0, id: 'bath', at: [0, -3] }, items[1]), Math.PI);
});

import { campusDay } from '../src/campus-day.js';
import { activity } from '../src/pocket.js';
import { ACTIONS, newState, actionStatus } from '../src/game.js';
import { rideQuote } from '../src/economy.js';

test('sports practice, crowds, live matches and the map agree through the day', () => {
  const people = ['coach', 'jog', 'play', 'cheer', 'idle'].map(act => ({ act, ch: {} }));
  const match = { ball: {} };
  const schedule = indoorHandler('scheduleRoom', {
    type: 'sports', floors: [{ people, match }], quiet: false, currentLesson: undefined
  });
  const watch = ACTIONS.sports.find(a => a.label === 'Watch a match');
  const state = newState('Ada');
  for (const [day, minutes, count] of [[7,359,0], [7,360,2], [7,493,2], [7,960,5],
    [7,1109,5], [7,1110,2], [7,1199,2], [7,1200,0], [16,1013,0]]) {
    Object.assign(state, { day, minutes });
    const now = campusDay(state);
    schedule({ ...now, open: true });
    const label = day + '/' + minutes;
    assert.deepEqual(people.filter(p => p.ch.visible).map(p => p.act),
      people.slice(0, count).map(p => p.act), label);
    assert.equal(match.ball.visible, count === 5, label);
    assert.equal(actionStatus(state, watch).ok, count === 5, label);
    assert.equal(activity('sports', now), count === 5 ? '⚽ Five-a-side' : count ? '🏃 Track practice' : '', label);
  }
});

test('unavailable school bus does not suggest an on-campus okada', () => {
  for (const area of ['giri', 'iddo']) {
    const quote = rideQuote(newState('Ada'), 'bus', { area, offCampus: true, fare: 300, mins: 15 });
    assert.equal(quote.ok, false);
    assert.doesNotMatch(quote.reason, /okada/i);
  }
});

test('a 134 m route matches the 30 second estimate even on slow frames', () => {
  const budget = routeSeconds;
  for (const fps of [3, 5, 10, 30, 60]) {
    const s = scene(), tick = handler('updatePlayer', s);
    s.travelRoute = [{ x: 34, z: 0 }, { x: 34, z: 100 }];
    const dt = 1 / fps;
    for (let i = 0; i < 29 * fps; i++) tick(Math.min(dt, .1), budget(dt, false));
    assert.ok(Math.abs(s.player.position.z - 96.5) < 1e-6);
    for (let i = 0; i < fps; i++) tick(Math.min(dt, .1), budget(dt, false));
    assert.equal(s.travelRoute.length, 0);
    assert.equal(s.player.position.z, 100);
  }
  assert.equal(budget(.4, true), .1);
  assert.equal(budget(20, false), .1);
  assert.equal(budget(.7, false), .5);
  const s = scene();
  s.keys.add('KeyW');
  handler('updatePlayer', s)(.1, .5);
  assert.equal(s.player.position.z, -.45);
});

test('follow view clears foreground roofs and canopy while preserving the ground, sides and background', () => {
  class Vec {
    set(x, y, z) { Object.assign(this, { x, y, z }); return this; }
    copy(v) { return this.set(v.x, v.y, v.z); }
    negate() { return this.set(-this.x, -this.y, -this.z); }
    subVectors(a, b) { return this.set(a.x-b.x, a.y-b.y, a.z-b.z); }
    crossVectors(a, b) { return this.set(a.y*b.z-a.z*b.y, a.z*b.x-a.x*b.z, a.x*b.y-a.y*b.x); }
    normalize() {
      const len = Math.hypot(this.x, this.y, this.z);
      return this.set(this.x/len, this.y/len, this.z/len);
    }
    dot(v) { return this.x*v.x + this.y*v.y + this.z*v.z; }
  }
  const update = handler('updateSightPlanes', {}), cut = handler('inCutaway', {});
  const planes = Array.from({ length: 6 }, () => ({
    normal: new Vec().set(0, -1, 0), constant: .35,
    distanceToPoint(p) { return this.normal.dot(p) + this.constant; }
  }));
  const target = { x: 1.9, y: 1.7, z: 3.5 };
  for (const angle of [0, Math.PI/2, Math.PI, -Math.PI/2]) {
    const point = (d, y, side = 0) => ({
      x: target.x + d*Math.sin(angle) + side*Math.cos(angle), y,
      z: target.z + d*Math.cos(angle) - side*Math.sin(angle)
    });
    const eye = point(12, 23);
    update(planes, eye, target, true);
    assert.ok(cut(point(6, 12), planes));
    assert.ok(cut(point(0, 4), planes));
    assert.ok(!cut(point(6, 12, 3), planes));
    assert.ok(!cut(point(-3, 2), planes));
    update(planes, point(10, 2.5), target, true);
    assert.ok(!cut(point(2, .05), planes));
    update(planes, eye, target, false);
    assert.ok(!cut(point(6, 12), planes));
  }
});

test('faculty notices describe the actual room and study group between lectures', () => {
  const people = ['stand', 'sit', 'sit', 'sit'].map(pose => ({ x: -2, pose, ch: {} }));
  let room = 'Lobby';
  const context = { floors: [{ people }], type: 'faculty', currentLesson: undefined,
    status: {}, quiet: false, me: { floor: 0 }, roomAt: () => room };
  const schedule = indoorHandler('scheduleRoom', context);
  const note = indoorHandler('roomNote', context);
  schedule({ minutes: 504 });
  assert.equal(people.filter(p => p.ch.visible).length, 2);
  assert.equal(people[0].ch.visible, false);
  assert.match(note(), /lobby/i);
  room = 'Lecture hall';
  assert.match(note(), /studying/);
  schedule({ minutes: 540, lesson: { start: 9, until: -20, code: 'GST', place: 'Arts' } });
  assert.ok(people.every(p => p.ch.visible));
  schedule({ minutes: 1140 });
  assert.ok(people.every(p => !p.ch.visible));
  assert.match(note(), /No lecture/);
});

test('switching rooms mid-walk drops the old action before opening the new choices', async () => {
  let busy = true, opened, arrived;
  const target = { id: 'shop', floor: 0, label: 'Shop' };
  const ctx = {
    me: { path: [{ x: 1 }], after: () => assert.fail('old action ran') },
    selected: {}, held: new Set(), floors: [{ markers: [] }], status: {},
    disposed: false, queueMicrotask, routine: { active: () => false },
    stationAt: () => target, onStation: s => { if (!busy) opened = s.id; },
  };
  const old = new Promise(resolve => { ctx.pending = resolve; });
  old.then(result => { arrived = result; busy = false; });
  for (const name of ['cancelApproach', 'redirectApproach', 'goStation']) ctx[name] = indoorHandler(name, ctx);
  ctx.goStation(target);
  await old;
  assert.equal(arrived, false);
  assert.equal(ctx.me.path.length, 0);
  assert.equal(ctx.me.after, null);
  assert.equal(opened, 'shop');
});

test('a floor tap replaces an approach but cannot interrupt an active routine', async () => {
  let acting = true;
  const ctx = {
    me: { floor: 0, path: [], after: noop }, status: {}, routine: { active: () => acting },
    onLeaveTalk: () => { ctx.left = true; },
    cast: () => [{ object: {}, point: { x: 3, z: 2 } }], firstUseful: hits => hits[0],
    tagOf: () => ({}), plan: { floors: [{}], entrance: 0 }, W: 20, D: 20,
    roomAt: () => 'Plaza', roomStation: () => null, thingAt: () => null, selected: {}, frame: null,
    floors: [{ nav: { path: (_, p) => [p] } }],
  };
  const old = new Promise(resolve => { ctx.pending = resolve; });
  for (const name of ['cancelApproach', 'walkTo', 'pick']) ctx[name] = indoorHandler(name, ctx);
  ctx.pick({});
  assert.equal(ctx.me.after, noop);
  assert.equal(ctx.left, undefined);
  acting = false;
  ctx.pick({});
  assert.equal(await old, false);
  assert.equal(ctx.me.path[0].x, 3);
  assert.equal(ctx.left, true);
  assert.equal(ctx.me.after(), undefined);
  assert.equal(ctx.status.textContent, 'Plaza');
});

test('short task countdown tracks time across slow frames and clears on expiry', () => {
  let now = 123, saved = 0;
  const nodes = { '.tp-txt': {}, '.tp-time': {}, '.tp-stop': { setAttribute: noop } };
  const ctx = {
    state: { task: { until: 8123, label: 'Read', icon: '📚' } }, Date: { now: () => now },
    taskActive: () => now < 8123, fmtLeft: ms => Math.ceil(ms / 1000) + 's',
    taskEl: { firstChild: true, querySelector: key => nodes[key], classList: { add: noop, remove: noop } },
    nextTaskPaint: 0, save: () => saved++,
  };
  const paint = handler('paintTask', ctx);
  paint();
  assert.equal(ctx.nextTaskPaint, 1123);
  now = 7240;
  paint();
  assert.equal(nodes['.tp-time'].textContent, '1s left');
  assert.equal(ctx.nextTaskPaint, 8123);
  now = 8123;
  paint();
  assert.equal(ctx.state.task, null);
  assert.equal(saved, 1);
});

test('indoor walks keep pace on slow phones, including corners and a single arrival', () => {
  for (const fps of [3, 5, 10, 30, 60]) {
    let arrivals = 0, travelled = 0;
    const me = { x: 0, z: 0, path: [{ x: .25, z: 0 }, { x: .25, z: 10 }], after: () => arrivals++ };
    const walk = indoorHandler('followPath', {
      me, routeSeconds, player: { rotation: {} }, advancePath: indoorHandler('advancePath', {}),
      walkFeedback: d => { travelled += d; },
    });
    for (let i = 0; i < 3 * fps; i++) walk(1 / fps, false);
    assert.ok(Math.abs(travelled - 7.8) < 1e-6);
    assert.equal(arrivals, 0);
    for (let i = 0; i < fps; i++) walk(1 / fps, false);
    assert.equal(me.z, 10);
    assert.equal(arrivals, 1);
    assert.equal(me.after, null);
  }
});

test('resuming a hostel walk cannot skip straight to the door', () => {
  const me = { x: 0, z: 0, path: [{ x: 1, z: 0 }], after: () => assert.fail('premature exit') };
  const walk = indoorHandler('followPath', {
    me, routeSeconds, player: { rotation: {} }, advancePath: indoorHandler('advancePath', {}), walkFeedback: noop,
  });
  walk(.45, true);
  assert.equal(me.x, .26);
  walk(90, false);
  assert.equal(me.x, .52);
});

test('the full greeting stays in the action sheet as plain text', () => {
  const nodes = [];
  const append = handler('appendGreeting', { document: { createElement: () => ({ setAttribute: noop }) } });
  const box = { append: node => nodes.push(node) };
  const line = 'Where is the lecture? <Meet at the hostel> ' + 'Long line '.repeat(20);
  append(box, line);
  append(box, undefined);
  assert.equal(nodes.length,1);
  assert.equal(nodes[0].className,'npc-greeting');
  assert.equal(nodes[0].textContent, '“' + line + '”');
  assert.equal(nodes[0].innerHTML,undefined);
});

test('a walking student waits during approach, chat and wave, then resumes', () => {
  const p = { npc:{id:'student'}, pose:'walk', phase:1.2, ch:{position:{x:1,z:1},rotation:{y:0}} };
  let speaking = false, idle = 0;
  const ctx = { me:{x:2,z:1,after:{person:p}}, gesture:null, talkingTo:id => speaking && id === 'student',
    lerpAngle:(a,b,k)=>a+(b-a)*k, animateWalk:()=>idle++ };
  const attend = indoorHandler('attending',ctx);
  assert.ok(attend(p,.12));
  assert.equal(p.ch.rotation.y,Math.PI/2);
  ctx.me.after = null;
  speaking = true;
  assert.ok(attend(p,.12));
  speaking = false;
  ctx.gesture = {P:p};
  assert.ok(attend(p,.12));
  assert.equal(idle,2);
  ctx.gesture = null;
  assert.equal(attend(p,.12),false);
  assert.equal(p.phase,1.2);
  speaking = true;
  p.pose = 'sit';
  assert.equal(attend(p,.12),false);
});

test('social choices require a visible student in reach on the current floor', () => {
  const nav = buildNav({entrance:0,floors:[{items:[],walls:[[0,-6,0,6]]}]},0);
  const p = {npc:{id:'student'},ch:{visible:true,position:{x:-1,z:0}}};
  const me = {floor:0,x:-.4,z:0};
  const can = indoorHandler('canConverse',{me,floors:[{nav,people:[p]},{nav,people:[]}]});
  assert.ok(can('student'));
  p.ch.visible = false;
  assert.equal(can('student'),false);
  p.ch.visible = true;
  me.x = .4;
  assert.equal(can('student'),false);
  me.x = -5;
  assert.equal(can('student'),false);
  me.floor = 1;
  assert.equal(can('student'),false);
});

import * as THREE from 'three';

test('outdoor taps pick the visible student in front of a building and skip hidden parts and passengers', () => {
  const make = z => {
    const mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshBasicMaterial()));
    mesh.position.z = z;
    mesh.updateMatrixWorld(true);
    return {mesh};
  };
  const near = make(4), far = make(0);
  const ray = new THREE.Raycaster(new THREE.Vector3(0,0,8),new THREE.Vector3(0,0,-1));
  const pick = handler('tappedPerson',{});
  assert.equal(pick(ray,[far,near],6),near);
  assert.equal(pick(ray,[near,far],3),null);
  near.mesh.children[0].visible = false;
  assert.equal(pick(ray,[near,far]),far);
  near.mesh.children[0].visible = true;
  near.aboard = true;
  far.mesh.visible = false;
  assert.equal(pick(ray,[near,far]),null);
});

test('walking to a student goes around a building and only greets once on arrival', () => {
  const walls = [{minX:-.1,maxX:.1,minZ:-3,maxZ:3}];
  const s = scene(), n = { name:'Ada', mesh:{visible:true,position:{x:1,z:0}}, pause:0 };
  Object.assign(s,{navigator:createNavigator(walls),conversationSight:createNavigator(walls,[],{radius:0}),
    state:{},world:{locations:[]},autoWalking:false,mapMode:false,stick:{style:{}},THREE,
    routeLine:{geometry:new THREE.BufferGeometry()},destinationRing:{position:new THREE.Vector3()},
    $:()=>({classList:{add:noop,remove:noop}}),updateGuide:noop,closePhone:noop,departureNavigator:createNavigator(walls),
    chat:person=>{assert.equal(person,n);assert.ok(s.canGreet(person,s.player.position));s.chats++;}, chats:0});
  s.player.position.x = -1;
  for (const name of ['canGreet','greetingRoute','approachPerson','walkTo','stopTravel']) s[name]=handler(name,s);
  assert.equal(s.canGreet(n,s.player.position),false);
  s.approachPerson(n);
  assert.equal(s.travelPerson,n);
  assert.equal(s.chats,0);
  assert.ok(n.pause>0);
  s.stopTravel();
  assert.equal(n.pause,0);
  assert.equal(s.travelPerson,null);
  s.approachPerson(n);
  const tick=handler('updatePlayer',s);
  for(let i=0;i<80;i++) tick(.1);
  assert.equal(s.chats,1);
  assert.equal(s.travelPerson,null);
  assert.equal(n.pause,0);
  assert.ok(Math.hypot(s.player.position.x-1,s.player.position.z)>1);
});

test('a student who boards or goes indoors cannot grant social points', () => {
  const s=scene(), n={name:'Ada',mesh:{visible:false,position:{x:1,z:0}}};
  s.state={social:20};
  s.conversationSight=createNavigator();
  s.canGreet=handler('canGreet',s);
  const chat=handler('chat',s);
  chat(n);
  n.mesh.visible=true; n.aboard=true;
  chat(n);
  n.aboard=false; n.mesh.position.x=10;
  chat(n);
  assert.equal(s.state.social,20);
});

test('a crowd offers the nearest available conversation before a busy student', () => {
  const person = (name,x,chatCooldown) => ({name,mesh:{visible:true,position:new THREE.Vector3(x,0,0)},chatCooldown});
  const s=scene();
  Object.assign(s,{world:{locations:[]},campusPeople:[person('Bola',2,0),person('Ada',.8,12),person('Kemi',1.5,0)],
    parked:{visible:false},nearby:null,promptKey:'',isTouch:true,conversationSight:createNavigator(),$:()=>({classList:{remove:noop,add:noop}})});
  s.player.position=new THREE.Vector3();
  s.canGreet=handler('canGreet',s);
  const tick=handler('updateNearby',s);
  tick();
  assert.equal(s.nearby.npc.name,'Kemi');
  s.campusPeople[1].chatCooldown=0;
  tick();
  assert.equal(s.nearby.npc.name,'Ada');
});

test('Mama Gate becomes available again and a disappearing target releases the route', () => {
  const s = {mama:{chatCooldown:40},travelPerson:{name:'Ada',mesh:{visible:false}},toast:noop,
    stopTravel:()=>{s.travelPerson=null;}};
  const tick=handler('updateOutdoorChat',s);
  tick(39);
  assert.equal(s.mama.chatCooldown,1);
  assert.equal(s.travelPerson,null);
  tick(1);
  assert.equal(s.mama.chatCooldown,0);
  tick(100);
  assert.equal(s.mama.chatCooldown,0);
});

import { updateLighting as paintSky } from '../src/sky.js';

test('street lamps share a soft glow, fade at dawn and go dark during outages', () => {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0,90,240);
  const world = {lampMat:{},lampTargets:[[3,7],[-5,1]]};
  const lights = {scene,world,hemi:new THREE.HemisphereLight(),sun:new THREE.DirectionalLight()};
  const draw = (h,power=true) => paintSky(lights,h,new THREE.Vector3(),power);
  draw(12);
  assert.equal(world.lampPools,undefined);
  assert.equal(lights.hemi.intensity,1);
  draw(3);
  const pools=world.lampPools;
  assert.ok(pools.isInstancedMesh && pools.visible);
  assert.equal(pools.count,2);
  assert.equal(pools.material.depthWrite,false);
  const image=pools.material.map.image;
  assert.equal(image.data[3],0);
  assert.ok(image.data[(image.width*32+32)*4+3]>250);
  const matrix=new THREE.Matrix4();
  pools.getMatrixAt(1,matrix);
  assert.equal(matrix.elements[12],-5);
  assert.equal(matrix.elements[14],1);
  const peak=pools.material.opacity;
  draw(6.4);
  assert.ok(pools.material.opacity>0 && pools.material.opacity<peak);
  draw(12);
  assert.equal(pools.visible,false);
  draw(23,false);
  assert.equal(pools.visible,false);
  assert.equal(world.lampMat.emissiveIntensity,0);
  draw(23);
  assert.equal(world.lampPools,pools);
  assert.equal(pools.visible,true);
  assert.equal(pools.material.opacity,peak);
  assert.equal(scene.children.filter(c=>c.isInstancedMesh).length,1);
});

test('opening the map lifts the blackout and closing it restores the night scene', () => {
  const ctx = { scene:{}, hemi:{}, sun:{}, world:{}, state:{minutes:210}, mapMode:{}, interior:null,
    campusNow:()=>({rain:true}), powerOn:()=>false, dustNow:()=>0, player:{position:{}},
    paintSky:({rain},hour,focus,power)=>{ctx.sky={hour,rain,power};},
    blackoutEl:{classList:{toggle:(key,active)=>{ctx.mask=active;}}}, darkNow:()=>.86 };
  const light=handler('updateLighting',ctx), blackout=handler('paintBlackout',ctx);
  light(3.5);
  blackout();
  assert.deepEqual(ctx.sky,{hour:11,rain:false,power:false});
  assert.equal(ctx.mask,false);
  assert.equal(ctx.state.minutes,210);
  ctx.mapMode=null;
  light(3.5);
  assert.deepEqual(ctx.sky,{hour:3.5,rain:true,power:false});
  Object.assign(ctx,{view:{w:375,h:812},THREE,projV:new THREE.Vector3(),camera:new THREE.PerspectiveCamera()});
  ctx.camera.position.z=5;
  ctx.camera.updateMatrixWorld();
  ctx.player={position:new THREE.Vector3(),rotation:{y:0}};
  ctx.blackoutEl.style={};
  blackout();
  assert.equal(ctx.mask,true);
  assert.match(ctx.blackoutEl.style.background,/0.86/);
});
