import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS } from '../src/game.js';
import { PLANS, W, D, WALL, footprint, wallPieces, buildNav, entryPoint, landing, interiorStations } from '../src/interior-plans.js';

const overlap = (a, b) => a.x1 < b.x2 - 1e-6 && b.x1 < a.x2 - 1e-6 && a.z1 < b.z2 - 1e-6 && b.z1 < a.z2 - 1e-6;
// Furniture may sit flush against a wall (a few centimetres of tolerance).
const T = WALL / 2 - 0.04;
const wallRect = (p) => ({ x1: Math.min(p.x1, p.x2) - T, x2: Math.max(p.x1, p.x2) + T, z1: Math.min(p.z1, p.z2) - T, z2: Math.max(p.z1, p.z2) + T });

for (const [type, plan] of Object.entries(PLANS)) {
  test(`${type}: furniture stays inside the building, clear of walls and other furniture`, () => {
    plan.floors.forEach((floor, fi) => {
      const walls = wallPieces(floor, fi === 0 ? plan.entrance : null).filter((p) => !p.door).map(wallRect);
      const solid = floor.items.filter((it) => footprint(it).blocks);
      for (const it of floor.items) {
        const f = footprint(it);
        assert.ok(f.x1 >= -W / 2 && f.x2 <= W / 2 && f.z1 >= -D / 2 && f.z2 <= D / 2, `${type} ${floor.name} ${it} outside`);
        if (!f.blocks) continue;
        for (const w of walls) assert.ok(!overlap(f, w), `${type} ${floor.name} ${it} hits wall ${JSON.stringify(w)}`);
      }
      for (let a = 0; a < solid.length; a++) for (let b = a + 1; b < solid.length; b++)
        assert.ok(!overlap(footprint(solid[a]), footprint(solid[b])), `${type} ${floor.name}: ${solid[a]} overlaps ${solid[b]}`);
    });
  });
  test(`${type}: every station and floor can be reached on foot from the entrance`, () => {
    plan.floors.forEach((floor, fi) => {
      const nav = buildNav(plan, fi), start = fi === 0 ? entryPoint(plan) : landing();
      assert.ok(nav.walkable(start), `${type} ${floor.name} start blocked`);
      if (plan.floors.length > 1) { assert.ok(nav.walkable(landing()), `${type} ${floor.name} landing blocked`); assert.ok(nav.path(start, landing()), `${type} ${floor.name} stairs unreachable`); }
      for (const s of floor.stations) {
        const at = { x: s.at[0], z: s.at[1] };
        assert.ok(nav.walkable(at), `${type} ${s.label} approach blocked`);
        const p = nav.path(start, at); assert.ok(p, `${type} ${s.label} unreachable`);
        let from = start; for (const q of p) { assert.ok(nav.clear(from, q), `${type} ${s.label} path cuts a corner`); from = q; }
        assert.ok(floor.items.some((it) => it[4] === s.id), `${type} ${s.label} has no furniture to tap`);
      }
      for (const room of floor.rooms) {
        const [x1, z1, x2, z2] = room.rect, spots = [];
        for (let x = x1 + 0.75; x < x2; x += 0.5) for (let z = z1 + 0.75; z < z2; z += 0.5) if (nav.walkable({ x, z })) spots.push({ x, z });
        assert.ok(spots.length, `${type} ${room.name} has no floor space`);
        assert.ok(spots.some((p) => nav.path(start, p)), `${type} ${room.name} sealed off`);
      }
    });
  });
}

test('hostels have bunk beds, reading tables, a lobby, toilets, showers and several rooms', () => {
  const h = PLANS.hostel, kinds = h.floors.flatMap((f) => f.items.map((i) => i[0])), rooms = h.floors.flatMap((f) => f.rooms.map((r) => r.name));
  for (const k of ['bunk', 'readtable', 'wardrobe', 'wc', 'shower', 'kcounter', 'sofa', 'stairs']) assert.ok(kinds.includes(k), k);
  for (const r of ['Lobby', 'Common room', 'Kitchen', 'Toilets', 'Showers', 'Bathroom']) assert.ok(rooms.includes(r), r);
  assert.ok(rooms.filter((r) => r.startsWith('Room')).length >= 4);
  assert.ok(h.floors.length >= 2);
});
test('library has book shelves, reading tables, carrels and computers', () => {
  const kinds = PLANS.library.floors.flatMap((f) => f.items.map((i) => i[0]));
  for (const k of ['shelf', 'shelf2', 'longtable', 'carrel', 'pcdesk', 'copier', 'counter']) assert.ok(kinds.includes(k), k);
});
test('station list carries floors and approach points', () => {
  for (const type of Object.keys(PLANS)) for (const s of interiorStations(type)) {
    assert.ok(s.floor >= 0 && s.floor < PLANS[type].floors.length); assert.equal(typeof s.approach.x, 'number');
  }
});
test('every station opens at least one real action in its building', () => {
  for (const type of Object.keys(PLANS)) for (const s of interiorStations(type)) {
    const re = new RegExp(s.pattern, 'i');
    assert.ok(ACTIONS[type].some((a) => re.test(a.label)), `${type} ${s.label} (${s.pattern}) matches nothing`);
  }
});
