import test from 'node:test';
import assert from 'node:assert/strict';
import { THINGS } from '../src/decor-catalog.js';
import { ensureRoom } from '../src/rooms.js';
import { ACTIONS } from '../src/game.js';
import { PLANS, W as PLAN_W, D as PLAN_D, WALL, footprint, wallPieces, buildNav, entryPoint, landing, interiorStations, planFor, OWN_LAYOUTS, HOSTEL_GROW, SPORTS, doorsOf, nextRooms } from '../src/interior-plans.js';
import { FURNITURE, ROOM_CATEGORIES } from '../src/rooms.js';
import { extraPeople } from '../src/interior-life.js';

// Every room layout with every piece of furniture (biggest bed etc.) plus a bare room.
const ROOMS = [];
for (const layout of Object.keys(OWN_LAYOUTS)) for (const pick of [0, 1, 2]) {
  const equipped = {};
  for (const [kind] of ROOM_CATEGORIES) { const opts = FURNITURE.filter((f) => f.kind === kind); equipped[kind] = opts[Math.min(pick, opts.length - 1)].id; }
  ROOMS.push({ layout, wall: 'cream', equipped });
}
ROOMS.push({ layout: 'open', wall: 'blue', equipped: { bed: null, desk: null } });
const actionsFor = (type, area) => ACTIONS[type === 'lodge' ? `area-${area || 'giri'}` : type];
const VARIANTS = [];
for (const type of Object.keys(PLANS)) {
  VARIANTS.push([type, PLANS[type], null]);
  if (type === 'hostel' || type === 'lodge') ROOMS.forEach((room, i) => VARIANTS.push([`${type} room ${i}`, planFor(type, { room, area: type === 'lodge' ? 'gwagwalada' : null }), type === 'lodge' ? 'gwagwalada' : null]));
  if (type === 'lodge') for (const area of ['giri', 'iddo', 'gwagwalada']) VARIANTS.push([`lodge ${area}`, planFor(type, { area }), area]);
}

VARIANTS.push(['hostel with the water yard', planFor('hostel', { room: ROOMS[0], yard: { dry: true } }), null], ['hostel yard, tank empty', planFor('hostel', { yard: { dry: true, empty: true } }), null]);
const overlap = (a, b) => a.x1 < b.x2 - 1e-6 && b.x1 < a.x2 - 1e-6 && a.z1 < b.z2 - 1e-6 && b.z1 < a.z2 - 1e-6;
// Furniture may sit flush against a wall (a few centimetres of tolerance).
const T = WALL / 2 - 0.04;
const wallRect = (p) => ({ x1: Math.min(p.x1, p.x2) - T, x2: Math.max(p.x1, p.x2) + T, z1: Math.min(p.z1, p.z2) - T, z2: Math.max(p.z1, p.z2) + T });

