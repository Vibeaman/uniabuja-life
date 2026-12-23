// Off-campus towns: your lodge compound opens onto a street with shops, food and work.
// Stylized game streets, not surveys of the real towns. Pure data (no DOM or 3D).
// Coordinates are metres. The street runs along x at z 1..6: shops at the back (z -6..1) face it,
// smaller places in front (z 6..11) face it too, and a lane or field runs behind (z -11..-6).
export const TOWN_D = 22;
const MOVED = new Set(['mamaput', 'kiosk', 'keke', 'publictoilet', 'hang']);

// Each place is written from its own left edge and shifted into position.
const PLACES = {
  // ---- back row ----
  game: { w: 7, back: true, name: 'Game centre', floor: 'tile', door: 3.5, doorW: 2.4,
    items: [['tv', 1.6, -5.6, 0, 'game'], ['tv', 5.2, -5.6, 0, 'game'], ['sofa', 1.6, -3.4, 180, 'game'], ['sofa', 5.2, -3.4, 180, 'game'], ['counter', 6.4, -1.4, 270, 'gamejob'], ['gametable', 0.9, -0.8]],
    stations: [['game', 'Game centre', 'FIFA', 3.4, -3.4], ['gamejob', 'Game centre counter', 'Attend to gamers', 5.4, -1.4]],
    people: [[1.2, -3.7, 180, 'sit', 'student'], [5.6, -3.7, 180, 'sit', 'student']] },
  shawarma: { w: 7, back: true, name: 'Shawarma spot', floor: 'checker', door: 3.5, doorW: 2.4,
    items: [['suya', 1.4, -5.3], ['stove', 3.4, -5.35], ['counter', 2.4, -3.4, 0, 'dine'], ['drinks', 6.4, -5.5], ['dtable', 1.4, -1.0, 0, 'dine'], ['dtable', 5.6, -1.0, 0, 'dine'], ['dtable', 5.6, -3.4, 0, 'dine']],
    stations: [['dine', 'Shawarma spot', 'Shawarma|Date', 3.6, -2.2]],
    people: [[2.4, -4.3, 0, 'stand', 'seller'], [5.6, -4.15, 0, 'sit', 'student']] },
  lounge: { w: 11, back: true, name: 'Gwags lounge', floor: 'red', door: 5.5, doorW: 2.4,
    items: [['stage', 5.5, -4.85, 0, 'club'], ['counter', 9.4, -2.4, 270, 'loungejob'], ['drinks', 10.4, -5.4, 0], ['sofa', 0.7, -4.4, 90], ['sofa', 0.7, -1.4, 90], ['coffeetable', 1.9, -1.4, 90]],
    stations: [['club', 'Dance floor', 'Club night', 5.5, -2.2], ['loungejob', 'Lounge bar', 'Wait tables', 8.4, -2.4]],
    people: [[10.3, -2.4, 270, 'stand', 'seller'], [4.0, -2.6, 90, 'stand', 'student', 'cheer'], [7.0, -2.8, 270, 'stand', 'student', 'cheer']] },
  joint: { w: 8, back: true, name: 'Suya joint', floor: 'cement', door: 4, doorW: 3,
    items: [['suya', 2.0, -5.2, 0, 'dine'], ['drinks', 7.4, -5.4], ['counter', 4.4, -5.3], ['dtable', 1.4, -1.6, 0, 'dine'], ['dtable', 6.6, -1.6, 0, 'dine']],
    stations: [['dine', 'Suya joint', 'Suya', 3.6, -3.4]],
    people: [[2.0, -5.75, 0, 'stand', 'seller'], [6.6, -2.35, 0, 'sit', 'student']] },
  viewing: { w: 8, back: true, name: 'Viewing centre', floor: 'cement', door: 4, doorW: 3,
    items: [['screen', 4, -5.9, 0, 'viewing'], ['seats', 2.2, -3.6, 180, 'viewing'], ['seats', 5.8, -3.6, 180, 'viewing'], ['seats', 2.2, -1.8, 180, 'viewing'], ['seats', 5.8, -1.8, 180, 'viewing']],
    stations: [['viewing', 'Viewing centre', 'viewing centre', 4, -2.7]],
    people: [[1.9, -3.6, 180, 'sit', 'student', 'cheer'], [5.5, -3.6, 180, 'sit', 'student', 'cheer'], [6.1, -1.8, 180, 'sit', 'student']] },
  // ---- front row ----
  mini: { w: 10, name: 'Mini campus', floor: 'pavers', door: 5, doorW: 2.4,
    items: [['bench', 2.4, 10.3, 180, 'mini'], ['bench', 7.6, 10.3, 180, 'mini'], ['flag', 5, 10.4], ['tree', 0.8, 7.0], ['tree', 9.2, 7.0]],
    stations: [['mini', 'Mini campus', 'Visit friends', 5, 8.6]],
    people: [[2.4, 10.2, 180, 'sit', 'student'], [6.8, 8.6, 270, 'stand', 'student', 'chat']] },
  chapel: { w: 9, name: 'Chapel of Love', floor: 'wood', door: 4.5, doorW: 1.8,
    items: [['podium', 1.4, 8.8, 90, 'chapel'], ['seats', 3.8, 8.8, 270, 'chapel'], ['seats', 5.4, 8.8, 270, 'chapel'], ['seats', 7.0, 8.8, 270, 'chapel'], ['plant', 0.5, 6.6]],
    stations: [['chapel', 'Chapel of Love', 'Chapel of Love', 4.5, 7.0]],
    people: [[0.7, 8.8, 90, 'stand', 'student', 'chat'], [5.4, 8.5, 270, 'sit', 'student']] },
  rank: { w: 8, open: true, entrance: 4, name: 'Keke rank', floor: 'asphalt',
    items: [['keke', 1.2, 8.8, 180, 'keke'], ['keke', 6.6, 8.8, 180, 'keke'], ['cone', 2.4, 6.6]],
    stations: [['keke', 'Rides back to campus', 'back to campus|to Outside Keke Park', 4, 7.6]],
    people: [[5.4, 7.2, 270, 'stand', 'driver']] },
  mamaput: { w: 6, open: true, name: 'Mama put', floor: 'cement',
    items: [['stall', 3.4, 9.9, 180, 'mamaput'], ['bench', 1.1, 9.0, 90, 'hang'], ['tree', 0.7, 10.4]],
    stations: [['mamaput', 'Mama put', 'mama put', 3.4, 8.5], ['hang', 'Bench under the tree', 'Hang out', 1.9, 8.2]],
    people: [[5.1, 9.9, 270, 'stand', 'seller'], [1.1, 9.2, 90, 'sit', 'student']] },
  barber: { w: 6, name: 'Barbing & hair salon', floor: 'tile', door: 3, doorW: 2,
    items: [['basins', 3, 10.6, 180, 'salon'], ['armchair', 1.8, 9.2, 180, 'salon'], ['armchair', 4.2, 9.2, 180, 'salon'], ['plant', 0.6, 6.7]],
    stations: [['salon', 'Salon', 'salon', 3, 8.0]],
    people: [[5.3, 9.4, 270, 'stand', 'seller']] },
  provision: { w: 5, open: true, name: 'Provisions & gas', floor: 'cement',
    items: [['kiosk', 1.9, 10.0, 0, 'kiosk'], ['cylinder', 4.2, 10.4, 0, 'gas'], ['cylinder', 4.6, 9.9, 0, 'gas'], ['cylinder', 3.8, 9.9, 0, 'gas']],
    stations: [['kiosk', 'Provision kiosk', 'foodstuff|kiosk', 1.9, 8.5], ['gas', 'Gas refill', 'gas cylinder', 4.2, 9.0]],
    people: [[3.3, 8.6, 270, 'stand', 'seller']] },
  toilet: { w: 4, open: true, name: 'Public toilet', floor: 'cement',
    items: [['booth', 2, 9.8, 180, 'publictoilet'], ['drum', 3.4, 10.2]], stations: [['publictoilet', 'Public toilet', 'public toilet', 2, 8.5]], people: [] },
  carwash: { w: 9, open: true, name: 'Keke wash', floor: 'cement',
    items: [['keke', 3.0, 9.0, 90, 'wash'], ['keke', 6.4, 9.0, 90, 'wash'], ['bucket', 4.7, 8.0], ['drum', 0.7, 10.3], ['drum', 1.6, 10.4]],
    stations: [['wash', 'Keke wash', 'Wash kekes', 4.7, 7.4]], people: [[7.9, 7.6, 270, 'stand', 'driver']] },
  blocks: { w: 9, open: true, name: 'Block industry', floor: 'dirt',
    items: [['blockpile', 2.0, 10.0, 0, 'blocks'], ['blockpile', 4.6, 10.0, 0, 'blocks'], ['blockpile', 7.2, 10.0, 0, 'blocks'], ['drum', 0.7, 7.4]],
    stations: [['blocks', 'Block industry', 'block industry', 4.6, 8.4]], people: [[6.9, 8.2, 270, 'stand', 'neighbour']] },
};

