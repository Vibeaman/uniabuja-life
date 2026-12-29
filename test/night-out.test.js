import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import * as O from '../src/night-out.js';
import * as L from '../src/student-life.js';
import { CLUB_IDS, night, paidIn } from '../src/clubs.js';
import { STUDENTS, studentBy } from '../src/students.js';
import { isVeil } from '../src/wardrobe.js';

const make = (o) => Object.assign(newState('Ada'), { epochDay: 20000, day: 12, minutes: 1200, money: 200000 }, o); // day 12 is a Friday
const friends = (s, ...n) => { s.rel = {}; for (const x of n) s.rel[x] = { pts: 20, seen: s.day, done: {}, title: 'Student' }; return s; };
const seq = (...a) => { let i = 0; return () => a[i++ % a.length]; };

test('nobody who covers their hair is ever placed in a club or named in a club story', () => {
  const covered = STUDENTS.filter((m) => isVeil(m.look.hat)).map((m) => m.name); assert.ok(covered.length >= 3);
  for (const n of Object.keys(O.GOERS)) { assert.ok(studentBy(n), n); assert.ok(!covered.includes(n), n); }
  for (let day = 1; day < 200; day++) for (const id of CLUB_IDS) for (const n of O.crewAt(make({ day }), id)) assert.ok(n in O.GOERS);
  assert.equal(O.invite(friends(make({ minutes: 1100, appearance: { hat: 'hijab' } }), 'Danjuma')), null);
});
test('the crew is the same all night, past midnight too, and nobody is in two clubs', () => {
  let some = 0; for (let day = 1; day < 120; day++) { const all = CLUB_IDS.flatMap((id) => O.crewAt(make({ day }), id)); assert.equal(new Set(all).size, all.length); some += all.length;
    for (const id of CLUB_IDS) assert.deepEqual(O.crewAt(make({ day }), id), O.crewAt(make({ day: day + 1, minutes: 60 }), id)); }
  assert.ok(some / 119 > 4, String(some / 119)); assert.deepEqual(O.crewAt(make({ minutes: 700 }), 'tozy'), []);
});
test('an invitation: say yes and they wait there, your entry can be paid, and not showing is remembered', () => {
  const s = friends(make({ minutes: 1100 }), 'Danjuma'), a = O.invite(s, () => .5); assert.equal(a.who, 'Danjuma'); assert.ok(L.lineNow(s).includes('tonight')); assert.equal(O.invite(s), null);
  assert.ok(L.answer(s, 'yes').up !== undefined); const club = s.outing.club; assert.ok(paidIn(s, club));
  s.minutes = 1260; assert.deepEqual(O.crewAt(s, club).slice(0, 3), s.outing.who); assert.ok(O.arrive(s, club).msg.includes('YOU CAME')); assert.ok(L.remembers(s, 'Danjuma', 'cameout')); assert.ok(!O.arrive(s, club).msg.includes('YOU CAME'));
  s.day++; s.minutes = 800; assert.equal(O.morningAfter(s), null); assert.equal(s.outing, undefined);
  const t = friends(make({ minutes: 1100 }), 'Ngozi'); O.invite(t, () => .5); L.answer(t, 'yes'); t.day++; t.minutes = 100; assert.equal(O.morningAfter(t), null); t.minutes = 800; assert.equal(O.morningAfter(t), 'Ngozi'); assert.ok(L.feelOf(t, 'Ngozi') < 3); assert.ok(L.remembers(t, 'Ngozi', 'missed'));
  assert.equal(O.invite(friends(make({ minutes: 1100 }))), null, 'only people you know');
});
test('dance, drink and photo once each; the right moves win the battle, the wrong ones lose it', () => {
  const s = make(), before = s.money; O.clubDo(s, 'kayzees', 'Chidi', 'dance'); O.clubDo(s, 'kayzees', 'Chidi', 'drink'); assert.equal(before - s.money, 6000); assert.ok(O.clubDo(s, 'kayzees', 'Chidi', 'drink').say.startsWith('Again')); assert.equal(before - s.money, 6000);
  assert.deepEqual(O.clubOptions(s, 'kayzees', 'Chidi').map((o) => o.id), ['battle', 'photo']);
  let B = O.startBattle(s, 'Chidi', seq(0, .1, .5, .1, .9, .1)), r; for (let i = 0; i < 3; i++) r = O.battleMove(s, B, B.cues[i].k, () => .99); assert.equal(r.win, true); assert.ok(L.remembers(s, 'Chidi', 'beaten')); assert.ok(!O.clubOptions(s, 'kayzees', 'Kemi').some((o) => o.id === 'battle'));
  B = O.startBattle(s, 'Kemi', () => 0); for (let i = 0; i < 3; i++) r = O.battleMove(s, B, 'fast', () => 0); assert.equal(r.win, false); assert.ok(r.over);
});
test('wahala: two a night at most, every answer works, and you never pay what you do not have', () => {
  for (const id of CLUB_IDS) for (const k of O.WAHALA_IDS) for (const o of O.wahalaOptions(make(), id, k)) for (const x of [.1, .9]) { const s = make(), m = s.money, r = O.answerWahala(s, id, k, 'Amaka', o.id, () => x); assert.ok(r.say.length > 5, k + o.id); assert.equal(m - s.money, o.cost || 0); }
  const poor = make({ money: 0 }); assert.equal(O.answerWahala(poor, 'tozy', 'bill', 'Danjuma', 'pay'), null); assert.equal(poor.money, 0);
  let any = 0; for (let day = 1; day < 60; day++) { const s = make({ day }); let n = 0; for (const id of CLUB_IDS) for (let i = 0; i < 5; i++) { const w = O.nextWahala(s, id); if (w) { n++; assert.ok(O.crewAt(s, id).includes(w.who)); } } assert.ok(n <= O.MOST); any += n; } assert.ok(any > 60); assert.ok(night(make()));
});
