import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mood, powerOn } from '../src/game.js';
import { testModifier } from '../src/academics.js';
import { feelings } from '../src/feelings.js';
import * as F from '../src/fears.js';
const make = (o) => Object.assign(newState('Ada'), { day: 10, minutes: 700, money: 50000 }, o);

test('a fear is beaten by facing it on three different days, and never comes back', () => {
  for (const id of F.FEAR_IDS) {
    const s = make(); assert.match(F.takeFear(s, id), /New fear/); let r;
    for (let i = 0; i < 3; i++) { assert.ok(F.stirs(s, id)); assert.ok(F.scene(s, id)); r = F.meetFear(s, id, 'face'); assert.equal(F.meetFear(s, id, 'face'), null, 'once a day'); assert.equal(F.stirs(s, id), false); s.day++; }
    assert.ok(r.won); assert.ok(F.beaten(s, id)); s.day += 30; assert.equal(F.takeFear(s, id), null); assert.equal(F.hasFear(s, id), false);
  }
});
test('running feels good and makes it bigger, up to a limit', () => {
  const s = make({ fun: 50 }); F.takeFear(s, 'lizard'); for (let i = 0; i < 5; i++) { const r = F.meetFear(s, 'lizard', 'run'); assert.ok(r.ran); assert.ok(F.scene(s, 'lizard')); s.day++; }
  assert.equal(s.fears.now.lizard.left, F.WORST); assert.ok(s.fun > 50);
});
test('a friend can help, but not on the last day', () => {
  const s = make({ rel: { Sani: { pts: 30, seen: 1, done: {} } } }); F.takeFear(s, 'dark'); assert.equal(F.helper(s), 'Sani');
  F.meetFear(s, 'dark', 'friend'); s.day++; F.meetFear(s, 'dark', 'friend'); s.day++; assert.ok(!F.fearOptions(s, 'dark').some((o) => o.id === 'friend')); assert.equal(F.meetFear(s, 'dark', 'friend'), null); assert.ok(F.meetFear(s, 'dark', 'face').won);
  const t = make(); F.takeFear(t, 'dark'); assert.deepEqual(F.fearOptions(t, 'dark').map((o) => o.id), ['face', 'run']);
});
test('two at a time at most, with days between them, and small things must add up', () => {
  const s = make(); F.takeFear(s, 'test'); assert.equal(F.takeFear(s, 'dark'), null); s.day += 2; assert.ok(F.takeFear(s, 'dark')); s.day += 2; assert.equal(F.takeFear(s, 'broke'), null); assert.equal(F.fearsNow(s).length, 2);
  const w = make(); for (let i = 0; i < 9; i++) assert.equal(F.wear(w, 'dark', 3), null); w.day++; assert.equal(F.wear(w, 'dark', 3), null); w.day++; assert.ok(F.wear(w, 'dark', 3));
});
test('what each one changes: test marks, the mood in the dark and with no money', () => {
  const s = make(), base = testModifier(s).bonus; F.takeFear(s, 'test'); assert.equal(testModifier(s).bonus, base - 6); F.meetFear(s, 'test', 'face'); assert.equal(testModifier(s).bonus, base); for (let i = 0; i < 2; i++) { s.day++; F.meetFear(s, 'test', 'face'); } s.day = 10; assert.equal(testModifier(s).bonus, base + 3);
  const p = make({ money: 100 }), sad = mood(p).score; p.fears = { now: {}, won: { broke: 1 } }; assert.ok(mood(p).score > sad); assert.ok(!feelings(p).some((f) => f.name === 'Sapa'));
  const d = make({ minutes: 1290 }); while (powerOn(d)) d.day++; assert.ok(feelings(d).some((f) => f.name === 'NEPA took light')); F.takeFear(d, 'dark'); assert.ok(feelings(d).some((f) => f.name === 'Afraid of the dark')); d.fears = { now: {}, won: { dark: 1 } }; assert.ok(!feelings(d).some((f) => /NEPA|dark/.test(f.name)));
});