const TOWNS = {
  gwagwalada: {
    w: 48, name: 'Gwagwalada', back: ['game', 'shawarma', 'lounge'], front: ['mini', 'chapel', 'rank', 'mamaput', 'barber', 'provision', 'toilet'],
    lane: { name: 'Gwagwalada market', floor: 'dirt',
      items: (x) => [...[2, 5, 8, 11].map((d) => ['mstall', x + d, -9.7, 0, 'market']), ...[14.5, 17.5, 20.5].map((d) => ['mstall', x + d, -9.7, 0, 'trade']), ['tree', x + 25, -9.4], ['tree', x + 28, -9.6]],
      stations: (x) => [['market', 'Market stalls', 'Market run', x + 6.5, -8.3], ['trade', 'Market trader', 'market trader', x + 17.5, -8.3]],
      people: (x) => [[x + 2, -10.55, 0, 'stand', 'seller'], [x + 8, -10.55, 0, 'stand', 'seller'], [x + 17.5, -10.55, 0, 'stand', 'seller'], [x + 11, -7.6, 90, 'walk', 'student']] },
    street: { items: [['keke', -13.4, 5.0, 90]], people: [[-16, 2.4, 90, 'walk', 'student'], [6, 3.2, 90, 'walk', 'student'], [17, 4.4, 90, 'walk', 'student']] },
  },
  giri: {
    w: 38, name: 'Giri', back: ['game', 'joint'], front: ['carwash', 'mamaput', 'rank', 'barber', 'provision', 'toilet'],
    lane: { name: 'Open field', floor: 'pitchgrass',
      items: (x) => [['goal', x + 1.0, -8.5, 90, 'field'], ['goal', x + 16.0, -8.5, 270, 'field'], ['ball', x + 8, -8.6], ['tree', x + 18.8, -10]],
      stations: (x) => [['field', 'Open field', 'street football', x + 6.5, -8.0]],
      people: (x) => [[x + 4.5, -9.4, 90, 'stand', 'student', 'jog'], [x + 10, -7.8, 270, 'stand', 'student', 'jog']] },
    street: { items: [], people: [[-12, 2.4, 90, 'walk', 'student'], [9, 3.6, 90, 'walk', 'student']] },
  },
  iddo: {
    w: 38, name: 'Iddo', back: ['game', 'viewing'], front: ['blocks', 'mamaput', 'rank', 'barber', 'provision', 'toilet'],
    lane: { name: 'Vegetable farm', floor: 'dirt',
      items: (x) => [...[3, 5, 7, 9, 11, 13].flatMap((d) => [['plant', x + d, -9.9, 0, 'farm'], ['plant', x + d, -9.0, 0, 'farm']]), ['drum', x + 16, -10.2], ['tree', x + 18.8, -10]],
      stations: (x) => [['farm', 'Vegetable farm', 'vegetable farm', x + 8, -7.8]],
      people: (x) => [[x + 14.4, -8.4, 270, 'stand', 'neighbour']] },
    street: { items: [], people: [[-12, 2.4, 90, 'walk', 'student'], [9, 3.6, 90, 'walk', 'student']] },
  },
};
export const townName = (area) => TOWNS[area]?.name || null;

