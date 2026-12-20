import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the actual frame handlers with a small scene instead of a WebGL canvas.
const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
function handler(name, context) {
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
    travelRoute: [{ x: 9, z: 0 }], travelLoc: null, moving: false, isRunning: false,
    riding: null, exhausted: false, walkPhase: 0, autoPlan: null, KEKE_SPEED: 11,
    freeTarget: { x: 0, z: 0 }, clamp: (n, a, b) => Math.max(a, Math.min(n, b)),
    animateWalk: noop, resolve: noop, lerpAngle: noop, audio: { sfx: { step: noop } },
    performance: { now: () => 0 }, taskActive: () => false, pauseAuto: noop,
    stopTravel: () => { s.travelRoute = []; }, guideTo: noop, toast: noop, save: noop,
  };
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
