import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, advance, perform, actionStatus, mood, ACTIONS, dynamicActions } from '../src/game.js';
import {
  BACKGROUNDS, rollBackground, applyBackground, economyDay, feeBill, feesPaid, feesBlocked, payFeesYourself, sessionOf,
  applyNelfund, NELFUND, buyBusiness, sellBusiness, businessPayout, BUSINESSES, rideQuote, buyCar, netWorth, CAR,
} from '../src/economy.js';
import { applyJob, quitJob, workShift, shiftAction, skillLevel, addSkill, setTraits, setDream, dreamProgress, checkDream, CAREERS, JOB_SHIFTS, DREAM_REWARD } from '../src/career.js';
import { addRel, stageOf, socialActions, askOut, friendsCount, declare, campaignAction, resolveElection, socialDay, nextElection, isElectionDay, breakUp, textFriend } from '../src/social.js';

const quiet = () => {};
const fixed = (v) => () => v;
const fresh = (bg = 'regular', o = {}) => { const s = newState('T', o); applyBackground(s, bg); return s; };
const toDay = (s, day) => { while (s.day < day) advance(s, 60, { sleeping: true }, quiet); };

test('the birth lottery covers every start and sets money', () => {
  assert.equal(Math.round(BACKGROUNDS.reduce((a, b) => a + b.chance, 0) * 100), 100);
  const seen = new Set();
  for (let i = 0; i < 100; i++) seen.add(rollBackground(i / 100));
  assert.deepEqual([...seen].sort(), BACKGROUNDS.map((b) => b.id).sort());
  const s = fresh('bigman');
  assert.equal(s.money, 120000);
  assert.equal(s.car, 'camry');
  assert.equal(fresh('hustler').money, 6000);
});

test('school fees include hostel accommodation, not lodge rent', () => {
  const h = feeBill({ faculty: 'science', residence: 'hostel-ng' });
  assert.equal(h.accommodation, 25000);
  assert.equal(h.total, h.tuition + 25000);
  const l = feeBill({ faculty: 'law', residence: 'giri' });
  assert.equal(l.accommodation, 0);
  assert.ok(l.tuition < h.tuition, 'non-lab faculty is cheaper');
});

test('who pays the fees depends on how your story started', () => {
  const big = fresh('bigman'); economyDay(big, quiet, fixed(0.5));
  assert.ok(feesPaid(big)); assert.equal(big.fees.payer, 'parents');
  const sch = fresh('scholar'); economyDay(sch, quiet, fixed(0.5));
  assert.equal(sch.fees.payer, 'scholarship');
  const hus = fresh('hustler'); economyDay(hus, quiet, fixed(0.5));
  assert.ok(!feesPaid(hus));
  const reg = fresh('regular'); economyDay(reg, quiet, fixed(0.5));
  assert.ok(reg.fees.parentsDay >= reg.day);
  toDay(reg, reg.fees.parentsDay);
  assert.ok(feesPaid(reg), 'parents pay a few days later');
});

test('unpaid fees after the deadline block tests until you pay', () => {
  const s = fresh('hustler'); economyDay(s, quiet, fixed(0.5));
  toDay(s, s.fees.deadline + 1);
  assert.ok(feesBlocked(s));
  s.here = s.faculty; s.day = s.fees.deadline + 5 - ((s.fees.deadline + 5) % 5) + 5; // a test day
  s.minutes = 10 * 60; s.strike = 0; s.examDone = false; // no random ASUU strike
  const write = ACTIONS.faculty.find((a) => a.test);
  assert.match(actionStatus(s, write).reason, /school fees/);
  s.money = 500000;
  assert.ok(payFeesYourself(s).ok);
  assert.ok(!feesBlocked(s));
  assert.equal(actionStatus(s, write).ok, true);
});

