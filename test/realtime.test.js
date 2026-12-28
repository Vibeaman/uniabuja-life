import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newState, DAY_NAMES, perform, ACTIONS } from '../src/game.js';
import { startRealtime, migrateRealtime, realAbs, gameAbs, catchUp, taskSecs, actionSecs, actionDuration, lagosClock, mondayOf } from '../src/realtime.js';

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
  assert.ok(r.slept > 20 * 60); assert.ok(r.ate >= 3); assert.ok(r.spent > 0);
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

test('hostel and lodge baths take exactly 13 seconds even in the morning', () => {
  const baths = [...new Set(Object.values(ACTIONS).flat().filter(a => a.bath))];
  assert.ok(baths.length >= 3);
  for (const bath of baths) {
    const s = newState('Ada');
    s.here = s.residence;
    s.minutes = 420;
    if (bath.show && !bath.show(s)) { s.residence = s.here = 'giri'; s.house = { type: 'selfcon' }; } // your own bathroom
    const before = s.money;
    const result = perform(s,bath,() => {},{clock:false});
    assert.ok(!result.fail, bath.label);
    assert.equal(actionSecs(bath),13);
    assert.equal(actionDuration(bath),'13s');
    assert.equal(s.minutes,420);
    assert.equal(s.money,before-(bath.cost || 0));
    assert.doesNotMatch(result.msg,/queue/);
  }
});

test('short routine estimates and live timers agree without speeding up lectures or jobs', () => {
  const actions = Object.values(ACTIONS).flat();
  for (const [name,seconds] of [
    ['Use the toilet',8],['Use the public toilet',8],['Use the toilet at your lodge',8],
    ['Puff-puff & zobo',10],['Jollof rice & chicken',15],['Cook noodles',20],
    ['Take a nap',30],['Cook a pot of stew & rice (4 meals)',40],['Sleep',90],
  ]) {
    const action = actions.find(a => a.label === name);
    assert.equal(actionSecs(action),seconds);
    assert.equal(actionDuration(action),seconds < 60 ? seconds+'s' : '1 min 30s');
  }
  const lecture = ACTIONS.faculty.find(a => a.lecture);
  assert.equal(actionSecs(lecture),taskSecs(lecture.mins));
  assert.equal(actionSecs({mins:30,earn:300,fx:{hunger:8}}),180);
});