const cache = new Map();
// The lodge compound plus the street outside it, as one plan.
export function townPlan(area, lodge) {
  const T = TOWNS[area];
  if (!T) return null;
  if (cache.has(area)) return cache.get(area);
  const half = T.w / 2, ox = -half + 9, oz = -5, edge = -half + 18, F = lodge.floors[0];
  const rooms = [], walls = [], items = [], stations = [], people = [], signs = [];
  // The compound, moved to the left end of the street, with a low fence and an open gate.
  for (const r of F.rooms) rooms.push({ ...r, rect: [r.rect[0] + ox, r.rect[1] + oz, r.rect[2] + ox, r.rect[3] + oz], ...(r.own ? {} : { lamp: false }) });
  for (const [x1, z1, x2, z2, doors = [], h] of F.walls) walls.push([x1 + ox, z1 + oz, x2 + ox, z2 + oz, doors.map(([c, w]) => [c + (z1 === z2 ? ox : oz), w]), h]);
  walls.push([-half, 1, edge, 1, [[ox + lodge.entrance, 2]], 1.5], [edge, -11, edge, 1, [], 1.5]);
  for (const i of F.items) if (!MOVED.has(i[4])) items.push([i[0], i[1] + ox, i[2] + oz, ...i.slice(3)]);
  items.push(['generator', ox + 7.9, oz + 4.9, 0, 'gen'], ['bench', ox + 7.0, oz + 0.9, 0]);
  for (const s of F.stations) if (!MOVED.has(s.id)) stations.push({ ...s, at: [s.at[0] + ox, s.at[1] + oz] });
  stations.push({ id: 'gen', label: 'Generator & bills', pattern: 'generator|lodge rent|NEPA bill', at: [ox + 7.0, oz + 3.8] });
  for (const p of F.people) if (p[1] < 0) people.push([p[0] + ox, p[1] + oz, ...p.slice(2)]);
  people.push([ox + 5.6, oz + 4.9, 90, 'stand', 'neighbour']);
  signs.push([`${T.name} lodge`, ox + lodge.entrance, 1, 3, false, true]);

  let entrance = 0;
  const place = (key, x) => {
    const P = PLACES[key], z = P.back ? 1 : 6;
    rooms.push({ name: P.name, rect: P.back ? [x, -6, x + P.w, 1] : [x, 6, x + P.w, 11], floor: P.floor, ...(P.open ? { lamp: false } : {}) });
    if (P.back) walls.push([x, -6, x + P.w, -6]);
    if (!P.open) walls.push([x, z, x + P.w, z, [[x + P.door, P.doorW]]]);
    for (const [k, ix, iz, ...rest] of P.items) items.push([k, x + ix, iz, ...rest]);
    for (const [id, label, pattern, sx, sz] of P.stations) stations.push({ id, label, pattern, at: [x + sx, sz] });
    for (const [px, ...rest] of P.people) people.push([x + px, ...rest]);
    signs.push([P.name, x + P.w / 2, z, Math.min(P.w - 0.8, 5), !P.back, !!P.open]);
    if (P.entrance) entrance = x + P.entrance;
    return P.open;
  };
  // Shops at the back, after a gap that leads to the lane.
  const shops = edge + 2; let x = shops;
  for (const k of T.back) { walls.push([x, -6, x, 1]); place(k, x); x += PLACES[k].w; }
  walls.push([x, -6, x, 1]);
  rooms.push({ name: 'Alley', rect: [edge, -6, shops, 1], floor: 'dirt', small: true }, { name: 'Side alley', rect: [x, -6, half, 1], floor: 'dirt', small: true });
  x = -half; let open = true;
  for (const k of T.front) {
    if (x > -half && !(open && PLACES[k].open)) walls.push([x, 6, x, 11]);
    open = !!place(k, x); x += PLACES[k].w;
  }
  rooms.push({ name: `${T.name} street`, rect: [-half, 1, half, 6], floor: 'road', lamp: false }, { name: T.lane.name, rect: [edge, -11, half, -6], floor: T.lane.floor, lamp: false });
  items.push(...T.lane.items(edge), ...T.street.items);
  stations.push(...T.lane.stations(edge).map(([id, label, pattern, sx, sz]) => ({ id, label, pattern, at: [sx, sz] })));
  people.push(...T.lane.people(edge), ...T.street.people);
  signs.push([T.lane.name, edge + 1, -6, 2, false, true]);
  const plan = { name: T.name, entrance, outdoor: true, town: T.name, w: T.w, d: TOWN_D, shift: [ox, oz], floors: [{ name: T.name, w: T.w, d: TOWN_D, rooms, walls, items, stations, people, signs }] };
  cache.set(area, plan);
  return plan;
}
