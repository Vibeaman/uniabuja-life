import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newState, DAY_NAMES, perform, ACTIONS } from '../src/game.js';
import { startRealtime, migrateRealtime, realAbs, gameAbs, catchUp, taskSecs, lagosClock, mondayOf } from '../src/realtime.js';

// Thursday 17 Dec 2026, 21:30 in Lagos (20:30 UTC).
const THU = Date.UTC(2026, 11, 17, 20, 30);

test('a new game starts at the real Lagos time, on the real weekday', () => {
  const s = newState({ name: 'Ada' }); startRealtime(s, THU);
  assert.equal(DAY_NAMES[(s.day - 1) % 7], 'Thu');
  assert.equal(s.day, 4); assert.equal(s.minutes, 21 * 60 + 30);
  assert.equal(realAbs(s, THU), gameAbs(s));
  assert.deepEqual(lagosClock(THU), { h: 21, m: 30, mins: 1290 });
  assert.equal(mondayOf(THU), mondayOf(Date.UTC(2026, 11, 14, 0, 0)));
});

test('one real hour later the game is one hour later', () => {
  const s = newState({ name: 'Ada' }); startRealtime(s, THU);
  assert.equal(realAbs(s, THU + 3600e3) - gameAbs(s), 60);
});

test('old saves keep their day count and move to today\'s weekday', () => {
  const s = { ...newState({ name: 'B' }), day: 10, minutes: 600 };
  const gap = migrateRealtime(s, THU);
  assert.ok(s.realtime); assert.ok(gap > 0);
  catchUp(s, gap);
  assert.equal(DAY_NAMES[(s.day - 1) % 7], 'Thu'); assert.ok(s.day >= 10);
  assert.equal(realAbs(s, THU), gameAbs(s));
});

test('while you are away your character sleeps, eats and stays alive', () => {
  const s = newState({ name: 'Ada' }); startRealtime(s, THU); s.pantry = 0; s.money = 5000; s.immuneUntil = 99; // no random illness here
  const r = catchUp(s, 3 * 24 * 60);
  assert.ok(r.slept > 20 * 60); assert.ok(r.ate >= 3); assert.ok(s.money < 5000);
  assert.ok(s.energy > 5 && s.hunger > 0);
});

test('actions take a few real minutes and do not skip the clock', () => {
  assert.equal(taskSecs(120), 720); assert.equal(taskSecs(480), 900); assert.equal(taskSecs(1), 15);
  const s = newState({ name: 'Ada' }); s.minutes = 600;
  const eat = ACTIONS.cafeteria.find((a) => a.fx?.hunger > 0 && a.cost);
  s.here = 'cafeteria';
  perform(s, eat, () => {}, { clock: false, force: true });
  assert.equal(s.minutes, 600);
});

test('a character who falls sick while you are away gets treated if they can pay', () => {
  const s = newState({ name: 'Ada' }); startRealtime(s, THU); s.money = 9000; s.minutes = 10 * 60;
  s.sick = { kind: 'malaria', stage: 'mild', since: 0 };
  const r = catchUp(s, 60);
  assert.equal(s.sick, null); assert.ok(r.treated);
});
