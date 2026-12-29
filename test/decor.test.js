import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, ACTIONS } from '../src/game.js';
import { ensureRoom } from '../src/rooms.js';
import { THINGS, THING_GROUPS } from '../src/decor-catalog.js';
import { FURNITURE_KINDS } from '../src/interior-furniture.js';
import * as D from '../src/decor.js';
import { corner, footprint, planFor } from '../src/interior-plans.js';
import { takeHouse } from '../src/houses.js';
import { settleHome } from '../src/decor-ui.js';
import { atHomeHas, homePower, coolRoom } from '../src/upkeep.js';
import { household, myHome, sharedRoom, applyHome } from '../src/roommates.js';

const student = (type, area = 'giri', o = {}) => ({ ...newState('Ada', { residence: type ? area : 'hostel-og' }), gender: 'female', money: 5e7, ...(type ? { house: { type, rent: 1, nepa: 1, caution: 0 } } : {}), ...o });
const TYPES = [['faceme'], ['selfcon'], ['mini'], ['flat'], ['duplex', 'gwagwalada'], [null]];
const items = (s, o = D.homeOpts(s)) => D.homePlan(o, ensureRoom(s)).floors.flatMap((f, floor) => f.items.map((i) => ({ floor, i })));
test('every thing has a model, a group and an honest price', () => { for (const t of THINGS) { assert.ok(FURNITURE_KINDS.includes('x:' + t.id), t.id); assert.ok(THING_GROUPS.includes(t.group)); assert.ok(t.price > 0); if (t.use) assert.ok(ACTIONS.hostel.some((a) => new RegExp(`on your ${t.use}|with your ${t.use}|from your ${t.use}`, 'i').test(a.label)), t.use); } });
for (const [type, area] of TYPES) test(`${type || 'hostel'}: bought things never go through walls, doors or each other, and you can still get around`, () => {
  const s = student(type, area), o = D.homeOpts(s), room = ensureRoom(s); assert.ok(D.openWay(D.homePlan(o, room)));
  for (const t of THINGS) { const cash = s.money, r = D.buyThing(s, t.id, o); if (t.off && !type) { assert.equal(r.ok, false); assert.equal(s.money, cash); continue; } assert.equal(s.money, cash - t.price); }
  const plan = D.homePlan(o, ensureRoom(s)); assert.ok(D.openWay(plan)); let n = 0;
  plan.floors.forEach((f, fi) => f.items.filter((i) => /^x\d/.test(i[6])).forEach((i) => { n++; assert.equal(D.clash(plan, fi, i[6], i[0], i[1], i[2], i[3]), null, `${i}`); }));
  assert.ok(n >= 20, String(n)); assert.equal(D.tidy(ensureRoom(s), o), 0);
});
test('moving: a wall, a doorway and a blocked path are refused and change nothing', () => {
  const s = student('selfcon'), o = D.homeOpts(s), room = ensureRoom(s), plan = D.homePlan(o, room), [x, z] = corner(plan); D.buyThing(s, 'sofa', o); const ref = 'x1', now = JSON.stringify(ensureRoom(s).place);
  const go = (dx, dz, r = 0) => D.moveTo(ensureRoom(s), o, ref, [0, x + dx, z + dz, r]);
  assert.equal(go(-0.2, 3), 'inside'); assert.equal(go(1.02, 3), 'wall'); assert.equal(go(3, 0.55), 'door'); assert.equal(go(1.15, 4.6), 'taken'); assert.equal(JSON.stringify(ensureRoom(s).place), now);
  assert.equal(go(3, 3, 90), null); assert.deepEqual(ensureRoom(s).place[ref], [0, 3, 3, 90]);
});
test('wall things snap onto the nearest wall and face the room, never a doorway', () => {
  const s = student('selfcon'), plan = D.homePlan(D.homeOpts(s), ensureRoom(s)), [x, z] = corner(plan), a = D.snap(plan, 0, 'x:painting', x + 0.7, z + 3, 0); assert.equal(a.r, 90); assert.ok(a.x - x < 0.2);
  assert.equal(D.clash(plan, 0, null, 'x:painting', a.x, a.z, a.r), null); const d = D.snap(plan, 0, 'x:painting', x + 3, z + 0.3, 0); assert.equal(d.r, 0); assert.equal(D.clash(plan, 0, null, 'x:painting', d.x, d.z, d.r), 'hang');
});
test('the bed takes its sleeping spot with it, and house furniture can be moved or stored', () => {
  const s = student('mini'), o = D.homeOpts(s), room = ensureRoom(s), plan = D.homePlan(o, room), [x, z] = corner(plan);
  assert.equal(D.moveTo(room, o, 'bed', [0, x + 4.9, z + 3.0, 0]), null); const p = D.homePlan(o, room), bed = p.floors[0].stations.filter((t) => t.id === 'bed'); assert.equal(bed.length, 1); assert.ok(Math.hypot(bed[0].at[0] - x - 4.9, bed[0].at[1] - z - 3) < 2);
  const sofa = items(s).find(({ i }) => i[0] === 'sofa').i[6]; assert.match(sofa, /^h0-/); assert.equal(D.sellThing(s, sofa).ok, false); assert.ok(D.putAway(s, sofa).ok); assert.ok(!items(s).some(({ i }) => i[6] === sofa)); assert.ok(D.stored(s).some((t) => t.ref === sofa));
  assert.ok(D.takeOut(s, sofa, o).ok); assert.ok(items(s).some(({ i }) => i[6] === sofa)); assert.equal(D.putAway(s, 'bed').ok, false);
});
test('selling pays half once, and starters are worth nothing', () => {
  const s = student('flat'), o = D.homeOpts(s); D.buyThing(s, 'tv', o); const m = s.money; assert.equal(D.sellThing(s, 'x1').earn, 42500); assert.equal(s.money, m + 42500); assert.equal(D.sellThing(s, 'x1').ok, false); assert.equal(D.sellThing(s, 'bed').ok, false); assert.equal(s.money, m + 42500);
  s.gear = { fridge: true }; assert.ok(D.takeOut(s, 'g-fridge', o).ok); assert.ok(items(s).some(({ i }) => i[0] === 'g:fridge')); assert.equal(D.sellThing(s, 'g-fridge').earn, 27500); assert.equal(s.gear.fridge, undefined); assert.ok(!items(s).some(({ i }) => i[0] === 'g:fridge')); assert.equal(D.takeOut(s, 'g-fridge', o).ok, false);
  const poor = student('flat', 'giri', { money: 10 }); assert.equal(D.buyThing(poor, 'tv', D.homeOpts(poor)).ok, false); assert.equal(poor.money, 10);
});
test('moving house brings everything, unpacked where it fits', () => {
  const s = student('flat'), o = D.homeOpts(s); for (const id of ['sofa', 'tv', 'painting', 'washer']) D.buyThing(s, id, o); assert.ok(takeHouse(s, 'giri', 'faceme').ok); const r = ensureRoom(s); assert.equal(Object.keys(r.things).length, 4); assert.equal(Object.keys(r.place).length, 0); assert.ok(!atHomeHas(s, 'tv'));
  assert.match(settleHome(s, null), /unpacked/); assert.ok(atHomeHas(s, 'tv')); assert.ok(D.openWay(D.homePlan(D.homeOpts(s), ensureRoom(s)))); assert.equal(settleHome(s, null), '');
});
test('appliances work only while they stand in the house', () => {
  const s = student('flat', 'giri', { fun: 20, minutes: 600 }), o = D.homeOpts(s), film = ACTIONS['area-giri'].find((a) => /on your TV/.test(a.label)); assert.equal(film.show(s), false); D.buyThing(s, 'tv', o); assert.equal(film.show(s), true);
  assert.equal(homePower(s, false), false); D.buyThing(s, 'inverter', o); assert.equal(homePower(s, false), true); assert.equal(film.cond(s), true); assert.equal(coolRoom(s, true), false); D.buyThing(s, 'standfan', o); assert.equal(coolRoom(s, true), true); D.putAway(s, 'x1'); assert.equal(film.show(s), false);
});
test('a roommate sees the house as it was decorated and never blocks a guest bed', () => {
  const s = student('selfcon'), v = { home: { id: '0a1b2c3d-1111-2222-3333-444455556666', host: 'ada', mine: true, area: 'giri', type: 'selfcon', slot: 0, beds: 1 }, mates: [{ name: 'tunde', slot: 1 }] };
  const alone = D.homeOpts(s), room = ensureRoom(s), [x, z] = corner(D.homePlan(alone, room)); D.buyThing(s, 'tv', alone); assert.equal(D.moveTo(ensureRoom(s), alone, 'x1', [0, x + 2.9, z + 5.6, 180]), null);
  const both = household(s, v); settleHome(s, both); const plan = D.homePlan(D.homeOpts(s, both), ensureRoom(s)); assert.ok(D.openWay(plan)); const guest = plan.floors[0].items.find((i) => i[0] === 'bed' && i[5] === 'own'), tv = plan.floors[0].items.find((i) => i[0] === 'x:tv'); if (tv) { const a = footprint(guest), b = footprint(tv); assert.ok(a.x2 <= b.x1 || b.x2 <= a.x1 || a.z2 <= b.z1 || b.z2 <= a.z1); }
  D.buyThing(s, 'console', D.homeOpts(s, both)); const sent = JSON.parse(JSON.stringify(myHome(s).room)); assert.match(sent.spots, /^[a-z0-9~.-]*$/);
  const g = student(null); applyHome(g, { ...v, home: { ...v.home, mine: false, slot: 1, room: sent }, mates: [{ name: 'ada', slot: 0 }] }); assert.deepEqual(sharedRoom(g).place, ensureRoom(s).place); assert.ok(atHomeHas(g, 'console')); assert.ok(planFor('lodge', { area: 'giri', house: 'selfcon', room: sharedRoom(g), household: household(g, { ...v, home: { ...v.home, mine: false, slot: 1 } }) }).floors[0].items.some((i) => i[0] === 'x:console'));
});
test('a damaged save is cleaned, not trusted', () => { const s = student('flat'); s.rooms = { giri: { things: { x1: 'sofa', x2: 'nope', __proto__x: 'tv' }, place: { x1: [0, NaN, 1, 0], x2: [0, 1, 1, 0], 'h0-1': [0, 1, 1, 45], bed: 0 } } }; const r = ensureRoom(s); assert.deepEqual(r.things, { x1: 'sofa' }); assert.deepEqual(r.place, {}); });
test('upstairs in the duplex is part of your home too', () => { const s = student('duplex', 'gwagwalada'), p = D.homePlan(D.homeOpts(s), ensureRoom(s)); assert.ok(p.floors[1].items.some((i) => /^h1-/.test(i[6]))); assert.ok(D.roomFor(p, 1, corner(p)[0] + 9, corner(p)[1] + 3)); });