for (const [type, plan] of VARIANTS) {
  test(`${type}: furniture stays inside the building, clear of walls and other furniture`, () => {
    plan.floors.forEach((floor, fi) => {
      const walls = wallPieces(floor, fi === 0 ? plan.entrance : null).filter((p) => !p.door).map(wallRect);
      const solid = floor.items.filter((it) => footprint(it).blocks);
      for (const it of floor.items) {
        const f = footprint(it);
        const W = floor.w || PLAN_W, D = floor.d || PLAN_D;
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
        assert.ok(floor.items.some((it) => it[4] === s.id) || (s.own && plan !== PLANS[plan.type]), `${type} ${s.label} has no furniture to tap`);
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
  for (const [name, plan, area] of VARIANTS) for (const f of plan.floors) for (const s of f.stations) {
    const re = new RegExp(s.pattern, 'i'), type = name.split(' ')[0];
    assert.ok(actionsFor(type, area).some((a) => re.test(a.label)), `${name} ${s.label} (${s.pattern}) matches nothing`);
  }
});
test('your own room shows the furniture you placed, in your layout', () => {
  const room = { layout: 'study', wall: 'rose', equipped: { bed: 'bunk', desk: 'studydesk', seat: 'armchair', rug: 'adirerug', light: 'floorlamp', plant: 'pottedplant', shelf: 'bookshelf', decor: 'ankaratapestry' } };
  for (const type of ['hostel', 'lodge']) {
    const plan = planFor(type, { room }), f = plan.floors.find((x) => x.rooms.some((r) => r.own));
    for (const id of Object.values(room.equipped)) assert.ok(f.items.some((i) => i[0] === `own:${id}` || i[0] === `art:${id}`), `${type} missing ${id}`);
    assert.ok(f.rooms.some((r) => r.own && /yours|Your room/.test(r.name)));
    const bare = planFor(type, {}); assert.ok(!bare.floors.some((x) => x.items.some((i) => i[0] === 'own:bunk')));
  }
});
test('every campus place, off-campus area and the gate, keke park and sports complex have an inside', () => {
  for (const k of ['sports', 'gate', 'keke', 'lodge']) assert.ok(PLANS[k], k);
  assert.ok(planFor('lodge', { area: 'gwagwalada' }).floors[0].stations.some((s) => s.id === 'market'));
  assert.ok(!planFor('lodge', { area: 'giri' }).floors[0].stations.some((s) => s.id === 'market'));
});

test('inside every building, each room is one step from another and has a name to tap', () => {
  for (const [name, plan] of VARIANTS) { if (plan.town || plan.outdoor) continue; plan.floors.forEach((floor, fi) => {
    for (const d of doorsOf(floor)) assert.ok(d.sides[0].name && d.sides[1].name, name);
    const start = fi ? landing(plan) : entryPoint(plan), nav = buildNav(plan, fi), seen = new Set(), todo = [start];
    // Walking only by the buttons (and through open floor) still reaches every room.
    while (todo.length) { const at = todo.pop(), { here, rooms } = nextRooms(floor, at); if (!here || seen.has(here)) continue; seen.add(here);
      for (const { room } of rooms) todo.push({ x: (room.rect[0] + room.rect[2]) / 2, z: (room.rect[1] + room.rect[3]) / 2 }); }
    if (name.startsWith('hostel')) for (const room of floor.rooms) { assert.ok(room.name === 'Stairs' || seen.has(room), `${name} ${room.name}`); assert.ok(nav.path(start, { x: (room.rect[0] + room.rect[2]) / 2, z: (room.rect[1] + room.rect[3]) / 2 }, true), room.name); }
  }); }
});
test('hostels have room to move: twice the old floor, and most of it is free', () => {
  const plan = planFor('hostel', { room: ROOMS[0] }); assert.ok(plan.w * plan.d > 2 * PLAN_W * PLAN_D);
  plan.floors.forEach((f) => { const taken = f.items.map(footprint).filter((r) => r.blocks).reduce((n, r) => n + (r.x2 - r.x1) * (r.z2 - r.z1), 0); assert.ok(taken / (plan.w * plan.d) < 0.2, `${f.name} ${taken}`); });
});
test('furniture a player arranged in the old, smaller hostel room follows the walls out, once', () => {
  const s = { residence: 'hostel-og', rooms: { 'hostel-og': { owned: [], equipped: {}, things: { x1: THINGS[0].id }, place: { x1: [1, 5, 5, 90], bed: [1, 1, 1, 0], 'h0-1': 0 } }, giri: { place: { bed: [1, 5, 5, 0] } } } };
  const r = ensureRoom(s); assert.deepEqual(r.place.x1, [1, 7.5, 7, 90]); assert.deepEqual(r.place.bed, [1, 1, 1, 0]); assert.deepEqual(ensureRoom(s).place.x1, [1, 7.5, 7, 90]); assert.deepEqual(s.rooms.giri.place.bed, [1, 5, 5, 0]);
  assert.deepEqual(ensureRoom(JSON.parse(JSON.stringify(s))).place.x1, [1, 7.5, 7, 90]); assert.deepEqual([HOSTEL_GROW[0], HOSTEL_GROW[1]], [2.5, 2]); assert.ok(ensureRoom({ residence: 'hostel-ob' }).big);
});

test('the sports complex is a real sports ground: big, open, and the match, runners and fans fit it', () => {
  const plan = PLANS.sports, floor = plan.floors[0], nav = buildNav(plan, 0), start = entryPoint(plan), { pitch, track, standX } = SPORTS, room = (n) => floor.rooms.find((r) => r.name === n).rect;
  assert.ok(plan.w * plan.d > 4 * PLAN_W * PLAN_D); assert.equal(floor.w, plan.w); assert.equal(floor.d, plan.d);
  const [x1, z1, x2, z2] = room('Football pitch'); assert.ok(pitch.x1 > x1 && pitch.x2 < x2 && pitch.z1 > z1 && pitch.z2 < z2);
  const T = room('Running track'); assert.ok(track.x - track.rx > T[0] && track.x + track.rx < T[2] && track.z - track.rz > T[1] && track.z + track.rz < T[3]);
  for (const s of floor.stations) assert.ok(nav.path(start, { x: s.at[0], z: s.at[1] }), s.id);
  const rows = extraPeople('sports'); for (const r of rows.filter((r) => r[5] === 'play')) assert.ok(r[0] > pitch.x1 && r[0] < pitch.x2 && r[1] > pitch.z1 && r[1] < pitch.z2);
  for (const r of rows.filter((r) => r[5] === 'cheer')) assert.ok(Math.abs(r[0] - standX) <= .61 && floor.items.some((i) => i[0] === 'stands' && Math.abs(i[2] - r[1]) < 2.4), String(r));
});
