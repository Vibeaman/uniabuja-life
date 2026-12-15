import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, ACTIONS, actionStatus, perform } from '../src/game.js';
import { applyBackground, BACKGROUNDS, rideQuote } from '../src/economy.js';
import { callHome, canCallHome, borrow, repayDebt, BENCH_NAP, SOS_DAYS } from '../src/rescue.js';
import { resultData, degreeClass, shareText } from '../src/result-slip.js';

const quiet = () => {};
const broke = (o = {}) => { const s = newState('T'); applyBackground(s, 'hustler'); return Object.assign(s, { money: 0, energy: 5, hunger: 10 }, o); };
const ok = (s, a) => actionStatus(s, a).ok;

test('starting tiers differ: rich kids start with far more than strugglers', () => {
  const m = Object.fromEntries(BACKGROUNDS.map((b) => [b.id, b]));
  assert.equal(m.bigman.money, 120000); assert.equal(m.regular.money, 15000);
  assert.ok(m.bigman.allowance > m.regular.allowance && m.regular.allowance > m.hustler.allowance);
});

test('a broke, exhausted, hungry student is never stuck at home', () => {
  const s = broke({ here: 'hostel-ob' });
  const home = ACTIONS.hostel;
  assert.ok(home.some((a) => a.sleep && ok(s, a)), 'can sleep');
  assert.ok(home.some((a) => (a.fx?.hunger || 0) > 0 && ok(s, a)), 'can get food for free');
  assert.ok(home.some((a) => /Borrow/.test(a.label) && ok(s, a)), 'can borrow');
  assert.ok(canCallHome(s));
});

test('calling home works once a week; borrowing is repaid with a thank-you', () => {
  const s = broke();
  const r = callHome(s); assert.ok(r.ok && s.money === r.amt);
  s.money = 0; assert.equal(callHome(s).ok, false);
  s.day += SOS_DAYS; assert.ok(callHome(s).ok);
  const t = broke(); borrow(t); assert.equal(t.money, 2000); assert.equal(t.debt, 2300);
  assert.equal(repayDebt(t, quiet), false);
  t.money = 10000; assert.ok(repayDebt(t, quiet)); assert.equal(t.money, 7700); assert.equal(t.debt, 0);
});

test('anywhere on campus, a dead-tired student can doze on a bench for free', () => {
  const s = broke({ here: 'library' });
  for (const k of ['library', 'cafeteria', 'faculty', 'sug', 'gate']) assert.ok(ACTIONS[k].includes(BENCH_NAP));
  assert.ok(ok(s, BENCH_NAP));
  const e = s.energy; perform(s, BENCH_NAP, quiet); assert.ok(s.energy > e);
});

test('stuck in town with no fare: trek back to campus for free', () => {
  const s = broke({ away: 'gwagwalada', here: 'gwagwalada', minutes: 10 * 60 });
  const trek = ACTIONS['area-gwagwalada'].find((a) => a.mode === 'foot');
  assert.ok(trek && ok(s, trek));
  const q = rideQuote(s, 'foot', { fare: 600, mins: 35, offCampus: true });
  assert.equal(q.fare, 0); assert.ok(q.mins > 35);
  s.money = 5000; assert.equal(ok(s, trek), false);
});

test('the result slip shows matric, CGPA, carryovers, worth and dream', () => {
  const s = newState('Ada'); applyBackground(s, 'regular');
  Object.assign(s, { day: 20, dream: 'firstclass', grades: [{ day: 5, score: 80, grade: 'A', points: 5 }, { day: 10, score: 62, grade: 'B', points: 4 }], carryovers: [{ code: 'CSC 101', paid: false }] });
  const d = resultData(s);
  assert.match(d.matric, /^UJ\/2026\/CSC\/\d{4}$/);
  assert.equal(d.cgpa, 4.5); assert.equal(d.standing, 'First Class');
  assert.deepEqual(d.carry, ['CSC 101']);
  assert.equal(d.tests.length, 2); assert.ok(d.worth > 0);
  assert.equal(d.dream.name, 'First Class');
  assert.match(shareText(d), /CGPA 4\.50.*uniabuja-life\.vercel\.app/);
  assert.equal(degreeClass(null), 'No results yet'); assert.equal(degreeClass(3.6), 'Second Class Upper');
});
