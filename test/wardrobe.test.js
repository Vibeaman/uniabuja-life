import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { OUTFITS, HAIRSTYLES, SKIN_TONES, ensureWardrobe, changeAppearance } from '../src/wardrobe.js';
import { makeCharacter, applyCharacterAppearance, animateWalk } from '../src/character.js';
import { BODY_TYPES, HEIGHTS, FACE_FEATURES } from '../src/wardrobe.js';
import { normaliseAppearance, CLOTHES, COLOURS, SLOTS } from '../src/wardrobe.js';
const DEFAULT_LOOK = normaliseAppearance({});

test('old saves get free starters without losing progress', () => {
  const s = newState('Mayor'); s.money = 1234; s.day = 12;
  ensureWardrobe(s); ensureWardrobe(s);
  assert.deepEqual(s.ownedOutfits, ['campus', 'casual']);
  assert.deepEqual(s.appearance, DEFAULT_LOOK);
  assert.equal(s.money, 1234); assert.equal(s.day, 12);
});
test('buy once, equip immediately, switch later without paying again', () => {
  const s = newState('Mayor');
  assert.equal(changeAppearance(s, 'outfit', 'ankara').cost, 2500);
  assert.equal(s.money, 2500); assert.equal(s.appearance.outfit, 'ankara');
  changeAppearance(s, 'outfit', 'casual');
  assert.equal(changeAppearance(s, 'outfit', 'ankara').cost, 0);
  assert.equal(s.money, 2500);
  assert.equal(changeAppearance(s, 'outfit', 'ankara').changed, false);
  assert.equal(s.ownedOutfits.filter((id) => id === 'ankara').length, 1);
});
test('insufficient funds and invalid selections do not charge or equip', () => {
  const s = newState('Mayor'); s.money = 200;
  ensureWardrobe(s);
  const before = JSON.stringify(s);
  assert.equal(changeAppearance(s, 'outfit', 'asooke').ok, false);
  assert.equal(changeAppearance(s, 'outfit', 'nope').ok, false);
  assert.equal(changeAppearance(s, 'hair', 'nope').ok, false);
  assert.equal(changeAppearance(s, '__proto__', 'nope').ok, false);
  assert.equal(JSON.stringify(s), before);
});
test('all outfits can be purchased; exact balance is allowed', () => {
  for (const o of OUTFITS) {
    const s = newState('Mayor'); s.money = o.price;
    assert.equal(changeAppearance(s, 'outfit', o.id).ok, true);
    assert.equal(s.appearance.outfit, o.id); assert.equal(s.money, 0);
  }
});
test('hair and skin are free and saved with ownership after JSON reload', () => {
  const s = newState('Mayor');
  changeAppearance(s, 'outfit', 'adire');
  for (const h of HAIRSTYLES) assert.equal(changeAppearance(s, 'hair', h.id).cost, 0);
  for (const t of SKIN_TONES) assert.equal(changeAppearance(s, 'skin', t.id).cost, 0);
  const reloaded = JSON.parse(JSON.stringify(s)); ensureWardrobe(reloaded);
  assert.deepEqual(reloaded.appearance, s.appearance);
  assert.deepEqual(reloaded.ownedOutfits, s.ownedOutfits); assert.equal(reloaded.money, 2800);
});
test('invalid appearance fields are repaired and unowned outfits not equipped', () => {
  const s = newState('Mayor'); s.appearance = { outfit: 'asooke', hair: 'unknown', skin: 'unknown' };
  s.ownedOutfits = ['invalid', 'casual', 'casual']; ensureWardrobe(s);
  assert.deepEqual(s.appearance, DEFAULT_LOOK);
  assert.deepEqual(s.ownedOutfits, ['campus', 'casual']);
  s.appearance = null; ensureWardrobe(s); assert.equal(s.appearance.outfit, 'campus');
});
test('rendered character updates hair, skin and clothes without replacing movement limbs', () => {
  const ch = makeCharacter(); const limbs = ch.userData.limbs;
  for (const h of HAIRSTYLES) {
    applyCharacterAppearance(ch, { outfit: 'casual', hair: h.id, skin: 'deep' });
    assert.equal(ch.userData.appearanceParts.hairId, h.id);
    if (h.id !== 'bald') assert.ok(ch.userData.appearanceParts.hairGroup.children.length > 0);
    animateWalk(ch, 1, 1); assert.equal(ch.userData.limbs, limbs);
  }
  assert.equal(ch.userData.appearanceParts.skinM.color.getHexString(), '5a3418');
  assert.equal(ch.userData.appearanceParts.shirtM.color.getHexString(), '2563eb');
});
test('every body type and height is free, saved, and changes the character shape', () => {
  const s = newState('Mayor'); s.money = 0;
  for (const b of BODY_TYPES) { const r = changeAppearance(s, 'body', b.id); assert.ok(r.ok); assert.equal(r.cost, 0); assert.equal(s.appearance.body, b.id); }
  for (const h of HEIGHTS) { assert.ok(changeAppearance(s, 'height', h.id).ok); assert.equal(s.appearance.height, h.id); }
  assert.equal(changeAppearance(s, 'body', 'giant').ok, false);
  const reloaded = JSON.parse(JSON.stringify(s)); ensureWardrobe(reloaded); assert.equal(reloaded.appearance.height, HEIGHTS.at(-1).id);
  const ch = makeCharacter(), width = () => ch.userData.body.fit.waist, tall = () => ch.userData.body.rig.scale.y;
  applyCharacterAppearance(ch, { body: 'slim', height: 'short' }); const slim = width(), short = tall();
  applyCharacterAppearance(ch, { body: 'plus', height: 'tall' });
  assert.ok(width() > slim); assert.ok(tall() > short);
});
test('every face feature and hairstyle is free, saved, and drawn on the character', () => {
  const s = newState('Mayor'); s.money = 0; const ch = makeCharacter();
  for (const f of FACE_FEATURES) for (const o of f.options) {
    const r = changeAppearance(s, f.key, o.id); assert.ok(r.ok, `${f.key}:${o.id}`); assert.equal(r.cost, 0); assert.equal(s.appearance[f.key], o.id);
    applyCharacterAppearance(ch, s.appearance);
  }
  for (const h of HAIRSTYLES) { applyCharacterAppearance(ch, { ...s.appearance, hair: h.id, hat: 'none' }); assert.equal(ch.userData.appearanceParts.hairId, h.id); }
  assert.ok(HAIRSTYLES.length >= 12);
  assert.equal(changeAppearance(s, 'glasses', 'monocle').ok, false);
  const reloaded = JSON.parse(JSON.stringify(s)); ensureWardrobe(reloaded); assert.equal(reloaded.appearance.hat, s.appearance.hat);
});
test('mix-and-match clothes: buy each piece once, colours are free, old saves keep their look', () => {
  const s = newState('Mayor'); s.money = 1e6; ensureWardrobe(s);
  for (const slot of SLOTS) for (const item of CLOTHES[slot]) {
    const before = s.money, owned = s.ownedItems.includes(`${slot}:${item.id}`), r = changeAppearance(s, slot, item.id);
    assert.ok(r.ok, `${slot}:${item.id}`); assert.equal(s.appearance[slot], item.id);
    assert.equal(before - s.money, owned ? 0 : item.price);
  }
  const money = s.money; changeAppearance(s, 'top', 'tee'); changeAppearance(s, 'top', 'hoodie'); assert.equal(s.money, money);
  for (const k of ['topColor', 'bottomColor', 'fullColor', 'shoeColor', 'bagColor']) { assert.equal(changeAppearance(s, k, 'pink').cost, 0); assert.equal(s.appearance[k], 'pink'); }
  assert.equal(changeAppearance(s, 'topColor', 'rainbow').ok, false);
  const broke = newState('B'); broke.money = 10; assert.equal(changeAppearance(broke, 'full', 'agbada').ok, false); assert.equal(broke.appearance.full, 'none');
  // An old save that bought Ankara Friday still looks the same and owns its pieces.
  const old = newState('Old'); old.ownedOutfits = ['campus', 'casual', 'ankara']; old.appearance = { outfit: 'ankara', hair: 'afro', skin: 'deep' };
  ensureWardrobe(old); assert.equal(old.appearance.pattern, 'ankara'); assert.equal(old.appearance.top, 'shirt'); assert.ok(old.ownedItems.includes('pattern:ankara'));
  assert.equal(changeAppearance(old, 'pattern', 'ankara').cost, 0);
  const ch = makeCharacter();
  for (const full of CLOTHES.full) for (const shoes of CLOTHES.shoes) applyCharacterAppearance(ch, { ...s.appearance, full: full.id, shoes: shoes.id, tattoo: 'sleeve', marks: 'pele' });
  for (const top of CLOTHES.top) for (const bottom of CLOTHES.bottom) for (const bag of CLOTHES.bag) applyCharacterAppearance(ch, { ...s.appearance, full: 'none', top: top.id, bottom: bottom.id, bag: bag.id });
  assert.ok(COLOURS.length >= 16);
});

test('one tap takes the bag off and the next brings the same bag back', async () => {
  const { toggleBag, ensureWardrobe, changeAppearance } = await import('../src/wardrobe.js'); const { newState } = await import('../src/game.js');
  const s = newState('A', { gender: 'male', residence: 'giri' }); s.money = 50000; ensureWardrobe(s); assert.equal(changeAppearance(s, 'bag', 'sling').ok, true); const m = s.money;
  assert.equal(toggleBag(s).on, false); assert.equal(s.appearance.bag, 'none'); assert.equal(toggleBag(s).on, true); assert.equal(s.appearance.bag, 'sling'); assert.equal(s.money, m);
});
