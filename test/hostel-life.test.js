import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, perform, ACTIONS } from '../src/game.js';
import * as N from '../src/noise.js';
import * as V from '../src/visits.js';
import * as L from '../src/student-life.js';
import { STUDENTS, studentBy } from '../src/students.js';

const make = (o) => Object.assign(newState('Ada'), { residence: 'hostel-ob', here: 'hostel-ob', gender: 'male', epochDay: 20000, day: 10, minutes: 600, money: 20000, pantry: 2 }, o);
const loudNight = (id = 'hostel-ob') => { const s = make({ residence: id, here: id }); while (!N.tonight(s)) s.day++; s.minutes = 1400; return s; };

test('music about two nights a week, at night only, and one night lasts past midnight', () => {
  let n = 0; for (let d = 1; d <= 700; d++) n += !!N.tonight(make({ day: d, minutes: 1200 })); assert.ok(n > 140 && n < 260, String(n));
  const s = loudNight(), T = N.tonight(s); assert.ok(studentBy(T.who).home === 'hostel-ob');
  for (let m = 360; m < 1320; m += 15) assert.equal(N.musicNow({ ...s, minutes: m }), null);
  assert.ok(N.musicNow({ ...s, minutes: 1435 })); assert.equal(N.tonight({ ...s, day: s.day + 1, minutes: 20 }).night, T.night);
  assert.equal(N.musicNow(s, false), null, 'no light, no music'); for (const id of ['hostel-pgg', 'giri']) assert.ok(N.tonight(loudNight(id)).who);
});
test('begging, shouting, reporting and joining each change what you hear and what they remember', () => {
  let s = loudNight(); const who = N.tonight(s).who; N.noiseAct(s, 'beg', () => .1); assert.ok(N.musicNow(s).level < .5);
  N.noiseAct(s, 'shout', () => .9); assert.ok(N.musicNow(s).level > 1); N.noiseAct(s, 'report'); assert.equal(N.musicNow(s), null); assert.ok(L.remembers(s, who, 'reported')); assert.match(L.recall(s, who), /reported me/);
  s = loudNight(); const f = s.fun; assert.ok(N.noiseAct(s, 'join', () => .1).joined); assert.ok(s.fun > f && N.partying(s) && N.musicNow(s)); assert.ok(N.NOISE_ACTS(s, true).find((o) => o.id === 'join').off);
  s.day += 1; s.minutes = 1200; N.nightOf(s); assert.equal(N.musicNow(s), null);
});
test('through the wall it is mostly bass; it clears up towards their door', () => {
  const room = N.through({}), far = N.through({ corridor: 14 }), near = N.through({ corridor: 1 }), down = N.through({ floor: 0 }), in103 = N.through({ inside: true });
  assert.ok(room.cut < 300 && far.cut < near.cut && near.cut < in103.cut && down.level < room.level && far.level < near.level && near.level < in103.level);
});
test('sleeping through it leaves you tired, unless you have earplugs', () => {
  const sleep = ACTIONS.hostel.find((a) => a.label === 'Sleep'), run = (o) => { const s = Object.assign(loudNight(), { energy: 10 }, o); N.musicNow(s); const r = perform(s, sleep, () => {}, { clock: false, force: true }); return [s.energy, r.msg]; };
  const a = run({}), b = run({ gear: { earplugs: true } }); if (/music next door/.test(a[1])) assert.ok(a[0] < b[0]);
  assert.ok(N.sleepLoss(loudNight()) > .3); assert.equal(N.sleepLoss(Object.assign(loudNight(), { gear: { earplugs: true } })), 0);
});
test('only your own hostel knocks; the other gender waits with the porter; a house gets people you know', () => {
  for (let i = 0; i < 200; i++) { const s = make({ day: 10 + i }); s.rel = Object.fromEntries(STUDENTS.map((m) => [m.name, { pts: 40, seen: 1, done: {} }])); const v = V.nextKnock(s, 'hostel', 'male'); assert.equal(studentBy(v.who).gender, v.type === 'porter' ? 'female' : 'male'); }
  assert.equal(V.nextKnock(make(), 'house', 'male'), null); const s = make({ rel: { Kemi: { pts: 12, seen: 1, done: {} } } }); assert.equal(V.nextKnock(s, 'house', 'male').who, 'Kemi');
  const t = make(); let n = 0; for (let m = 480; m < 1320; m++) { t.minutes = m; n += !!V.nextKnock(t, 'hostel', 'male'); } assert.equal(n, L.PER_DAY.knock);
});
test('every answer at the door and inside says something and keeps the save whole; nothing valuable is taken', () => {
  for (const m of STUDENTS) { assert.ok(V.atDoor(m.name)); for (const luck of [.01, .5, .99]) for (const pantry of [0, 2]) {
    for (const o of V.DOOR) { const s = make({ pantry }), r = V.answerDoor(s, m.name, o.id, () => luck); assert.ok(r.open || r.msg); }
    for (const o of V.INSIDE(make({ pantry }))) for (const looks of [0, 1, 2]) { const s = make({ pantry }), r = V.hostAct(s, m.name, o.id, looks, () => luck); assert.ok(r.ask || !/undefined|false|NaN/.test(r.msg)); assert.ok(s.pantry >= Math.max(0, pantry - 1) && s.money >= 20000 - 600); assert.ok(V.seesHome(m.name, looks, 3)); } } }
  assert.ok(V.homeLooks({ owned: [] }, null) === 0 && V.homeLooks({ owned: Array(12) }, 'flat') === 2);
});
test('anybody can be asked what brings them', () => { for (const m of STUDENTS) { const s = make({ rel: { [m.name]: { pts: 20, seen: 1, done: {} } } }); assert.ok(L.startAny(s, m.name, 'meet')); assert.ok(L.lineNow(s)); } });
