import test from 'node:test';
import assert from 'node:assert/strict';
import { callOut, mamaNote, hairOffence, mamaStatus, gateCheck, begMama, sneakIn, sweetMood, MAMA, MAMA_PASS_PTS, restyle } from '../src/gate.js';
import { ACTIONS, perform, actionStatus, newState } from '../src/game.js';
import { normaliseAppearance, HAIRSTYLES } from '../src/wardrobe.js';

const at = (day, h, o = {}) => ({ day, minutes: h * 60, social: 50, appearance: { hair: 'short', hairColor: 'black', hat: 'none', ...o } });
// A weekday where she is not in a sweet mood.
const DAY = [1, 2, 3, 4, 8, 9, 10, 11].find((d) => !sweetMood({ day: d }));

test('she only objects to the hairstyles and dyes on her list', () => {
  for (const h of ['afro', 'locs', 'freeform', 'braids', 'boxbraids', 'cornrows', 'twists']) assert.ok(hairOffence({ hair: h }), h);
  for (const h of ['short', 'bald', 'fade', 'bun', 'ponytail', 'bob']) assert.equal(hairOffence({ hair: h, hairColor: 'black' }), null, h);
  assert.ok(hairOffence({ hair: 'short', hairColor: 'blonde' }));
  assert.ok(HAIRSTYLES.some((h) => h.id === 'freeform'));
});

test('her hours: weekdays 07:00–16:00, Friday till 14:00, lunch 12:30–13:30', () => {
  assert.equal(mamaStatus(at(1, 6.5)).here, false);
  assert.equal(mamaStatus(at(1, 9)).here, true);
  assert.equal(mamaStatus(at(1, 13)).lunch, true);
  assert.equal(mamaStatus(at(1, 16.5)).here, false);
  assert.equal(mamaStatus(at(5, 15)).here, false, 'Friday she leaves at 14:00');
  assert.equal(mamaStatus(at(6, 10)).here, false, 'no weekends');
});

test('the gate check stops banned hair while she is on duty', () => {
  assert.equal(gateCheck(at(DAY, 9, { hair: 'locs' })).pass, false);
  assert.equal(gateCheck(at(DAY, 9)).pass, true);
  assert.equal(gateCheck(at(DAY, 13, { hair: 'locs' })).pass, true, 'lunch break');
  assert.equal(gateCheck(at(DAY, 9, { hair: 'locs', hat: 'beanie' }), () => 0.1).pass, true, 'a cap can hide it');
  assert.equal(gateCheck(at(DAY, 9, { hair: 'locs', hat: 'beanie' }), () => 0.9).pass, false);
  const friend = { ...at(DAY, 9, { hair: 'afro' }), rel: { [MAMA.name]: { pts: MAMA_PASS_PTS } } };
  assert.equal(gateCheck(friend).pass, true, 'close to her');
  const sweet = [...Array(60).keys()].map((d) => d + 1).find((d) => sweetMood({ day: d }) && (d - 1) % 7 < 5);
  assert.ok(sweet, 'some days she is in a sweet mood');
  assert.equal(gateCheck(at(sweet, 9, { hair: 'afro' })).pass, true);
});

test('begging gets harder each try; sneaking can be caught', () => {
  const s = at(DAY, 9, { hair: 'afro' });
  assert.equal(begMama(s, () => 0.99).pass, false);
  assert.equal(begMama(s, () => 0.01).pass, true);
  assert.equal(s.gate.begs, 2);
  assert.equal(sneakIn(s, () => 0.1).caught, true);
  assert.equal(sneakIn(s, () => 0.9).pass, true);
});

test('a salon in town makes your hair decent', () => {
  const s = newState('T', { residence: 'gwagwalada' });
  s.away = 'gwagwalada'; s.here = 'gwagwalada'; s.minutes = 10 * 60; s.money = 5000;
  s.appearance = normaliseAppearance({ hair: 'locs', hairColor: 'blonde' });
  const cut = ACTIONS['area-gwagwalada'].find((a) => /Barbing/.test(a.label));
  assert.ok(cut && ACTIONS['area-giri'].some((a) => /Barbing/.test(a.label)));
  assert.equal(actionStatus(s, cut).ok, true);
  perform(s, cut, () => {});
  assert.equal(s.appearance.hair, 'short');
  assert.equal(hairOffence(s.appearance), null);
  restyle(s, 'bun'); assert.equal(s.appearance.hair, 'bun');
});

test('the school bus runs only from Gwagwalada; Iddo and Giri use keke and okada', () => {
  assert.ok(ACTIONS['area-gwagwalada'].some((a) => a.label === 'School bus back to campus'));
  assert.ok(ACTIONS.keke.some((a) => a.label === 'School bus to Gwagwalada'));
  for (const id of ['giri', 'iddo']) {
    assert.ok(!ACTIONS['area-' + id].some((a) => a.mode === 'bus'), id);
    assert.ok(ACTIONS['area-' + id].some((a) => a.mode === 'keke') && ACTIONS['area-' + id].some((a) => a.mode === 'okada'), id);
  }
  assert.ok(!ACTIONS.keke.some((a) => /School bus to (Giri|Iddo)/.test(a.label)));
});

test('gender: girls may wear braids, cornrows, twists and afros past Mama Gate, but not dada or dye', () => {
  for (const h of ['braids', 'boxbraids', 'cornrows', 'twists', 'afro']) {
    assert.equal(hairOffence({ hair: h }, 'female'), null, h);
    assert.ok(hairOffence({ hair: h }, 'male'), h);
  }
  for (const h of ['locs', 'freeform']) assert.ok(hairOffence({ hair: h }, 'female'), h);
  assert.ok(hairOffence({ hair: 'bun', hairColor: 'blonde' }, 'female'));
  const girl = { ...at(DAY, 9, { hair: 'boxbraids' }), gender: 'female' };
  assert.equal(gateCheck(girl).pass, true);
  const boy = { ...at(DAY, 9, { hair: 'boxbraids' }), gender: 'male' };
  const r = gateCheck(boy);
  assert.equal(r.pass, false); assert.ok(!r.msg.includes('Young person'));
});

test('people are told when she is on duty, and she calls out to those who pass', () => {
  assert.equal(mamaNote(at(DAY, 9)), 'Mama Gate is on duty until 12:30');
  assert.match(mamaNote(at(DAY, 14, { hair: 'afro' })), /until 1[46]:00\. She does not like afro$/);
  assert.match(mamaNote(at(DAY, 13)), /lunch break/); assert.match(mamaNote(at(6, 10)), /not at the gate/);
  assert.match(mamaNote(at(5, 10)), /12:30/); assert.match(mamaNote(at(5, 13.75)), /14:00/);
  for (let n = 0; n < 3; n++) { assert.ok(callOut(at(DAY, 9, { hair: 'locs' }), n).cross); assert.ok(!callOut(at(DAY, 9), n).cross); }
});
test('hijab and khimar are never commented on, whatever is under them', () => {
  for (const hat of ['hijab', 'khimar']) { const s = { ...at(DAY, 9, { hair: 'locs', hat }), gender: 'female' }; assert.ok(!callOut(s).cross); assert.match(callOut(s).text, /Well done, my daughter/); assert.ok(!/like/.test(mamaNote(s))); }
});
