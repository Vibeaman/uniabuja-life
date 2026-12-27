import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { newState, ACTIONS, actionStatus, RESIDENTS_ONLY } from '../src/game.js';
import { CLOTHES, SLOTS, STYLES, HOSTEL_GENDER, ensureWardrobe, changeAppearance, priceOf, wearLook, normaliseAppearance, lookFor, isVisitor, itemOf } from '../src/wardrobe.js';
import { TOPS, BOTTOMS, FULLS, SHOES, BAGS } from '../src/fashion.js';
import { makeCharacter, applyCharacterAppearance } from '../src/character.js';
import { PHYSIQUES } from '../src/figure.js';
import { planFor, buildNav } from '../src/interior-plans.js';
import { forSale, shop, trialLook, tryOn } from '../src/fashion-shop.js';

const student = (gender, money = 0) => { const s = newState('T', { gender }); s.gender = gender; s.money = money; ensureWardrobe(s); return s; };

test('the shop has a wide range: every style has plenty for both genders, with unique ids and sane prices', () => {
  assert.ok(SLOTS.reduce((n, k) => n + CLOTHES[k].length, 0) >= 120);
  for (const k of SLOTS) { const ids = CLOTHES[k].map((i) => i.id); assert.equal(new Set(ids).size, ids.length); for (const i of CLOTHES[k]) { assert.ok(i.name && Number.isInteger(i.price) && i.price >= 0 && i.price <= 30000, i.id); assert.ok(STYLES.some((x) => x.id === i.style), i.id); } }
  for (const gender of ['male', 'female']) for (const { id } of STYLES) {
    const s = student(gender), n = ['full', 'top', 'bottom', 'shoes', 'bag'].reduce((t, k) => t + forSale(s, k, { style: id }).length, 0);
    assert.ok(n >= 4, `${gender} ${id} ${n}`);
  }
});
test('new students start with a small free wardrobe that is more than tops and trousers', () => {
  for (const gender of ['male', 'female']) {
    const s = student(gender), g = gender === 'female' ? 'f' : 'm', mine = (k) => CLOTHES[k].filter((i) => s.ownedItems.includes(`${k}:${i.id}`) && (!i.g || i.g === g) && i.id !== 'none');
    assert.ok(mine('full').length >= 1); assert.ok(mine('top').length >= 3); assert.ok(mine('bottom').length >= 3); assert.ok(mine('shoes').length >= 2);
    assert.ok(!s.ownedItems.includes('full:ballgown') && !s.ownedItems.includes('top:leather'));
    for (let i = 0; i < 60; i++) { const look = lookFor(gender); s.appearance = { ...look }; ensureWardrobe(s); for (const k of SLOTS) assert.equal(s.appearance[k], look[k]); assert.ok(!itemOf('full', look.full).g || itemOf('full', look.full).g === g); }
  }
});
test('trying on is free and changes nothing; buying charges once; tops replace a full outfit', () => {
  const s = student('female', 6000), before = JSON.stringify(s);
  assert.ok(tryOn(s, 'full', 'boubou')); assert.equal(trialLook(s).full, 'boubou'); assert.equal(JSON.stringify(s), before);
  assert.equal(changeAppearance(s, 'full', 'boubou').ok, false); assert.equal(s.money, 6000);
  assert.equal(changeAppearance(s, 'full', 'jumpsuit').cost, 6000); assert.equal(s.money, 0); shop.trial = null;
  changeAppearance(s, 'top', 'tee'); assert.equal(s.appearance.full, 'none'); assert.equal(s.appearance.top, 'tee');
  assert.equal(changeAppearance(s, 'full', 'jumpsuit').cost, 0);
  assert.equal(wearLook(s.appearance, 'top', 'leather').topColor, 'black');
});
test('okrika day takes 25% off and ends with the day', () => {
  const s = student('male', 50000), suit = itemOf('full', 'tuxedo'); s.okrika = s.day;
  assert.equal(priceOf(s, suit), 18000); assert.equal(changeAppearance(s, 'full', 'tuxedo').cost, 18000); s.day++; assert.equal(priceOf(s, suit), 24000);
});
test('every new garment has a drawing, and every garment fits every build without broken shapes', () => {
  const drawn = { top: TOPS, bottom: BOTTOMS, full: FULLS, shoes: SHOES, bag: BAGS }, old = { top: 9, bottom: 7, full: 9, shoes: 6, bag: 6 };
  for (const [slot, D] of Object.entries(drawn)) for (const i of CLOTHES[slot].slice(old[slot])) assert.ok(D[i.id], `${slot}:${i.id}`);
  const ch = makeCharacter(), v = new THREE.Vector3();
  const sound = (name) => ch.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 7) { v.fromBufferAttribute(p, i); assert.ok(Number.isFinite(v.x + v.y + v.z), name); } assert.ok(Number.isFinite(o.scale.x + o.position.y), name); });
  for (const gender of ['male', 'female']) for (const body of Object.keys(PHYSIQUES[gender])) for (const slot of Object.keys(drawn)) for (const i of CLOTHES[slot]) {
    applyCharacterAppearance(ch, normaliseAppearance({ gender, body, full: 'none', [slot]: i.id })); if (body === 'plus' || body === 'slim') sound(`${gender} ${body} ${i.id}`);
  }
});
test('visitors of the other gender stay in the hostel lobby; residents go everywhere', () => {
  for (const [id, owner] of Object.entries(HOSTEL_GENDER)) { assert.equal(isVisitor(id, owner), false); assert.equal(isVisitor(id, owner === 'male' ? 'female' : 'male'), true); }
  assert.equal(isVisitor('library', 'male'), false); assert.equal(isVisitor('hostel-og', undefined), false);
  const plan = planFor('hostel', { visitor: true }), nav = buildNav(plan, 0), start = { x: 0, z: 5.2 };
  assert.equal(plan.floors.length, 1);
  assert.ok(nav.path(start, { x: 1, z: 2 })?.length);
  for (const [x, z] of [[-6, 4.5], [6, 1.8], [0, -1], [-6, -1], [6, -1], [-1, -3.4]]) assert.equal(nav.path(start, { x, z }), null, `${x},${z}`);
  const home = buildNav(planFor('hostel'), 0); for (const [x, z] of [[-6, 4.5], [6, 1.8], [0, -1], [6, -1]]) assert.ok(home.path(start, { x, z }), `${x},${z}`);
  for (const s of plan.floors[0].stations) assert.ok(nav.path(start, { x: s.at[0], z: s.at[1] }), s.id);
});
test('hostel actions: visitors get the porter and the shop, residents never see the visitor ones', () => {
  const s = student('male', 5000); s.residence = 'hostel-ob'; s.minutes = 12 * 60;
  const open = (here) => { s.here = here; return ACTIONS.hostel.filter((a) => actionStatus(s, a).reason !== RESIDENTS_ONLY).map((a) => a.label); };
  const lobby = open('hostel-og'); assert.equal(lobby.length, 3); assert.ok(lobby.some((l) => /noodles/.test(l)));
  assert.ok(!open('hostel-ob').some((l) => /porter/.test(l))); assert.ok(open('hostel-nb').some((l) => /Gist with/.test(l)));
  s.here = 'hostel-og'; const friend = ACTIONS.hostel.find((a) => /call your friend/.test(a.label)); assert.ok(actionStatus(s, friend).ok); friend.run(s); assert.equal(actionStatus(s, friend).ok, false);
});
