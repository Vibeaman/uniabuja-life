import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUSE_PLANS, SOLO_LAYOUTS } from '../src/house-plans.js';
import { HOUSES, TOWNS, listings, moveQuote, settleHouse, startHouse, takeHouse, takeHostel, houseType, nepaFor } from '../src/houses.js';
import { buildNav, entryPoint, footprint, landing, planFor, wallPieces, WALL } from '../src/interior-plans.js';
import { FURNITURE, ROOM_CATEGORIES, ensureRoom } from '../src/rooms.js';
import { newState, ACTIONS } from '../src/game.js';
import { upkeepDay } from '../src/upkeep.js';
import { netWorth } from '../src/economy.js';

const T = WALL / 2 - 0.04, overlap = (a, b) => a.x1 < b.x2 - 1e-6 && b.x1 < a.x2 - 1e-6 && a.z1 < b.z2 - 1e-6 && b.z1 < a.z2 - 1e-6;
const wallRect = (p) => ({ x1: Math.min(p.x1, p.x2) - T, x2: Math.max(p.x1, p.x2) + T, z1: Math.min(p.z1, p.z2) - T, z2: Math.max(p.z1, p.z2) + T });
const rooms = [null, ...Object.keys(SOLO_LAYOUTS).flatMap((layout) => [0, 1, 2].map((pick) => ({ layout, wall: 'cream', equipped: Object.fromEntries(ROOM_CATEGORIES.map(([kind]) => { const o = FURNITURE.filter((f) => f.kind === kind); return [kind, o[Math.min(pick, o.length - 1)].id]; })) })))];
for (const house of Object.keys(HOUSE_PLANS)) for (const area of TOWNS) test(`${house} in ${area}: nothing goes through a wall and every room can be used`, () => {
  for (const [k, room] of rooms.entries()) {
    if (k && area !== 'giri') continue;
    const plan = planFor('lodge', { area, house, room });
    plan.floors.forEach((floor, fi) => {
      const walls = wallPieces(floor, fi ? null : plan.entrance).filter((p) => !p.door).map(wallRect), solid = floor.items.filter((i) => footprint(i).blocks);
      for (const i of solid) for (const w of walls) assert.ok(!overlap(footprint(i), w), `${floor.name} ${i} hits wall ${JSON.stringify(w)}`);
      solid.forEach((a, n) => solid.slice(n + 1).forEach((b) => assert.ok(!overlap(footprint(a), footprint(b)), `${floor.name} ${a} on ${b}`)));
      const nav = buildNav(plan, fi), start = fi ? landing(plan) : entryPoint(plan); assert.ok(nav.walkable(start));
      if (plan.floors.length > 1) assert.ok(nav.path(start, landing(plan)), 'stairs');
      for (const s of floor.stations) { const at = { x: s.at[0], z: s.at[1] }; assert.ok(nav.walkable(at), `${s.label} blocked`); assert.ok(nav.path(start, at), `${s.label} unreachable`); assert.ok(ACTIONS['area-' + area].some((a) => new RegExp(s.pattern, 'i').test(a.label)), s.label); }
      // The street itself is checked in towns.test.js.
      if (!k) for (const r of floor.rooms.slice(0, HOUSE_PLANS[house].floors[fi].rooms.length)) { const [a, b, c, d] = r.rect, spots = []; for (let x = a + .6; x < c - .4; x += .5) for (let z = b + .6; z < d - .4; z += .5) if (nav.walkable({ x, z })) spots.push({ x, z }); assert.ok(spots.length, r.name); assert.ok(spots.filter((p) => nav.path(start, p)).length / spots.length > .8, `${r.name} cut off`); }
      if (!k) for (const [x, z] of floor.people) assert.ok(nav.conversationPath(start, { x, z }), `person ${x},${z}`);
      const ids = floor.stations.map((s) => s.id); assert.equal(new Set(ids).size, ids.length);
    });
    assert.ok(plan.floors.some((f) => f.rooms.some((r) => r.own)));
  }
});
const student = (o = {}) => ({ ...newState('Ada', { gender: 'female', residence: 'giri' }), gender: 'female', money: 1e6, ...o });
test('new off-campus students start with one shared-toilet room and only the basics', () => {
  const s = student(); startHouse(s); assert.equal(houseType(s), 'faceme');
  const r = ensureRoom(s); assert.equal(r.equipped.bed, 'mattress'); assert.equal(r.equipped.seat, 'plasticchair'); assert.equal(r.equipped.desk, null);
  const plan = planFor('lodge', { area: 'giri', house: 'faceme', room: r }); assert.equal(plan.floors[0].items.filter((i) => i[0] === 'wc').length, 1); assert.ok(!plan.floors[0].items.some((i) => i[0] === 'bunk'));
});
test('people already off campus get a self-contain at their old rent, once', () => {
  const s = student(); assert.equal(settleHouse(s), true); assert.deepEqual([s.house.type, s.house.rent, s.house.nepa], ['selfcon', 45000, 3500]);
  assert.equal(settleHouse(s), false); const h = student({ residence: 'hostel-og', house: { type: 'mini' } }); settleHouse(h); assert.equal(h.house, undefined);
});
test('moving: the bill adds up, the deposit comes back and furniture follows you', () => {
  const s = student(); startHouse(s); s.rooms.giri.owned = ['bookshelf']; s.rooms.giri.equipped.shelf = 'bookshelf';
  const q = moveQuote(s, 'iddo', 'mini'); assert.equal(q.total, 230000 + 23000 + 46000);
  assert.equal(takeHouse(s, 'iddo', 'mini').ok, true); assert.equal(s.money, 1e6 - 299000); assert.equal(s.residence, 'iddo'); assert.equal(s.rooms.giri, undefined); assert.equal(ensureRoom(s).equipped.shelf, 'bookshelf');
  assert.equal(s.rent.paid, true); assert.equal(s.house.nepa, nepaFor('iddo', 'mini'));
  assert.equal(takeHouse(s, 'iddo', 'mini').ok, false); assert.equal(moveQuote(s, 'giri', 'selfcon').back, 46000); assert.equal(moveQuote(s, 'giri', 'duplex'), null);
  const poor = student({ money: 100 }); startHouse(poor); assert.equal(takeHouse(poor, 'giri', 'selfcon').ok, false); assert.equal(poor.money, 100); assert.equal(poor.residence, 'giri');
});
test('buying a duplex ends rent, counts towards your worth and can be sold on', () => {
  const s = student({ money: 40e6 }); startHouse(s); const before = netWorth(s);
  assert.ok(takeHouse(s, 'gwagwalada', 'duplex', true).ok); assert.equal(s.money, 40e6 - 26.25e6); assert.ok(before - netWorth(s) < 4e6);
  s.day = 57; upkeepDay(s, () => {}, 'hustler'); assert.equal(s.rent.paid, true); assert.equal(s.rent.amount, 0);
  const cash = s.money; assert.ok(takeHostel(s, 'hostel-og').ok); assert.equal(s.money, cash + 22.5e6 - 13000); assert.equal(s.residence, 'hostel-og'); assert.equal(s.house, undefined); assert.equal(s.rent, undefined);
  assert.equal(takeHostel(s, 'hostel-ob').ok, false);
});
test('parents cover a modest place and leave you the rest of a big one', () => {
  const s = student(); startHouse(s); upkeepDay(s, () => {}, 'regular'); assert.equal(s.rent.by, 'parents');
  s.house = { type: 'mini', rent: 240000, nepa: 7000, caution: 0 }; s.rent = null; const said = []; upkeepDay(s, (m) => said.push(m), 'regular'); assert.equal(s.rent.amount, 110000); assert.equal(s.rent.paid, false); assert.match(said[0], /130,000/);
});
test('every town has something to rent and only listed houses have a plan', () => {
  for (const t of TOWNS) assert.ok(listings(t).length >= 3); assert.deepEqual(HOUSES.map((h) => h.id).sort(), Object.keys(HOUSE_PLANS).sort());
});
test('wall art hangs on a wall of the room, never outside it', () => {
  for (const [name, L] of Object.entries(SOLO_LAYOUTS)) { const [x, z, r] = L.decor, a = r * Math.PI / 180, at = [x - 2.45 * Math.sin(a), z - 2.45 * Math.cos(a)];
    assert.ok(Math.min(at[0], at[1], 6 - at[0], 6 - at[1]) > 0.02 && Math.min(at[0], at[1], 6 - at[0], 6 - at[1]) < 0.25, `${name} ${at}`); }
});
