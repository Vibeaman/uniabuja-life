import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Box3 } from 'three';
import { makeCharacter, applyCharacterAppearance, animateWalk, poseSit } from '../src/character.js';
import { HAIRSTYLES, FACE_FEATURES, BODY_TYPES, HEIGHTS, normaliseAppearance } from '../src/wardrobe.js';

test('each cut survives all headwear changes and only lengths show under caps', () => {
  const ch = makeCharacter();
  const { hairGroup, hatG } = ch.userData.appearanceParts;
  const hats = FACE_FEATURES.find(f => f.key === 'hat').options;
  for (const { id: hair } of HAIRSTYLES) {
    applyCharacterAppearance(ch, { hair });
    const original = hairGroup.children.map(o => o.uuid);
    for (const { id: hat } of hats) {
      applyCharacterAppearance(ch, { hair, hat, glasses: 'round', earrings: 'drops' });
      assert.equal(hatG.children.length > 0, hat !== 'none');
      assert.equal(hairGroup.visible, !['hijab','khimar','gele'].includes(hat));
      if (hat !== 'none') for (const part of hairGroup.children) {
        assert.equal(part.visible, part.name === 'length', hair + '/' + hat);
      }
    }
    applyCharacterAppearance(ch, { hair, hat: 'none' });
    assert.deepEqual(hairGroup.children.map(o => o.uuid),original);
    assert.ok(hairGroup.visible && hairGroup.children.every(o => o.visible));
  }
});

test('headwear follows outfit and bag colour without another face edit', () => {
  const ch = makeCharacter();
  const { hatG } = ch.userData.appearanceParts;
  for (const [hat, key] of [['cap','bagColor'], ['hijab','topColor'], ['khimar','fullColor']]) {
    const full = hat === 'khimar' ? 'abaya' : 'none';
    for (const [colour, hex] of [['red','dc2626'],['sky','7dd3fc']]) {
      applyCharacterAppearance(ch,{hat,full,[key]:colour});
      assert.equal(hatG.children[0].material.color.getHexString(),hex);
    }
  }
});

test('covered jewellery returns and old saves default to no wristwear or necklace', () => {
  const ch = makeCharacter(), { frontG, acc } = ch.userData.parts;
  const old = normaliseAppearance({hair:'braids'});
  assert.equal(old.wrist,'none'); assert.equal(old.necklace,'none');
  const look = { ...old, wrist:'sport', necklace:'coin', earrings:'drops' };
  applyCharacterAppearance(ch,look);
  const chain = () => frontG.children.some(o => o.geometry.type === 'TubeGeometry');
  assert.ok(chain() && acc.elbowL.children.length);
  for (const hat of ['hijab','khimar']) {
    applyCharacterAppearance(ch,{...look,hat});
    assert.ok(!chain() && acc.elbowL.children.length);
  }
  applyCharacterAppearance(ch,look);
  assert.ok(chain());
  applyCharacterAppearance(ch,old);
  assert.ok(!chain() && !acc.elbowL.children.length);
});

test('upper and lower limbs meet at each joint on every build and height', () => {
  const ch = makeCharacter();
  const {upperArms,forearms,thighs,shins} = ch.userData.parts;
  for (const gender of ['male','female']) for (const {id:body} of BODY_TYPES) for (const {id:height} of HEIGHTS) {
    applyCharacterAppearance(ch,{gender,body,height});
    for (const pose of [() => animateWalk(ch,.7,1), () => poseSit(ch)]) {
      pose(); ch.updateMatrixWorld(true);
      for (const [a,b] of [[upperArms,forearms],[thighs,shins]]) {
        for (const i of [0,1]) assert.ok(new Box3().setFromObject(a[i]).intersectsBox(new Box3().setFromObject(b[i])));
      }
    }
  }
});