test('NELFUND: needs registration, pays fees to school, adds monthly upkeep to the loan', () => {
  const s = fresh('hustler'); economyDay(s, quiet, fixed(0.5));
  assert.equal(applyNelfund(s).ok, false, 'must register first');
  s.registered = true;
  assert.ok(applyNelfund(s, true).ok);
  toDay(s, s.nelfund.applied + NELFUND.approveDays);
  assert.equal(s.nelfund.status, 'approved');
  assert.ok(feesPaid(s)); assert.equal(s.fees.payer, 'nelfund');
  assert.equal(s.nelfund.loan, s.fees.total);
  const cash = s.money, loan = s.nelfund.loan;
  s.nelfund.nextUpkeep = s.day + 1;
  // Make sure the upkeep is not delayed: step the day with a fixed rng.
  s.day += 1; economyDay(s, quiet, fixed(0.9));
  assert.equal(s.money, cash + NELFUND.upkeep);
  assert.equal(s.nelfund.loan, loan + NELFUND.upkeep);
  // A new session's fees go straight to NELFUND.
  s.day = 57; economyDay(s, quiet, fixed(0.9));
  assert.equal(sessionOf(57), 2); assert.equal(s.fees.payer, 'nelfund');
});

test('a scholarship needs a CGPA of 3.50 to be renewed', () => {
  const s = fresh('scholar'); economyDay(s, quiet, fixed(0.5));
  s.grades = [{ points: 2 }, { points: 3 }];
  s.day = 57; economyDay(s, quiet, fixed(0.5));
  assert.equal(s.scholarship, false);
  assert.ok(!feesPaid(s));
});

test('businesses pay out daily, more on power-cut days, and sell back at 60%', () => {
  const s = fresh('bigman');
  assert.ok(buyBusiness(s, 'charging').ok);
  assert.equal(buyBusiness(s, 'charging').ok, false);
  const a = businessPayout(s, { powerCut: false }, fixed(0.5)).total, b = businessPayout(s, { powerCut: true }, fixed(0.5)).total;
  assert.ok(b > a * 1.5);
  const cash = s.money; sellBusiness(s, 'charging');
  assert.equal(s.money - cash, Math.round(BUSINESSES[0].price * 0.6));
  // 18:00 payout happens inside the clock.
  s.money = 500000; buyBusiness(s, 'food'); s.minutes = 17 * 60; const before = s.money;
  advance(s, 120, {}, quiet);
  assert.ok(s.money > before);
});

test('rides: okada is faster, bus is cheaper but town only, driving needs a car', () => {
  const s = fresh('regular'); s.minutes = 12 * 60;
  const base = { fare: 600, mins: 35, offCampus: true };
  const k = rideQuote(s, 'keke', base), o = rideQuote(s, 'okada', base), b = rideQuote(s, 'bus', base);
  assert.ok(o.mins < k.mins && o.fare > k.fare); assert.ok(b.fare < k.fare && b.mins > k.mins);
  assert.equal(rideQuote(s, 'bus', { ...base, offCampus: false }).ok, false);
  assert.equal(rideQuote(s, 'car', base).ok, false);
  s.minutes = 22 * 60; assert.equal(rideQuote(s, 'okada', base).ok, false);
  s.money = CAR.price; assert.ok(buyCar(s).ok); assert.ok(rideQuote(s, 'car', base).ok);
  assert.ok(!ACTIONS.keke.some((a) => a.mode === 'okada'));
});

test('careers: apply, work shifts, earn a bonus for all four tasks and get promoted with skill', () => {
  const s = fresh('regular');
  assert.ok(applyJob(s, 'cafe').ok);
  assert.equal(applyJob(s, 'lab').ok, false, 'one job at a time');
  const act = shiftAction(s, 'cafeteria');
  assert.ok(act); assert.equal(shiftAction(s, 'library'), null);
  const C = CAREERS.find((c) => c.id === 'cafe');
  const r = workShift(s, fixed(0), 70);
  assert.equal(r.tasks, 4); assert.equal(r.pay, Math.round(C.pay[0] * 1.15));
  s.job.lastShift = 0;
  // Not promoted without enough skill.
  for (let i = 0; i < JOB_SHIFTS[0]; i++) workShift(s, fixed(0.99), 70);
  if (skillLevel(s, 'cooking') < 2) assert.equal(s.job.level, 0);
  addSkill(s, 'cooking', 200);
  workShift(s, fixed(0), 70);
  assert.equal(s.job.level, 1);
  assert.ok(quitJob(s).ok); assert.equal(s.job, null);
});

test('a shift through perform respects once-a-day and pays', () => {
  const s = fresh('regular'); applyJob(s, 'cafe'); s.minutes = 9 * 60; s.here = 'cafeteria';
  const a = dynamicActions(s, 'cafeteria').find((x) => x.shift);
  const before = s.money;
  perform(s, a, quiet);
  assert.ok(s.money > before);
  assert.equal(actionStatus(s, a).ok, false);
});

