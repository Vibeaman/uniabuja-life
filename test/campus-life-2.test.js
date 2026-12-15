import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { applyBackground, rideQuote } from '../src/economy.js';
import { logTx, dailyTotals, spendByCat } from '../src/ledger.js';
import { buyHandouts, hasHandouts, handoutTotal, addCarryover, openCarryovers, payCarryover, writeCarryover, testModifier, chatBetween, semDay, levelOf } from '../src/academics.js';
import { buyGear, hasGear, runGenerator } from '../src/upkeep.js';
import { addClout, cloutTier } from '../src/festivals.js';
import { scorecard } from '../src/graduation.js';
import { characterOptions, roommateEvent } from '../src/quests.js';

const fresh = (o = {}) => { const s = newState('T', { faculty: 'science', ...o }); applyBackground(s, 'regular'); return s; };

test('the OPay ledger records credits and debits and totals them by day', () => {
  const s = fresh();
  const n = (s.tx || []).length;
  logTx(s, 'Allowance', 10000, 'family');
  logTx(s, 'Jollof rice', -1500, 'food');
  assert.equal(s.tx.length, n + 2);
  assert.equal(s.tx[0].label, 'Jollof rice');
  assert.ok(s.tx[0].id > s.tx[1].id);
  const today = dailyTotals(s, 7).at(-1);
  assert.ok(today.out >= 1500 || today.spent >= 1500 || Object.values(today).some((v) => v === 1500));
  assert.ok(spendByCat(s, 7).some((c) => (c.cat ?? c[0]) === 'food'));
});

test('handouts cost more in pricier faculties and the plug sells them cheaper', () => {
  const s = fresh({ faculty: 'law' }); s.money = 50000; s.day = 2;
  const full = handoutTotal(s);
  const r = buyHandouts(s);
  assert.ok(r.ok); assert.equal(r.cost, full); assert.ok(hasHandouts(s));
  assert.equal(buyHandouts(s).ok, false);
  const t = fresh({ faculty: 'law' }); t.money = 50000; t.day = 2;
  assert.ok(buyHandouts(t, { plug: true }).cost < full);
  const u = fresh(); u.day = 2;
  assert.ok(testModifier(u).bonus < testModifier(s).bonus);
});

test('a carryover must be registered and passed to clear', () => {
  const s = fresh(); s.money = 20000; s.knowledge = 90;
  addCarryover(s, 'CHM101');
  assert.equal(openCarryovers(s).length, 1);
  assert.equal(writeCarryover(s, () => 0.9).kind, 'bad');
  assert.ok(payCarryover(s).ok);
  assert.equal(s.money, 15000);
  assert.equal(writeCarryover(s, () => 0.9).kind, 'good');
  assert.equal(openCarryovers(s).length, 0);
});

test('rush hour and fuel scarcity change fares; Street-Smart haggles', () => {
  const base = { fare: 500, mins: 20, offCampus: true, area: 'giri' };
  const s = fresh(); s.day = 2; s.minutes = 14 * 60;
  const calm = rideQuote(s, 'keke', base);
  s.minutes = 7 * 60 + 30;
  const rush = rideQuote(s, 'keke', base);
  assert.ok(rush.rush && rush.mins > calm.mins);
  s.fuelScarce = s.day;
  assert.ok(rideQuote(s, 'keke', base).fare > rush.fare);
  const t = fresh(); t.day = 2; t.minutes = 14 * 60; t.traits = ['street'];
  assert.ok(rideQuote(t, 'keke', base).fare < calm.fare);
});

test('gear is bought once and the generator only works off campus', () => {
  const s = fresh(); s.money = 20000;
  assert.ok(buyGear(s, 'lamp').ok);
  assert.ok(hasGear(s, 'lamp'));
  assert.equal(buyGear(s, 'lamp').ok, false);
  assert.equal(buyGear(s, 'fridge').ok, false);
  s.away = null;
  assert.notEqual(runGenerator(s).ok, true);
});

test('clout stays between 0 and 100 and has tiers', () => {
  const s = fresh();
  addClout(s, 500); assert.equal(s.clout, 100);
  addClout(s, -500); assert.equal(s.clout, 0);
  assert.notEqual(cloutTier(0), cloutTier(100));
});

test('the class group posts messages through the day', () => {
  const s = fresh(); s.day = 3;
  const msgs = chatBetween(s, 3 * 1440, 4 * 1440 - 1);
  assert.ok(msgs.length > 0);
  assert.ok(msgs.every((m) => m.text && m.from));
  assert.equal(levelOf(1), 100);
  assert.ok(semDay(29) === 1);
});

test('characters offer quests and the scorecard grades a fresher', () => {
  const s = fresh(); s.money = 10000;
  for (const id of ['hod', 'plug', 'photo']) assert.ok(characterOptions(id, s).length >= 2);
  const sc = scorecard(s);
  assert.ok(sc.total >= 0 && sc.total <= 100);
  assert.match(sc.grade, /^[A-E]$/);
  s.minutes = 23 * 60;
  const ev = roommateEvent(s, () => 0);
  assert.ok(!ev || ev.options.length >= 2);
});
