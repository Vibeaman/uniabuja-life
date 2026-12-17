import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mood } from '../src/game.js';
import { ensureDay, track, swapHustle, missionDef, checkIn, openChest, chestReady, level, BONUS } from '../src/missions.js';
import { ensureWants, trackWants, swapWant, wantDef, WANT_MINS } from '../src/wants.js';
import { feelings, addFeeling, feelingsMoodBonus } from '../src/feelings.js';

const fresh = () => Object.assign(newState('T'), { money: 10000, minutes: 10 * 60, day: 3 });

test('three daily hustles: one Grind, one Life, one Link-up; one free swap', () => {
  const s = fresh(); ensureDay(s);
  assert.deepEqual(s.ms.list.map((m) => missionDef(m.id).cat), ['grind', 'life', 'link']);
  const before = s.ms.list[1].id;
  assert.ok(swapHustle(s, 1, () => 0).ok);
  assert.notEqual(s.ms.list[1].id, before); assert.equal(missionDef(s.ms.list[1].id).cat, 'life');
  assert.equal(swapHustle(s, 0).ok, false);
});

test('finishing all three pays each reward plus the daily bonus', () => {
  const s = fresh(); ensureDay(s);
  s.ms.list = [{ id: 'lecture', prog: 0, done: false }, { id: 'keke', prog: 0, done: false }, { id: 'chat', prog: 0, done: false }];
  const m0 = s.money;
  track(s, { type: 'action', lecture: true, label: 'Attend your lecture' });
  track(s, { type: 'ride' }); track(s, { type: 'ride' });
  for (let i = 0; i < 3; i++) track(s, { type: 'chat' });
  assert.ok(s.ms.list.every((m) => m.done) && s.ms.bonus);
  assert.equal(s.money - m0, 1500 + 600 + 800 + BONUS.money);
});

test('check-in streak counts real days, a freeze covers one missed day, and a long gap resets it', () => {
  const s = fresh();
  checkIn(s, '2026-12-01'); assert.equal(s.checkin.count, 1);
  assert.deepEqual(checkIn(s, '2026-12-01'), []);
  checkIn(s, '2026-12-02'); assert.equal(s.checkin.count, 2);
  checkIn(s, '2026-12-04'); assert.equal(s.checkin.count, 3); assert.equal(s.checkin.freezes, 0);
  checkIn(s, '2026-12-06'); assert.equal(s.checkin.count, 1);
  const t = fresh(); for (let d = 1; d <= 7; d++) checkIn(t, `2026-11-${String(d).padStart(2, '0')}`);
  assert.equal(t.checkin.count, 7); assert.ok(t.checkin.freezes >= 1);
});

test('one daily chest per real day; levels have tiers', () => {
  const s = fresh();
  assert.ok(chestReady(s, '2026-12-16')); assert.ok(openChest(s, '2026-12-16', () => 0.1).ok);
  assert.equal(openChest(s, '2026-12-16').ok, false); assert.ok(chestReady(s, '2026-12-17'));
  assert.equal(level(0).tier, 'Bronze'); assert.equal(level(1200).tier, 'Silver'); assert.equal(level(5000).tier, 'Gold');
});

test('wants: three at a time, they expire, swap, and pay out with a good feeling', () => {
  const s = fresh();
  assert.equal(ensureWants(s).length, 3);
  s.wants[0] = { id: 'keke', until: s.day * 1440 + s.minutes + WANT_MINS };
  const rep = s.rep || 0;
  assert.ok(trackWants(s, { type: 'ride' }).length >= 1); // another slot may also want a keke ride
  assert.ok(s.rep > rep); assert.notEqual(s.wants[0].id, 'keke');
  assert.ok(feelings(s).some((f) => f.name === 'Got what I wanted'));
  s.wants[1].until = 0; ensureWants(s); assert.ok(s.wants[1].until > 0);
  assert.ok(wantDef(swapWant(s, 2).id));
});

test('feelings explain the mood and nudge it a little either way', () => {
  const s = fresh(); s.hunger = 10;
  assert.ok(feelings(s).some((f) => f.name === 'Hungry' && f.score < 0));
  const base = mood(s).score;
  addFeeling(s, 'x', '🎉', 'Party', 'fun', 30);
  assert.ok(mood(s).score > base);
  assert.ok(feelingsMoodBonus(s) <= 15);
});
