// Every task must be finishable with something a player can really do. These tests use the game's own action lists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTIONS, actionStatus, dynamicActions, newState, perform } from '../src/game.js';
import { ensureDay, missionDef, poolOf, swapHustle, track } from '../src/missions.js';
import { WANTS, ensureWants, trackWants, wantDef } from '../src/wants.js';
import { CASES, COURSES, SEASONS, extraActions, trackSeason } from '../src/campus-life3.js';
import { STORIES, storyActions, storyAdvance } from '../src/stories.js';
import { DREAMS, applyJob, dreamById, shiftAction, workShift } from '../src/career.js';
import { characterOptions } from '../src/quests.js';
import { newPay } from '../src/deeds.js';
import { logTx } from '../src/ledger.js';
import { recordAction } from '../src/life.js';

const student = (o = {}) => Object.assign(newState('Ziora'), { money: 60000, savings: 0, energy: 90, hunger: 60, social: 80, hygiene: 60, day: 3, minutes: 11 * 60, pantry: 5, residence: 'hostel-ng', gender: 'female', faculty: 'science', paySeen: 0, txId: 0, tx: [], traits: ['bookworm', 'neat'] }, o);
const KEYS = ['cafeteria', 'library', 'senate', 'sug', 'sports', 'gate', 'market', 'square', 'ict', 'halls', 'press', 'snooker', 'minimart', 'cyber', 'privatehostel', 'health', 'faculty', 'hostel', 'area-giri', 'area-iddo', 'area-gwagwalada'];
const hereOf = (s, k) => (k === 'hostel' ? s.residence : k === 'faculty' ? s.faculty : k.replace('area-', ''));
// Do one action the way the game does: run it, log the money, and send the same events.
function act(s, a, key) {
  s.here = hereOf(s, key); if (!actionStatus(s, a).ok) return null;
  const before = s.money, tx = s.txId; const r = perform(s, a, () => {}, { clock: false }); if (r.fail) return null;
  const logged = s.tx.filter((t) => t.id > tx).reduce((n, t) => n + t.amt, 0), net = s.money - before - logged;
  logTx(s, a.label, net, net > 0 && (a.earn || a.gig) ? 'hustle' : null); recordAction(s, a, s.money - before, key);
  const out = [{ type: 'action', ...a, here: s.here }]; if (a.party) out.push({ type: 'party' }); if (a.chat) out.push({ type: 'chat' }); if (a.buys) out.push({ type: 'buy', id: a.buys });
  const amt = newPay(s); if (amt) out.push({ type: 'pay', amt }); return out;
}
// What finishes a task when done as often as needed; `other` are the things that are not building actions.
const other = [{ type: 'ride' }, { type: 'chat' }, { type: 'text' }, { type: 'buy', id: 'fan' }];
function ways(on, keys = KEYS) {
  const found = [];
  for (const key of keys) for (const minutes of [7.5, 11, 13, 17, 21]) for (const a of [...dynamicActions(student({ minutes: minutes * 60, here: hereOf(student(), key) }), key), ...ACTIONS[key]]) {
    if (a.ride || a.venue) continue; const s = student({ minutes: minutes * 60 }), events = act(s, a, key); if (events?.some(on)) found.push(key + ': ' + a.label);
  }
  return [...new Set(found)];
}

