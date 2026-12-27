import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { PHYSIQUES, physique, buildFor, torsoZ } from '../src/figure.js';
import { makeCharacter, applyCharacterAppearance, statureOf } from '../src/character.js';
import { BODY_TYPES, HEIGHTS, buildsFor, feetOf, normaliseAppearance, lookFor } from '../src/wardrobe.js';
import { portraits, presetsFor } from '../src/face-presets.js';
const P = PHYSIQUES;

test('athletic is a shape, not a size: broad shoulders and chest on a waist no bigger than average', () => {
  for (const g of ['male', 'female']) {
    const a = P[g].athletic, n = P[g].average;
    assert.ok(a.waist < n.waist && a.belly < n.belly, g); assert.ok(a.shoulder > n.shoulder * 1.08); assert.ok(a.bicep > n.bicep * 1.15);
    assert.ok(a.shoulder / a.waist > n.shoulder / n.waist * 1.12);
  }
  assert.ok(P.male.muscular.bicep > P.male.athletic.bicep); assert.ok(P.male.stocky.waist > P.male.average.waist * 1.2); assert.ok(P.male.plus.waist > P.male.stocky.waist);
});
test('men and women have different proportions in every shared build', () => {
  for (const id of ['slim', 'average', 'athletic', 'plus']) {
    const m = P.male[id], f = P.female[id];
    assert.ok(f.hip / f.shoulder > m.hip / m.shoulder * 1.08, id); // wider hips for the shoulders
    assert.ok(f.waist / f.hip < m.waist / m.hip * .95, id);         // a smaller waist for the hips
    assert.ok(f.bicep < m.bicep && f.neck < m.neck, id);
    assert.notEqual(physique('male', id).torso, physique('female', id).torso);
  }
  assert.ok(P.female.hourglass.waist / P.female.hourglass.hip < P.female.average.waist / P.female.average.hip);
  assert.ok(P.female.curvy.hip > P.female.average.hip * 1.1);
});
test('each gender is offered its own builds and old saves still resolve', () => {
  assert.deepEqual(buildsFor('male').map((b) => b.id), ['slim', 'average', 'athletic', 'muscular', 'stocky', 'plus']);
  assert.deepEqual(buildsFor('female').map((b) => b.id), ['slim', 'average', 'athletic', 'curvy', 'hourglass', 'plus']);
  for (const g of ['male', 'female']) for (const b of BODY_TYPES) assert.ok(PHYSIQUES[g][buildFor(g, b.id).id]);
  assert.equal(normaliseAppearance({ height: 'tall', body: 'curvy' }).body, 'curvy');
  for (let i = 0; i < 60; i++) for (const g of ['male', 'female']) { const l = lookFor(g); assert.equal(l.gender, g); assert.ok(buildsFor(g).some((b) => b.id === l.body)); }
});
test('every height is clearly different, on both genders', () => {
  for (const g of ['male', 'female']) { const h = HEIGHTS.map((x) => statureOf(g, x.id)); for (let i = 1; i < h.length; i++) assert.ok(h[i] - h[i - 1] > .05); assert.equal(new Set(HEIGHTS.map((x) => feetOf(g, x.id))).size, HEIGHTS.length); }
  const ch = makeCharacter(), top = (look) => { applyCharacterAppearance(ch, look); ch.updateMatrixWorld(true); return new Box3().setFromObject(ch.userData.appearanceParts.headMesh).max.y; };
  assert.ok(top({ gender: 'male', height: 'towering' }) - top({ gender: 'male', height: 'petite' }) > .45);
  assert.ok(top({ gender: 'male' }) > top({ gender: 'female' }));
});
test('hands hang clear of the hips and thighs on every build', () => {
  const ch = makeCharacter(), v = new Vector3();
  for (const g of ['male', 'female']) for (const { id } of buildsFor(g)) {
    applyCharacterAppearance(ch, { gender: g, body: id }); ch.updateMatrixWorld(true);
    const f = physique(g, id), k = ch.userData.body.rig.scale.x; ch.userData.parts.hands[1].getWorldPosition(v);
    assert.ok(v.x / k > Math.max(f.hip, f.hx + .1 * f.thigh) + .012, `${g} ${id} ${v.x / k}`);
  }
});
test('the shirt covers the waistband and the chest line follows the body', () => {
  for (const g of ['male', 'female']) for (const { id } of buildsFor(g)) {
    const f = physique(g, id); f.legTop.computeBoundingBox();
    const P = f.legTop.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > -.005) assert.ok(f.hx + P.getX(i) < f.hip, `${g} ${id}`);
    for (const y of [1.1, 1.3, 1.5]) assert.ok(torsoZ(f, 0, y) > .05 && torsoZ(f, 0, y, true) < -.05);
  }
});
test('ready-made faces are varied within each gender', () => {
  for (const g of ['male', 'female']) { const L = presetsFor(g).map((i) => portraits[i]); for (const [k, n] of [['faceShape', 6], ['eyes', 6], ['nose', 5], ['lips', 5], ['hair', 10], ['skin', 5]]) assert.ok(new Set(L.map((l) => l[k])).size >= n, `${g} ${k}`); assert.ok(L.every((l) => l.gender === g)); }
});