test('walls and floors: bought once, used in any room, kept for that room only', async () => {
  const { FLOORS, WALL_COLOURS, canStyle, ensureRoom, floorById, floorIn, packed, styleKey, styleRooms, wallIn } = await import('../src/rooms.js'), { planFor } = await import('../src/interior-plans.js');
  const s = { residence: 'giri', money: 20000 }; ensureRoom(s);
  assert.equal(styleRooms(s, 'w', 'forest', ['own', '0:Your parlour']).cost, 2500); assert.equal(styleRooms(s, 'w', 'forest', ['0:Your kitchen']).cost, 0); assert.equal(s.money, 17500);
  assert.equal(styleRooms(s, 'f', 'marble', ['own']).ok, false); assert.equal(s.money, 17500); assert.equal(styleRooms(s, 'f', 'chess', ['own']).cost, 12000); assert.equal(styleRooms(s, 'f', 'toString', ['own']).ok, false); assert.equal(styleRooms(s, 'f', 'tile', []).ok, false);
  let r = ensureRoom(JSON.parse(JSON.stringify(s))); assert.equal(wallIn(r, 'own'), 'forest'); assert.equal(floorIn(r, 'own'), 'chess'); assert.equal(wallIn(r, '0:Your parlour'), 'forest'); assert.equal(floorIn(r, '0:Your parlour'), null); assert.deepEqual(r.paints, ['w:forest', 'f:chess']);
  styleRooms(s, 'f', 'built', ['own']); assert.equal(floorIn(ensureRoom(s), 'own'), null); assert.deepEqual(packed(ensureRoom(s)).styles, {}); assert.equal(packed(ensureRoom(s)).paints.length, 2, 'what you bought moves with you');
  r = ensureRoom({ residence: 'giri', rooms: { giri: { styles: { own: { f: 'nope' }, 'x:<b>': { w: 'navy' }, '0:Your hall': { w: 'navy', f: 'built' } }, paints: ['w:cream', 'f:marble', 7, 'z:marble', 'f:marble'] } } }); assert.deepEqual(r.styles, { '0:Your hall': { w: 'navy' } }); assert.deepEqual(r.paints, ['f:marble']);
  assert.ok(WALL_COLOURS.every((w) => /^[a-z]{1,12}$/.test(w.id)) && FLOORS.every((f) => f.look) && floorById('tile').kind);
  const names = (house) => planFor('lodge', { area: 'giri', house, room: r }).floors.flatMap((f, i) => f.rooms.filter(canStyle).map((q) => styleKey(q, i))); assert.deepEqual(names('faceme'), ['own'], 'the neighbours paint their own'); assert.equal(names('duplex').length, 13); assert.ok(names('duplex').every((k) => /^(own|[01]:[A-Za-z ]{1,24})$/.test(k)));
});