test('every hustle can be finished, and the Go button leads to a place where it counts', () => {
  const key = { home: 'hostel', faculty: 'faculty' };
  for (const cat of ['grind', 'life', 'link']) for (const d of poolOf(cat)) {
    const list = ways(d.on); assert.ok(list.length || other.some(d.on), `${d.id}: nothing in the game counts`);
    if (d.where && d.where !== 'keke' && d.id !== 'chat') assert.ok(ways(d.on, [key[d.where] || d.where]).length, `${d.id}: Go leads to ${d.where}, where nothing counts`);
  }
});
test('the print task: photocopying at the library counts, even with no assignment (what a player reported)', () => {
  const s = student({ minutes: 20 * 60 }); s.ms = { day: s.day, list: [{ id: 'print', prog: 0, done: false }, { id: 'keke', prog: 0, done: false }, { id: 'chat', prog: 0, done: false }], bonus: false };
  const a = ACTIONS.library.find((x) => x.label === 'Photocopy handouts'); assert.equal(actionStatus({ ...s, here: 'library' }, ACTIONS.library.find((x) => /Print your assignment/.test(x.label))).ok, false);
  const out = act(s, a, 'library').flatMap((e) => track(s, e)); assert.ok(s.ms.list[0].done); assert.match(out[0].msg, /Hustle done/);
  assert.ok(ways(missionDef('print').on).some((w) => /past questions/.test(w)));
});
test('checking on a friend needs a real text, not a textbook', () => {
  const on = missionDef('friend').on, book = ACTIONS.press.find((a) => a.label === 'Buy a textbook');
  assert.ok(on({ type: 'text' })); assert.ok(!on({ type: 'action', ...book })); assert.ok(wantDef('text').on({ type: 'text' }));
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /startsWith\('text:'\)\) trackAll\(\{ type: 'text' \}\)/); assert.match(main, /if \(!why\) trackAll\(\{ type: 'text' \}\)/); assert.match(main, /sr\.talked \|\| sr\.rel\) \{ trackAll\(\{ type: 'chat' \}\); trackAll\(\{ type: 'text' \}\)/);
});
test('all kinds of work count towards hustle money, and pay you lose is taken off', () => {
  const s = student(); s.ms = { day: s.day, list: [{ id: 'earn', prog: 0, done: false }], bonus: true };
  const feed = () => track(s, { type: 'pay', amt: newPay(s) });
  applyJob(s, 'cafe'); assert.ok(shiftAction(s, 'cafeteria')); workShift(s, () => 0.5); feed(); const one = s.ms.list[0].prog; assert.ok(one >= 1400);
  characterOptions('plug', s).find((o) => o.id === 'sell').run(); feed(); assert.ok(s.ms.list[0].done || s.ms.list[0].prog === one + 1500);
  const t = student(); t.ms = { day: t.day, list: [{ id: 'earn', prog: 0, done: false }], bonus: true };
  logTx(t, 'Gig', 2000, 'hustle'); track(t, { type: 'pay', amt: newPay(t) }); logTx(t, 'Gig (stopped early)', -1500, 'hustle'); track(t, { type: 'pay', amt: newPay(t) }); assert.equal(t.ms.list[0].prog, 500);
  logTx(t, 'Hustle: Make ₦3,000 hustling', 2000); logTx(t, 'Sold: Business centre', 90000); logTx(t, 'From @posh', 50000, 'gift'); logTx(t, 'Added with Paystack', 50000, 'gift'); assert.equal(newPay(t), 0);
  assert.equal(newPay({ txId: 9, tx: [{ id: 9, day: 1, amt: 500, cat: 'hustle', label: 'x' }], day: 1 }), 0); // an older save starts counting from now
});
test('every want can be done, and closed things are not asked for at night', () => {
  for (const w of WANTS) assert.ok(ways(w.on).length || other.some(w.on), w.id);
  for (let i = 0; i < 300; i++) { const s = student({ minutes: 23 * 60, wants: [] }); for (const w of ensureWants(s)) assert.ok(!['lecture', 'ball', 'earn'].includes(w.id), w.id); }
  const s = student({ wants: [{ id: 'text', until: 1e9 }] }); assert.ok(trackWants(s, { type: 'text' }).length);
});
test('no lecture task during a strike', () => {
  for (let day = 1; day < 60; day++) { const s = student({ day, strike: 2 }); ensureDay(s); assert.notEqual(s.ms.list[0].id, 'lecture'); for (let r = 0; r < 1; r += .2) { s.ms.swapped = false; swapHustle(s, 0, () => r); assert.notEqual(s.ms.list[0].id, 'lecture'); } }
});
test('every season step can be done, even by someone who has solved and passed everything', () => {
  const loose = [...other, { type: 'gram' }, { type: 'game' }, { type: 'case', id: 'leak' }, { type: 'area', id: 'gwagwalada' }, { type: 'party' }];
  for (const S of SEASONS) for (const [label, on] of S.steps) {
    const course = extraActions(student({ courses: { current: 'coding', coding: { lessons: 0 } }, minutes: 17 * 60 }), 'library').map((a) => ({ type: 'action', ...a, here: 'library' }));
    assert.ok(ways(on).length || [...loose, ...course].some(on), `${S.name}: ${label}`);
  }
  const T = Date.UTC(2027, 0, 20), i = SEASONS[1].steps.findIndex(([l]) => /mystery/.test(l)), s = student({ season: { id: 'harmattan', step: i, n: 0 }, cases: { active: null, found: [], solved: CASES.map((c) => c.id), cold: {} } });
  assert.ok(trackSeason(s, { type: 'chat' }, T)); assert.equal(s.season.step, i + 1);
  const g = SEASONS[2].steps.findIndex(([l]) => /certificate/.test(l)), q = student({ season: { id: 'grind', step: g, n: 0 }, courses: Object.fromEntries(COURSES.map((c) => [c.id, { passed: true }])) });
  assert.ok(trackSeason(q, { type: 'chat' }, Date.UTC(2027, 4, 2))); assert.equal(q.season.step, g + 1);
});
test('every mystery and every story can be played to the end, on time and in the right place', () => {
  for (const C of CASES) {
    const s = student({ cases: { active: C.id, found: [], solved: [], cold: {} } });
    for (const [key] of C.clues) { assert.ok(ACTIONS[key], key); const a = extraActions(s, key).find((x) => /^🔍/.test(x.label)); assert.ok(a?.keep, `${C.id} at ${key}`); assert.ok(act(s, a, key), `${C.id} at ${key}`); }
    assert.equal(s.cases.found.length, C.clues.length);
  }
  for (const S of STORIES) S.steps[0].options.length && (function play() {
    const s = student({ story: { id: S.id, step: 0 } });
    for (let n = 0; n < 9 && s.story; n++) {
      const at = S.steps[s.story.step].at, id = hereOf(s, at === 'home' ? 'hostel' : at), a = storyActions(s, id)[0]; assert.ok(a?.keep, `${S.id} step ${n}`);
      s.here = id; s.energy = 90; s.minutes = [11, 16, 19].map((h) => h * 60).find((m) => actionStatus({ ...s, minutes: m }, a).ok); assert.ok(s.minutes, `${S.id}: ${a.label}`);
      perform(s, a, () => {}, { clock: false }); storyAdvance(s, a.storyOpt);
    }
    assert.ok(s.storiesDone.includes(S.id));
  })();
});
test('dreams start unfinished, and furniture from the Decorate shop counts for Dream Room', () => {
  for (const d of DREAMS) assert.ok(dreamById(d.id));
  const D = dreamById('decor'), room = (n) => ({ rooms: { x: { owned: ['mattress'], things: Object.fromEntries(Array.from({ length: n }, (_, i) => ['x' + i, 'thing' + i])) } } });
  assert.equal(D.progress(room(5)).done, false); assert.equal(D.progress(room(6)).done, true);
});
