import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { animateWalk, applyCharacterAppearance, makeCharacter, poseSit } from '../src/character.js';
import { MAMA } from '../src/gate.js';
import { normaliseAppearance } from '../src/wardrobe.js';

const inside = (cover, p) => { const ray = new THREE.Raycaster(p, new THREE.Vector3(0, 1, 0)); return ray.intersectObject(cover).length > 0; };
test('a long gown, wrapper or abaya covers the lap when its wearer sits, and hangs again when they stand', () => {
  for (const [full, body] of [['iro', 'plus'], ['gown', 'average'], ['abaya', 'slim'], ['abaya', 'curvy'], ['boubou', 'plus'], ['maxidress', 'average']]) {
    const ch = makeCharacter({ gender: 'female' }); applyCharacterAppearance(ch, normaliseAppearance({ ...MAMA.appearance, gender: 'female', full, body }));
    const { lap, skirts, parts, body: B } = ch.userData; assert.ok(lap, full);
    ch.updateMatrixWorld(true); assert.equal(lap.visible, false); assert.ok(skirts.every((o) => o.visible));
    poseSit(ch); ch.updateMatrixWorld(true); assert.equal(lap.visible, true, full); assert.ok(skirts.every((o) => !o.visible));
    // The top of each thigh is under the cloth all the way to the knee.
    const m = lap.material.side; lap.material.side = THREE.DoubleSide;
    for (const thigh of parts.thighs) { const q = thigh.geometry.attributes.position, v = new THREE.Vector3(); let out = 0, n = 0; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); if (v.y > -.04 || v.y < -.5) continue; n++; thigh.localToWorld(v); if (!inside(lap, v)) out++; } assert.ok(n > 20 && out / n < .02, `${full} ${body}: ${out} of ${n} outside`); }
    lap.material.side = m;
    for (let i = 0; i < 12; i++) animateWalk(ch, 1, 1);
    ch.updateMatrixWorld(true); assert.equal(lap.visible, false); assert.ok(skirts.every((o) => o.visible));
  }
});
test('trousers have nothing to swap, and changing clothes keeps up', () => {
  const ch = makeCharacter({ gender: 'female' }), wear = (o) => applyCharacterAppearance(ch, normaliseAppearance({ gender: 'female', full: 'none', top: 'tee', ...o }));
  wear({ bottom: 'jeans' }); assert.equal(ch.userData.lap, null); poseSit(ch);
  wear({ full: 'abaya' }); ch.updateMatrixWorld(true); assert.equal(ch.userData.lap.visible, true);
  wear({ bottom: 'jeans' }); ch.updateMatrixWorld(true); assert.equal(ch.userData.lap, null);
});
