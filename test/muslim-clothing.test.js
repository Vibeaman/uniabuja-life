import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLOTHES, FACE_FEATURES as FEATURES } from '../src/wardrobe.js';
import { npcLook } from '../src/campus-npcs.js';
import { gateCheck } from '../src/gate.js';
import { newState } from '../src/game.js';

test('jalabiya, abaya, hijab, khimar and hula cap can be chosen', () => {
  const fulls = CLOTHES.full.map((f) => f.id);
  assert.ok(fulls.includes('jalabiya') && fulls.includes('abaya'));
  const hats = FEATURES.find((f) => f.key === 'hat').options.map((o) => o.id);
  for (const h of ['hijab', 'khimar', 'hula', 'kufi']) assert.ok(hats.includes(h), h);
});
test('campus NPCs only put hijabs and abayas on women', () => {
  for (let i = 0; i < 400; i++) {
    const m = npcLook('male', i), f = npcLook('female', i);
    assert.ok(!['hijab', 'khimar'].includes(m.hat), `male ${i}`); assert.notEqual(m.full, 'abaya');
    assert.notEqual(f.full, 'jalabiya');
  }
});
test('Mama Gate never asks for a hijab to come off', () => {
  const s = newState({ name: 'Aisha', gender: 'female' });
  s.appearance = { ...(s.appearance || {}), hat: 'hijab', hair: 'afro', hairColor: 'blonde' };
  for (let k = 0; k < 20; k++) { const r = gateCheck(s, () => 0.99); assert.equal(r.pass, true); assert.doesNotMatch(r.msg || '', /remove/i); }
});
