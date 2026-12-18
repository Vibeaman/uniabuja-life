import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS } from '../src/campus.js';
import { ACTIONS } from '../src/game.js';
import { LOCATIONS } from '../src/world.js';
import { okadaRoute, rideQuote } from '../src/economy.js';
import { PLANS } from '../src/interior-plans.js';

test('campus fares cannot include an okada price, even during rush hour', () => {
  for (const minutes of [390, 720, 1260]) {
    const s = { day: 1, minutes, money: 5000 };
    const base = { fare: 200, mins: 6, offCampus: false };
    const q = rideQuote(s, 'okada', base);
    assert.equal(q.ok, false);
    assert.equal(q.fare, undefined);
    assert.ok(rideQuote(s, 'keke', base).ok);
  }
});

test('the two parks straddle the main gate and only the outer park has okadas', () => {
  const gate = LOCATIONS.find(l => l.id === 'gate');
  const outside = LOCATIONS.find(l => l.id === 'outside-park');
  assert.ok(outside.z - outside.d / 2 > gate.z);
  assert.ok(LOCATIONS.find(l => l.id === 'keke').z < gate.z);
  for (const l of LOCATIONS) {
    assert.equal(ACTIONS[l.actions].some(a => a.mode === 'okada'), l === outside, l.name);
    assert.equal(okadaRoute(null, true, l.id, AREAS), false);
    for (const a of AREAS) assert.equal(okadaRoute(a.id, false, l.id, AREAS), l === outside);
  }
});

test('outside trips cover each town and return only to the outside park', () => {
  for (const a of AREAS) {
    assert.equal(okadaRoute(null, false, a.id, AREAS), false);
    assert.ok(okadaRoute(null, true, a.id, AREAS));
    assert.ok(ACTIONS['outside-park'].some(r => r.ride === a.id && r.mode === 'okada'));
    const back = ACTIONS['area-' + a.id].find(r => r.mode === 'okada');
    assert.equal(back.ride, 'outside-park');
    const station = PLANS.lodge.floors.flatMap(f => f.stations).find(s => s.id === 'keke');
    assert.match(back.label, new RegExp(station.pattern, 'i'));
  }
});
