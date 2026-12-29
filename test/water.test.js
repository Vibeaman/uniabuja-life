import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, ACTIONS, actionStatus, perform } from '../src/game.js';
import { pickPlan } from '../src/autopilot.js';
import * as W from '../src/water.js';
import { planFor, doorsOf, buildNav } from '../src/interior-plans.js';
import { TAPS } from '../src/hostel-yard.js';

const find = (re) => ACTIONS.hostel.find((a) => re.test(a.label)), say = () => {};
function onDay(id, want) { for (let d = 20000; ; d++) { const w = W.waterOn(id, d); if (want(w)) return Object.assign(newState('Ada', { residence: id }), { residence: id, here: id, epochDay: d, day: 1, hygiene: 20, energy: 80, gender: W.YARD_HOSTELS.slice(0, 2).includes(id) ? 'female' : 'male' }); } }

test('two dry days in every week for the four hostels, never for International and Postgraduate', () => {
  for (const id of W.YARD_HOSTELS) for (let w = 2800; w < 2880; w++) assert.equal(Array.from({ length: 7 }, (_, i) => W.waterOn(id, w * 7 + i)).filter((x) => x.dry).length, 2, id);
  for (const id of ['hostel-int', 'hostel-ig', 'hostel-pg', 'hostel-pgg', 'giri']) for (let d = 20000; d < 20100; d++) assert.equal(W.waterOn(id, d).dry, false);
  let empty = 0; for (let d = 20000; d < 20700; d++) empty += W.waterOn('hostel-ob', d).empty; assert.ok(empty > 8 && empty < 60);
});
test('dry day: no bath without a bucket, one bucket is one bath', () => {
  const s = onDay('hostel-ob', (w) => w.dry && !w.empty), bath = find(/^Take a bath/), fetch = find(/^Fetch a bucket/);
  assert.match(actionStatus(s, bath).reason, /Fetch a bucket/); assert.ok(fetch.show(s) && fetch.fetch);
  for (let i = 0; i < 2; i++) assert.equal(perform(s, fetch, say, { clock: false }).kind, 'good');
  assert.equal(actionStatus(s, fetch).ok, false); assert.equal(s.buckets, 2);
  assert.match(perform(s, bath, say, { clock: false }).msg, /one bucket/); assert.equal(s.buckets, 1); assert.ok(s.hygiene >= 80);
});
test('when the tank finishes only the mai ruwa has water; on a normal day none of this shows', () => {
  const s = onDay('hostel-ng', (w) => w.empty), buy = find(/mai ruwa/), was = s.money;
  assert.equal(actionStatus(s, find(/^Fetch a bucket/)).ok, false); assert.equal(perform(s, buy, say, { clock: false }).kind, 'good'); assert.equal(s.money, was - W.RUWA); assert.equal(s.buckets, 1);
  const t = onDay('hostel-ng', (w) => !w.dry); assert.ok(!buy.show(t) && !find(/^Fetch a bucket/).show(t) && actionStatus(t, find(/^Take a bath/)).ok);
  perform(t, find(/^Take a bath/), say, { clock: false }); assert.equal(W.buckets(t), 0);
});
test('the yard has a door from the hostel, a tap that is spoilt, and room to stand in line', () => {
  const p = planFor('hostel', { yard: { dry: true } }), nav = buildNav(p, 0);
  assert.ok(doorsOf(p.floors[0]).some((d) => d.sides.some((r) => r.name === 'Water yard'))); assert.equal(TAPS.filter((t) => t.broken).length, 1);
  for (const t of TAPS) for (let k = 0; k < 4; k++) assert.ok(nav.walkable({ x: t.x, z: t.z + .72 + k * .95 }), `${t.x} ${k}`);
  assert.ok(!planFor('hostel', { yard: { dry: true }, visitor: true }).yard); assert.equal(planFor('hostel').floors[0].rooms.some((r) => r.name === 'Water yard'), false);
});
test('left alone on a dry day, your student fetches water and then has a bath', () => {
  const s = Object.assign(onDay('hostel-ob', (w) => w.dry && !w.empty), { hygiene: 5, bladder: 90, hunger: 90, fun: 90, social: 90, minutes: 600 }), places = [{ id: 'hostel-ob', key: 'hostel', dist: 0 }];
  const first = pickPlan(s, places); assert.ok(first.action.fetch); perform(s, first.action, say, { clock: false }); assert.match(pickPlan(s, places).action.label, /^Take a bath/);
});
test('somebody jumping the line always ends in something to say', () => { for (const id of ['talk', 'let', 'yab']) for (const luck of [.1, .9]) { const s = newState('Ada'); assert.ok(W.answerJump(s, id, 'Chidi', () => luck).msg); assert.ok(Number.isFinite(s.fun)); } });
