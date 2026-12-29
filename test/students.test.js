import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { STUDENTS, studentBy } from '../src/students.js';
import { CLOTHES } from '../src/wardrobe.js';
import { LOCATIONS } from '../src/world.js';
import { MALE_NAMES, FEMALE_NAMES, seededName, backgroundName } from '../src/talk.js';
import { HOSTEL_GENDER } from '../src/wardrobe.js';
import * as L from '../src/student-life.js';

const fresh = (o) => Object.assign(newState('Ada'), { day: 10, minutes: 600, money: 50000, knowledge: 40 }, o);
const NAMES = STUDENTS.map((m) => m.name), seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('twenty different people: names that match, own faces, and hostels they may live in', () => {
  assert.equal(STUDENTS.length, 20); assert.equal(new Set(NAMES).size, 20);
  assert.equal(new Set(STUDENTS.map((m) => JSON.stringify(m.look))).size, 20);
  STUDENTS.forEach((m, i) => {
    assert.equal(m.gender, i % 2 ? 'female' : 'male', m.name); assert.ok((i % 2 ? FEMALE_NAMES : MALE_NAMES).includes(m.name));
    assert.ok(LOCATIONS.some((l) => l.id === m.home)); assert.ok(!HOSTEL_GENDER[m.home] || HOSTEL_GENDER[m.home] === m.gender, m.name);
    assert.ok(m.hi.length >= 4 && m.txt.length >= 2 && m.yabbed.length >= 2 && m.low && m.deep && m.side);
    for (const a of m.asks) assert.ok(L.ASK_IDS.includes(a), a);
    for (const k of ['top', 'bottom', 'full', 'shoes', 'bag']) { const it = CLOTHES[k].find((c) => c.id === m.look[k]); assert.ok(it && (!it.g || it.g === m.gender[0]), `${m.name} ${k}`); }
  });
});
test('strangers in the background never share a name with one of the twenty', () => {
  for (let i = 0; i < 400; i++) for (const g of ['male', 'female']) assert.ok(!studentBy(backgroundName('x' + i, g)));
  assert.equal(seededName('roomie:a:b', 'male'), seededName('roomie:a:b', 'male'));
});
test('every ask can be answered every way, in person and by text, without breaking the save', () => {
  for (const m of STUDENTS) for (const id of L.ASK_IDS) for (const via of ['meet', 'text']) for (let k = 0; k < 6; k++) for (const luck of [.01, .5, .99]) {
    const s = fresh({ pantry: 2 }); L.castDay(s);
    const w = L.feelingsOf(s, m.name); w.owes = id === 'back' || id === 'excuse' ? { amt: 1000, due: 9, will: true } : undefined; if (id === 'collect') w.lent = { amt: 1500, day: 7 };
    L.start(s, m.name, id, via, id === 'result' ? { q: 0, win: k % 2 === 0 } : null, () => luck);
    while (L.askNow(s).step >= 0) assert.ok(L.answer(s, 'along').more);
    assert.ok(L.lineNow(s).length > 5 && !/undefined|NaN|\{/.test(L.lineNow(s)), L.lineNow(s));
    const o = L.choices(s)[k]; if (!o) continue;
    const r = L.answer(s, o.id, () => luck);
    assert.ok(r && (r.aired || (r.say && !/undefined|NaN|\{/.test(r.say + (r.note || '')))), id + o.id);
    assert.equal(L.askNow(s), null);
    for (const v of ['money', 'fun', 'social', 'energy', 'hunger', 'knowledge', 'hygiene']) assert.ok(Number.isFinite(s[v]) && s[v] >= 0, `${id}/${o.id} ${v}`);
    JSON.parse(JSON.stringify(s));
  }
});
test('money lent is owed, shows in the history, and comes back or gets an excuse', () => {
  const s = fresh(); L.start(s, 'Tunde', 'money', 'meet', { amt: 2000 }); L.answer(s, 'yes', () => .1);
  assert.equal(s.money, 48000); assert.equal(s.tx[0].amt, -2000); assert.equal(L.feelingsOf(s, 'Tunde').owes.amt, 2000);
  s.day += 5; L.castDay(s); const a = L.nextAsk(s, 'meet', ['Tunde'], () => .1); assert.equal(a.id, 'back');
  L.answer(s, 'take'); assert.equal(s.money, 50000); assert.equal(L.feelingsOf(s, 'Tunde').owes, undefined);
  const t = fresh(); L.start(t, 'Tunde', 'money', 'meet', { amt: 2000 }); L.answer(t, 'yes', () => .9); t.day += 6; L.castDay(t);
  assert.equal(L.nextAsk(t, 'text', ['Tunde'], () => .1).id, 'excuse');
});
test('they remember, each in their own way, and saying sorry clears it', () => {
  const s = fresh(); L.start(s, 'Amaka', 'money', 'text', { amt: 1000 }); L.answer(s, 'air');
  assert.match(L.recall(s, 'Amaka'), /Blue tick/); assert.equal(L.hello(s, 'Amaka', () => .1), L.recall(s, 'Amaka'));
  assert.notEqual(L.hello(s, 'Amaka', () => .9), L.recall(s, 'Amaka')); // once a day
  L.sorry(s, 'Amaka'); assert.ok(!L.remembers(s, 'Amaka', 'aired'));
  L.start(s, 'Sani', 'charger', 'meet'); L.answer(s, 'yes', () => .9); s.day += 1; assert.match(L.recall(s, 'Sani'), /your charger yesterday/);
  s.day += L.FORGET + 1; L.castDay(s); assert.equal(L.recall(s, 'Sani'), null);
});
test('a lie about being broke can be found out, and word travels', () => {
  const s = fresh(); L.start(s, 'Zainab', 'money', 'meet', { amt: 1000 }); L.answer(s, 'broke', () => .1);
  assert.ok(L.remembers(s, 'Zainab', 'lied')); assert.equal(Object.values(s.cast.who).filter((w) => w.mem.some((m) => m.k === 'heard')).length, 1);
  const t = fresh({ money: 100 }); L.start(t, 'Zainab', 'money', 'meet', { amt: 1000 }); L.answer(t, 'broke', () => .1); assert.ok(!L.remembers(t, 'Zainab', 'lied'));
});
test('yabs: jokers laugh, hot tempers may not, and there is a daily limit', () => {
  const s = fresh(); while (L.moodOf('Chidi', s.day).id === 'low' || L.moodOf('Amaka', s.day).id === 'low') s.day++;
  assert.ok(L.yab(s, 'Chidi', () => .8).ok); assert.ok(!L.yab(s, 'Amaka', () => .8).ok); assert.ok(L.feelOf(s, 'Amaka') < 0);
  L.yab(s, 'Chidi', () => .1); assert.equal(L.canYab(s, 'Chidi'), false); s.day++; assert.ok(L.canYab(s, 'Chidi'));
  assert.equal(new Set(L.yabsFor(s, 'Kemi')).size, 3);
});
test('nobody disturbs you too often', () => {
  const s = fresh(); let n = 0; for (let m = 360; m < 1320; m++) { s.minutes = m; for (const via of ['meet', 'text']) if (L.freeForAsk(s, via) && L.nextAsk(s, via, NAMES)) { n++; L.giveUp(s); } }
  assert.equal(n, 6);
});
test('you cannot borrow from everybody', () => {
  const s = fresh({ money: 0 }); for (const m of STUDENTS) { L.feelingsOf(s, m.name).feel = 50; s.rel ??= {}; s.rel[m.name] = { pts: 150, done: {}, seen: 1 }; L.borrow(s, m.name, () => .01); }
  assert.ok(L.youOwe(s) <= L.MAX_DEBT); assert.equal(s.money, L.youOwe(s)); const who = NAMES.find((n) => L.feelingsOf(s, n).lent); s.day += 2;
  assert.equal(L.nextAsk(s, 'meet', [who], () => .1).id, 'collect'); assert.ok(L.answer(s, 'pay').say); assert.ok(!L.feelingsOf(s, who).lent);
});
test('beating around the bush: play along, or make them say it', () => {
  const s = fresh(); L.start(s, 'Segun', 'answers', 'text'); assert.match(L.lineNow(s), /personnn/);
  assert.equal(L.choices(s)[1].id, 'straight'); L.answer(s, 'straight'); assert.match(L.lineNow(s), /assignment/); assert.ok(s.dm.log.Segun.length >= 4);
  assert.equal(L.stale(s), false); s.minutes += L.TEXT_LIFE + 1; assert.ok(L.stale(s)); L.giveUp(s); assert.ok(L.remembers(s, 'Segun', 'aired'));
});
test('hostels only hold their own students, and night brings them home', () => {
  for (const m of STUDENTS) assert.ok(L.inside(m.home, 'hostel', { day: 3, minute: 1300, gender: HOSTEL_GENDER[m.home] }).every((n) => studentBy(n).gender === HOSTEL_GENDER[m.home]));
  assert.ok(L.inside('hostel-ob', 'hostel', { day: 3, minute: 1300 }).length);
});
