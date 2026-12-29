// "My home": only the player's own place on the screen, cut out of the street or hostel it stands in.
// Positions stay exactly as they are in the full plan, so furniture, saved places and roommates all match.
// Pure data, no DOM or 3D.
const EDGE = 0.05;
const within = ([x1, z1, x2, z2], x, z) => x >= x1 - EDGE && x <= x2 + EDGE && z >= z1 - EDGE && z <= z2 + EDGE;

// The piece of a wall that lies inside the frame, with the doors that are still on it.
export function clipWall([x1, z1, x2, z2, doors = [], h], [fx1, fz1, fx2, fz2]) {
  const flat = z1 === z2; if (flat ? z1 < fz1 - EDGE || z1 > fz2 + EDGE : x1 < fx1 - EDGE || x1 > fx2 + EDGE) return null;
  const a = Math.max(Math.min(flat ? x1 : z1, flat ? x2 : z2), flat ? fx1 : fz1), b = Math.min(Math.max(flat ? x1 : z1, flat ? x2 : z2), flat ? fx2 : fz2);
  if (b - a < 0.1) return null;
  const kept = doors.filter(([c, w]) => c - w / 2 >= a - EDGE && c + w / 2 <= b + EDGE);
  return flat ? [a, z1, b, z1, kept, h] : [x1, a, x1, b, kept, h];
}
// What to show: the whole compound of a house off campus, or your own room in a hostel. Null when there is neither.
export function homeFrame(plan) {
  if (plan.house && plan.gate) { const r = plan.floors[0].rooms.filter((x) => x.plot).map((x) => x.rect); if (r.length) return { floor: 0, rect: [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[2])), Math.max(...r.map((q) => q[3]))] }; }
  const floor = plan.type === 'hostel' && !plan.visitor ? plan.floors.findIndex((f) => f.rooms.some((r) => r.own)) : -1;
  return floor < 0 ? null : { floor, rect: plan.floors[floor].rooms.find((r) => r.own).rect };
}
export function justHome(plan) {
  const at = homeFrame(plan); if (!at) return plan;
  const { rect } = at, [x1, z1, x2, z2] = rect, room = !plan.gate, all = [[(x1 + x2) / 2, 400]], allZ = [[(z1 + z2) / 2, 400]];
  const floors = plan.floors.map((f, fi) => {
    const { strollers, traffic, outside, ...rest } = f, on = !room || fi === at.floor;
    return { ...rest, bounds: rect, rooms: on ? f.rooms.filter((r) => (room ? r.own : r.plot)) : [],
      walls: on ? f.walls.map((w) => clipWall(w, rect)).filter(Boolean) : [], signs: on ? (f.signs || []).filter(([, x, z]) => within(rect, x, z)) : [],
      items: on ? f.items.filter((i) => within(rect, i[1], i[2])) : [], stations: on ? f.stations.filter((s) => within(rect, s.at[0], s.at[1])) : [], people: on ? (f.people || []).filter((p) => within(rect, p[0], p[1])) : [],
      // A room keeps its own four sides, so the ones facing you can drop; a compound has its fences already.
      ...(room ? { edge: rect, gaps: {} } : { gaps: { front: all, back: all, left: allZ, right: allZ } }) };
  });
  const out = { ...plan, floors, alone: true, frame: rect, homeFloor: at.floor, town: null, clubAt: null };
  if (room) { // the door of a hostel room is in its corridor wall
    const wall = floors[at.floor].walls.find((w) => w[4].length), [c] = wall?.[4][0] || [(x1 + x2) / 2], flat = !wall || wall[1] === wall[3];
    const z = flat ? (wall?.[1] ?? z1) : c, inward = flat ? (z - z1 < z2 - z ? 1 : -1) : 0;
    out.start = flat ? { x: c, z: z + inward * 0.9 } : { x: wall[0] + (wall[0] - x1 < x2 - wall[0] ? 0.9 : -0.9), z: c };
    out.outside = flat ? { x: c, z: z - inward * 0.9, floor: at.floor } : { x: wall[0] + (wall[0] - x1 < x2 - wall[0] ? -0.9 : 0.9), z: c, floor: at.floor };
    // The walls it shares with the building are drawn as its sides instead.
    for (const f of floors) f.walls = f.walls.filter((w) => !(w[0] === w[2] && (Math.abs(w[0] - x1) < EDGE || Math.abs(w[0] - x2) < EDGE)) && !(w[1] === w[3] && (Math.abs(w[1] - z1) < EDGE || Math.abs(w[1] - z2) < EDGE)));
    const side = !flat ? null : Math.abs(z - z1) < EDGE ? 'back' : 'front'; if (side) floors[at.floor].gaps = { [side]: [[c, 1.4]] };
  } else out.start = { ...plan.gate, z: plan.gate.z };
  return out;
}
// How much room the view needs, looking down at `elev` from the direction `az`, so the whole home fits.
export function fitHome([x1, z1, x2, z2], az, elev, aspect, { room = 1.04, tall = 2.3 } = {}) {
  const a = (x2 - x1) / 2, b = (z2 - z1) / 2, wide = Math.abs(a * Math.cos(az)) + Math.abs(b * Math.sin(az)), deep = (Math.abs(a * Math.sin(az)) + Math.abs(b * Math.cos(az))) * Math.sin(elev) + tall * Math.cos(elev);
  return Math.max(wide * room, deep * (aspect > 1 ? 1.2 : room) * aspect); // a wide screen has bars above and below
}
