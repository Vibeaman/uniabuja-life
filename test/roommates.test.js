import test from 'node:test';
import assert from 'node:assert/strict';
import { BEDS, applyHome, createHome, guestOf, homeApp, household, myHome, sharedRoom } from '../src/roommates.js';
import { EXTRA_BED, GUEST_BEDS, SOLO_LAYOUTS } from '../src/house-plans.js';
import { buildNav, entryPoint, footprint, landing, planFor, wallPieces, WALL } from '../src/interior-plans.js';
import { indoorPresence } from '../src/campus-live.js';
import { cleanLook } from '../server/campus/server.mjs';
import { FURNITURE, ROOM_CATEGORIES, ensureRoom } from '../src/rooms.js';
import { newState } from '../src/game.js';
import { upkeepDay } from '../src/upkeep.js';
import { startHouse } from '../src/houses.js';

const T = WALL / 2 - 0.04, overlap = (a, b) => a.x1 < b.x2 - 1e-6 && b.x1 < a.x2 - 1e-6 && a.z1 < b.z2 - 1e-6 && b.z1 < a.z2 - 1e-6;
const id = '0a1b2c3d-1111-2222-3333-444455556666';
test('every person in a shared house has their own bed that fits and can be reached', () => {
  for (const house of Object.keys(BEDS)) { assert.equal(GUEST_BEDS[house].length, BEDS[house]);
    for (const layout of Object.keys(SOLO_LAYOUTS)) for (const pick of [0, 1, 2]) {
      const room = { layout, wall: 'cream', equipped: Object.fromEntries(ROOM_CATEGORIES.map(([k]) => { const o = FURNITURE.filter((f) => f.kind === k); return [k, o[Math.min(pick, o.length - 1)].id]; })) }, seen = new Set();
      for (let slot = 0; slot <= BEDS[house]; slot++) {
        const others = Array.from({ length: BEDS[house] + 1 }, (_, i) => i).filter((i) => i !== slot), plan = planFor('lodge', { area: 'giri', house, room, household: { slot, host: 'ada', others } });
        const at = plan.floors.flatMap((f, fi) => f.stations.filter((s) => s.id === 'bed').map((s) => [fi, s])); assert.equal(at.length, 1, `${house} ${slot}`);
        plan.floors.forEach((f, fi) => { const solid = f.items.filter((i) => footprint(i).blocks), walls = wallPieces(f, null).filter((p) => !p.door).map((p) => ({ x1: Math.min(p.x1, p.x2) - T, x2: Math.max(p.x1, p.x2) + T, z1: Math.min(p.z1, p.z2) - T, z2: Math.max(p.z1, p.z2) + T }));
          for (const b of solid.filter((i) => /bed|mattress|bunk/.test(i[0]))) { for (const o of solid) if (o !== b) assert.ok(!overlap(footprint(b), footprint(o)), `${house} ${layout} ${b} on ${o}`); for (const w of walls) assert.ok(!overlap(footprint(b), w), `${b} in a wall`); } });
        const [fi, s] = at[0], F = plan.floors[fi], mine = F.items.filter((i) => i[4] === 'bed'); assert.equal(mine.length, 1); seen.add([fi, mine[0][1], mine[0][2]].join());
        const nav = buildNav(plan, fi), p = { x: s.at[0], z: s.at[1] }; assert.ok(nav.walkable(p), `${house} ${layout} ${slot}`); assert.ok(nav.path(fi ? landing(plan) : entryPoint(plan), p)); assert.ok(Math.hypot(mine[0][1] - p.x, mine[0][2] - p.z) < 2.4);
        for (const st of F.stations) assert.ok(nav.walkable({ x: st.at[0], z: st.at[1] }), `${house} ${layout} ${st.label}`);
      }
      assert.equal(seen.size, BEDS[house] + 1, 'nobody shares a bed');
    } }
  assert.deepEqual(Object.keys(EXTRA_BED), Object.keys(SOLO_LAYOUTS));
});
const student = (o = {}) => { const s = { ...newState('Ada', { residence: 'iddo' }), gender: 'female', ...o }; startHouse(s); return s; };
const view = (o = {}) => ({ home: { id, host: 'tunde', mine: false, area: 'giri', type: 'selfcon', slot: 1, beds: 1, room: { layout: 'open', wall: 'blue', equipped: { bed: 'bedframe', rug: 'adirerug', desk: 'made-up' } } }, mates: [{ name: 'tunde', slot: 0, card: {} }], asks: [], sent: [], ...o });
test('moving in is free, your own place waits, and moving out brings it back', () => {
  const s = student({ rent: { session: 1, amount: 40000, paid: false, due: 1 }, day: 20 }), before = structuredClone({ r: s.residence, h: s.house, rent: s.rent }), money = s.money;
  assert.deepEqual(applyHome(s, view()), { moved: 'in', host: 'tunde' }); assert.equal(s.residence, 'giri'); assert.equal(guestOf(s), 'tunde'); assert.equal(myHome(s), null);
  upkeepDay(s, () => assert.fail('a guest gets no bills'), 'hustler'); assert.equal(s.money, money); assert.equal(applyHome(s, view()), null);
  const saved = JSON.parse(JSON.stringify(s)), room = sharedRoom(saved); assert.equal(room.equipped.bed, 'bedframe'); assert.ok(FURNITURE.some((f) => f.id === room.equipped.desk), 'an unknown desk is never drawn'); assert.equal(room.wall, 'blue');
  assert.equal(applyHome(s, view({ home: { ...view().home, area: 'gwagwalada', type: 'duplex' } })).moved, 'with'); assert.equal(s.residence, 'gwagwalada'); assert.equal(s.ownHome.residence, 'iddo');
  assert.deepEqual(applyHome(s, { home: null, mates: [] }), { moved: 'out', host: 'tunde' }); assert.deepEqual({ r: s.residence, h: s.house, rent: s.rent }, before); assert.equal(s.ownHome, undefined); assert.ok(ensureRoom(s));
  const h = { ...newState('Bola', { residence: 'hostel-ob' }), gender: 'male' }; assert.deepEqual(myHome(h), {}); applyHome(h, view()); applyHome(h, { home: null, mates: [] }); assert.equal(h.residence, 'hostel-ob'); assert.equal(h.house, undefined);
});
test('housemates see each other at home, outsiders see nobody, and bathrooms stay private', () => {
  const plan = planFor('lodge', { area: 'giri', house: 'selfcon' }), rooms = plan.floors[0].rooms, mid = (n) => { const [a, b, c, d] = rooms.find((r) => r.name === n).rect; return { x: (a + c) / 2, z: (b + d) / 2 }; }, key = id.replace(/-/g, '');
  const bedroom = rooms.find((r) => r.own).name;
  assert.equal(indoorPresence('away:giri', 0, rooms, mid(bedroom), 0).hidden, true);
  const at = indoorPresence('away:giri', 0, rooms, mid(bedroom), 0, false, key); assert.equal(at.place, `h:${key}:f0`); assert.match(at.place, /^[a-z0-9:-]{1,40}$/);
  assert.equal(indoorPresence('away:giri', 0, rooms, mid('Your bathroom'), 0, false, key).hidden, true); assert.equal(indoorPresence('away:giri', 0, rooms, mid('Giri street'), 0, false, key).place, 'away:giri:f0'); assert.ok(cleanLook({}));
});
test('the floor plan only follows the server while both agree on the house', () => {
  const s = student(); applyHome(s, view()); assert.deepEqual(household(s, view()).others, [0]); assert.equal(household(s, null).id, null); assert.equal(household(student(), { ...view(), home: { ...view().home, mine: true, area: 'iddo', type: 'faceme', slot: 0, host: 'ada' }, mates: [] }), null);
});
test('the app escapes names, offers the right buttons, and a missing script switches it off', async () => {
  const s = student(), v = view({ home: { ...view().home, mine: true, host: 'ada', area: 'iddo', type: 'faceme', slot: 0 }, mates: [], asks: [{ name: 'bola', kind: 'asked', area: 'iddo', type: 'faceme' }] }), o = { view: v, off: false, canUse: true, names: {}, people: ['ife', 'bola'] };
  const h = homeApp(s, (t) => t, o); assert.match(h, /accept:bola/); assert.match(h, /invite:ife/); assert.doesNotMatch(h, /invite:bola/); applyHome(s, view()); assert.match(homeApp(s, (t) => t, { ...o, view: view() }), /leave:tunde/); assert.equal(homeApp(s, String, { ...o, off: true }), '');
  let n = 0; const home = createHome({ call: async () => { n++; throw Object.assign(Error(), { missing: true }); }, self: () => ({ id: 'a', home: {} }) }); await home.sync(true); await home.sync(true); assert.equal(home.off, true); assert.equal(n, 1);
});
