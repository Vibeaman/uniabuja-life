import test from 'node:test';
import assert from 'node:assert/strict';
import { taskDelta, stopTaskEarly } from '../src/realtime.js';
import { looksFemale, residenceAllowed } from '../src/wardrobe.js';

const base = () => ({ energy: 50, hunger: 50, hygiene: 50, bladder: 50, fun: 50, social: 50, knowledge: 10, money: 1000 });

test('stopping halfway keeps half the gain and gives back half the tiredness', () => {
  const s = base(), before = { ...s };
  Object.assign(s, { knowledge: 22, energy: 40 }); // a study action: +12 knowledge, -10 energy
  const now = 100000;
  s.task = { label: 'Study', start: now - 30000, until: now + 30000, delta: taskDelta(before, s) };
  const r = stopTaskEarly(s, now);
  assert.equal(s.knowledge, 16);
  assert.equal(s.energy, 45);
  assert.equal(r.kept, 50);
  assert.equal(s.task, null);
});

test('stopping work early takes back unearned pay but never refunds what you paid', () => {
  const now = 50000;
  const work = { ...base(), money: 4000 };
  work.task = { label: 'Shift', start: now, until: now + 60000, delta: { money: 3000 } };
  stopTaskEarly(work, now + 15000); // a quarter done
  assert.equal(work.money, 4000 - 2250);
  const paid = { ...base(), money: 500 };
  paid.task = { label: 'Tutorial', start: now, until: now + 60000, delta: { money: -1000, knowledge: 12 } };
  stopTaskEarly(paid, now + 30000);
  assert.equal(paid.money, 500);
});

test('walking out of a lecture before halfway does not count as attended', () => {
  const now = 1000, s = { ...base(), attended: '3-9' };
  s.task = { label: 'Lecture', start: now, until: now + 100000, delta: { knowledge: 12 }, attendedBefore: null };
  const r = stopTaskEarly(s, now + 20000);
  assert.equal(s.attended, null);
  assert.equal(r.missed, true);
  const t = { ...base(), attended: '3-9' };
  t.task = { label: 'Lecture', start: now, until: now + 100000, delta: { knowledge: 12 }, attendedBefore: null };
  stopTaskEarly(t, now + 80000);
  assert.equal(t.attended, '3-9');
});

test('a finished task cannot be stopped', () => {
  const s = base(); s.task = { label: 'Nap', start: 0, until: 10 };
  assert.equal(stopTaskEarly(s, 20), null);
});

test('old saves: a clearly female look is a girl, and girls cannot live in Old Boys', () => {
  assert.equal(looksFemale({ hair: 'bun', beard: 'none' }), true);
  assert.equal(looksFemale({ hair: 'short', hat: 'hijab' }), true);
  assert.equal(looksFemale({ hair: 'fade', beard: 'none', body: 'athletic' }), false);
  assert.equal(looksFemale({ hair: 'bun', beard: 'beard' }), false);
  assert.equal(residenceAllowed('hostel-ob', 'female'), false);
  assert.equal(residenceAllowed('hostel-og', 'female'), true);
  assert.equal(residenceAllowed('hostel-int', 'female'), true);
});
