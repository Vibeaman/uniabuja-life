import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mood, perform, ACTIONS } from '../src/game.js';
import { semesterOf, wrapped, recordAction, recordFriend, recordRide, tickBattery, SEMESTER_DAYS } from '../src/life.js';

test('mood follows needs and names the worst one when it is very low', () => {
  const s = newState('Ada');
  Object.assign(s, { energy: 95, hunger: 95, social: 95, hygiene: 95, bladder: 95, fun: 95 }); assert.equal(mood(s).label, 'Very Happy');
  s.energy = 10; assert.equal(mood(s).label, 'Tired');
  Object.assign(s, { energy: 40, hunger: 40, social: 40, hygiene: 40, bladder: 40, fun: 40 }); assert.equal(mood(s).label, 'Stressed');
  assert.ok(mood(s).factor < 1 && mood(s).testBonus < 0);
});
test('a good mood helps you learn more than a bad one', () => {
  const study = ACTIONS.library.find((a) => a.label === 'Study alone');
  const happy = newState('A'), sad = newState('B');
  for (const s of [happy, sad]) s.minutes = 9 * 60;
  Object.assign(happy, { energy: 100, hunger: 100, social: 100, hygiene: 100, bladder: 100, fun: 100 });
  Object.assign(sad, { energy: 30, hunger: 30, social: 30, hygiene: 30, bladder: 30, fun: 30 });
  perform(happy, study, () => {}); perform(sad, study, () => {});
  assert.ok(happy.knowledge > sad.knowledge, `${happy.knowledge} vs ${sad.knowledge}`);
});
test('semester stats feed the Wrapped summary', () => {
  const s = newState('Ada');
  assert.equal(semesterOf(1), 1); assert.equal(semesterOf(SEMESTER_DAYS + 1), 2);
  recordAction(s, { label: 'Attend your lecture', lecture: true, mins: 120 }, 0, 'Faculty of Science');
  recordAction(s, { label: 'Jollof rice & chicken', fx: { hunger: 50 }, mins: 30 }, -1500, 'Cafeteria');
  recordAction(s, { label: 'Jollof rice & chicken', fx: { hunger: 50 }, mins: 30 }, -1500, 'Cafeteria');
  recordAction(s, { label: 'Run POS business', mins: 180 }, 3500, 'Main Gate');
  recordFriend(s, 'Tunde'); recordFriend(s, 'Tunde'); recordFriend(s, 'Aisha'); recordRide(s);
  const w = wrapped(s);
  assert.equal(w.lectures, 1); assert.equal(w.favFood, 'Cafeteria'); assert.equal(w.bestFriend, 'Tunde');
  assert.equal(w.earned, 3500); assert.equal(w.spent, 3000); assert.equal(w.rides, 1); assert.ok(w.title);
  s.day = SEMESTER_DAYS + 2; assert.equal(wrapped(s).lectures, 0); assert.equal(wrapped(s, 1).lectures, 1); assert.ok(wrapped(s, 1).done);
});
test('phone battery drains through the day and charges at home', () => {
  const s = newState('Ada');
  assert.ok(tickBattery(s, 600, false) < 40);
  assert.equal(tickBattery(s, 600, true), 100);
  assert.equal(tickBattery(s, 99999, false), 1);
});