test('traits change learning and need decay; fun is part of mood', () => {
  const a = fresh('regular'), b = fresh('regular');
  assert.ok(setTraits(b, ['neat', 'bookworm']).ok);
  assert.equal(setTraits(b, ['neat']).ok, false);
  advance(a, 240, {}, quiet); advance(b, 240, {}, quiet);
  assert.ok(b.hygiene > a.hygiene);
  const s = fresh('regular'); s.fun = 5;
  assert.equal(mood(s).label, 'Bored');
  s.fun = 70; s.here = 'hostel-ob'; s.residence = 'hostel-ob';
  perform(s, ACTIONS.hostel.find((x) => /Ludo/.test(x.label)), quiet);
  assert.ok(s.fun > 70);
});

test('dreams track progress and pay out once', () => {
  const s = fresh('bigman');
  assert.ok(setDream(s, 'mogul').ok);
  s.money = 1e6;
  for (const id of ['charging', 'pos', 'provision']) buyBusiness(s, id);
  assert.ok(dreamProgress(s).done);
  const cash = s.money;
  assert.ok(checkDream(s)); assert.equal(s.money, cash + DREAM_REWARD);
  assert.equal(checkDream(s), null);
});

test('friendships grow through stages; gestures unlock; asking out needs close friends', () => {
  const s = fresh('regular');
  assert.equal(stageOf(0), 'Stranger'); assert.equal(stageOf(35), 'Friend');
  const npc = { name: 'Aisha', title: 'Student' };
  const hug = () => socialActions(s, npc).find((a) => /Hug/.test(a.label));
  assert.equal(actionStatus(s, hug()).ok, false);
  assert.ok(addRel(s, 'Aisha', 30));
  assert.equal(actionStatus(s, hug()).ok, true);
  perform(s, hug(), quiet);
  assert.equal(actionStatus(s, hug()).ok, false, 'once a day');
  const ask = socialActions(s, npc).find((a) => /Ask/.test(a.label));
  assert.equal(actionStatus(s, ask).ok, false);
  addRel(s, 'Aisha', 40);
  assert.equal(askOut(s, 'Aisha', fixed(0)).kind, 'good');
  assert.equal(s.partner, 'Aisha');
  assert.ok(dynamicActions(s, 'cafeteria').some((a) => /Date with Aisha/.test(a.label)));
  assert.ok(textFriend(s, 'Aisha').ok); assert.equal(textFriend(s, 'Aisha').ok, false);
  assert.ok(breakUp(s).ok); assert.equal(s.partner, null);
  assert.equal(friendsCount(s), 1);
});

test('SUG: declare with the right CGPA, campaign, and the result comes out after election day', () => {
  const s = fresh('regular'); s.money = 50000;
  assert.equal(declare(s, 'president').ok, false, 'needs a test result');
  s.grades = [{ points: 3 }];
  assert.match(declare(s, 'president').msg, /CGPA/);
  assert.ok(declare(s, 'welfare').ok);
  assert.equal(s.sug.run.election, nextElection(s.day));
  assert.ok(isElectionDay(s.sug.run.election));
  const c = campaignAction(s, 'cafeteria'); s.minutes = 12 * 60;
  perform(s, c, quiet);
  assert.ok(s.sug.run.support > 0);
  assert.equal(actionStatus(s, campaignAction(s, 'cafeteria')).ok, false);
  s.sug.run.support = 200;
  s.day = s.sug.run.election + 1;
  const cash = s.money;
  socialDay(s, quiet, fixed(0.5));
  assert.equal(s.sug.office.id, 'welfare');
  assert.ok(s.money > cash, 'first allowance paid');
  const lose = fresh('regular'); lose.money = 50000; lose.grades = [{ points: 5 }]; lose.clout = 50;
  declare(lose, 'president'); lose.day = lose.sug.run.election + 1;
  assert.equal(resolveElection(lose, fixed(0.5)).won, false);
});

test('net worth counts cash, savings and businesses', () => {
  const s = fresh('bigman'); s.savings = 1000; buyBusiness(s, 'charging');
  assert.equal(netWorth(s), s.money + 1000 + 25000 * 0.6);
});
