import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { animateEmote, animateWalk } from '../src/character.js';

const part = () => ({ rotation: { x: 0, y: 0, z: 0 } });
const person = (stride) => ({ userData: { stride, limbs: { armL: part(), armR: part(), legL: part(), legR: part() }, joints: { kneeL: part(), kneeR: part(), elbowL: part(), elbowR: part() } } });
const swing = (stride) => { const p = person(stride); for (let i = 0; i < 60; i++) animateWalk(p, Math.PI / 2, 1); return p.userData; };
test('long clothes shorten the step so legs never push through the cloth, and arms still swing', () => {
  const trousers = swing(undefined), abaya = swing(.3);
  assert.ok(Math.abs(trousers.limbs.legL.rotation.x) > .55); assert.ok(Math.abs(abaya.limbs.legL.rotation.x) < .2); assert.ok(Math.abs(abaya.joints.kneeL.rotation.x) < .3);
  assert.equal(abaya.limbs.armL.rotation.x, trousers.limbs.armL.rotation.x);
  const dancer = person(.3); animateEmote(dancer, 'dance', Math.PI / 18); assert.ok(dancer.userData.limbs.legL.rotation.x < .2);
  const line = readFileSync(new URL('../src/clothes.js', import.meta.url), 'utf8').match(/ch\.userData\.stride = .*/)[0]; for (const w of ['maxi', 'longskirt', 'wrapper', 'pencil', 'skirt', 'denimskirt', 'pleated', 'abaya', 'gown']) assert.ok(line.includes(`'${w}'`), w);
});
