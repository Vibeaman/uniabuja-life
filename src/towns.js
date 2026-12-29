// Off-campus towns: your lodge compound opens onto a street with shops, food and work.
// Stylized game streets, not surveys of the real towns. Pure data (no DOM or 3D).
// Coordinates are metres. The street runs along x at z 1..6: shops at the back (z -6..1) face it,
// smaller places in front (z 6..11) face it too, and a lane or field runs behind (z -11..-6) with
// a second row of shops on its far side (z -18..-11). The main road passes in front (z 11..18).
import { clubIn } from './clubs.js';
export const TOWN_D = 36, CLUB_W = 20;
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
  grill: { w: 11, back: true, name: 'Fish & grill', floor: 'wood', door: 5.5, doorW: 2.4,
    items: [['suya', 2.4, -5.3, 0, 'grill'], ['stove', 4.6, -5.35], ['counter', 3.4, -3.5, 0, 'grill'], ['drinks', 10.4, -5.4, 0], ['dtable', 8.2, -4.2, 0, 'grill'], ['dtable', 2.0, -1.0, 0, 'grill'], ['dtable', 8.8, -1.2, 0, 'grill']],
    stations: [['grill', 'Fish & grill', '^Fish & grill', 5.6, -2.2]],
    people: [[3.4, -4.4, 0, 'stand', 'seller', 'cook'], [8.2, -4.95, 0, 'sit', 'student', 'eat'], [8.8, -1.95, 0, 'sit', 'student', 'chat']] },
  joint: { w: 8, back: true, name: 'Suya joint', floor: 'cement', door: 4, doorW: 3,
    items: [['suya', 2.0, -5.2, 0, 'dine'], ['drinks', 7.4, -5.4], ['counter', 4.4, -5.3], ['dtable', 1.4, -1.6, 0, 'dine'], ['dtable', 6.6, -1.6, 0, 'dine']],
    stations: [['dine', 'Suya joint', 'Suya', 3.6, -3.4]],
    people: [[2.0, -5.75, 0, 'stand', 'seller'], [6.6, -2.35, 0, 'sit', 'student']] },
  viewing: { w: 8, back: true, name: 'Viewing centre', floor: 'cement', door: 4, doorW: 3,
    items: [['screen', 4, -5.9, 0, 'viewing'], ['seats', 2.2, -3.6, 180, 'viewing'], ['seats', 5.8, -3.6, 180, 'viewing'], ['seats', 2.2, -1.8, 180, 'viewing'], ['seats', 5.8, -1.8, 180, 'viewing']],
    stations: [['viewing', 'Viewing centre', 'viewing centre', 4, -2.7]],
    people: [[1.9, -3.6, 180, 'sit', 'student', 'cheer'], [5.5, -3.6, 180, 'sit', 'student', 'cheer'], [6.1, -1.8, 180, 'sit', 'student']] },
  pharmacy: { w: 6, back: true, name: 'Chemist', floor: 'tile', door: 3, doorW: 2,
    items: [['medshelf', 1.4, -5.6], ['medshelf', 4.4, -5.6], ['counter', 3, -3.6, 0, 'chemist'], ['seats', 1.7, -0.5, 180]],
    stations: [['chemist', 'Chemist', '^Chemist', 3, -2.5]], people: [[3, -4.4, 0, 'stand', 'seller']] },
  cyber: { w: 7, back: true, name: 'Cyber café', floor: 'tile', door: 3.5, doorW: 2,
    items: [['pcdesk', 1.2, -5.2, 0, 'cyber'], ['pcdesk', 3.4, -5.2, 0, 'cyber'], ['pcdesk', 5.6, -5.2, 0, 'cyber'], ['pcdesk', 1.2, -2.4, 0, 'cyber'], ['copier', 6.2, -2.0, 270, 'cyber'], ['plant', 0.5, 0.4]],
    stations: [['cyber', 'Cyber café', '^Cyber café|^Print your', 3.6, -3.4]], people: [[3.4, -4.4, 180, 'sit', 'student'], [6.2, -0.8, 270, 'stand', 'seller']] },
  // ---- far row, across the lane (written like the back row, then moved behind it) ----
  fuel: { w: 9, back: true, open: true, name: 'Filling station', floor: 'cement',
    items: [['pump', 2.6, -3.0, 0, 'fuel'], ['pump', 6.0, -3.0, 0, 'fuel'], ['parkedcar', 4.3, -3.6], ['kiosk', 1.5, -5.1], ['generator', 7.8, -5.4]],
    stations: [['fuel', 'Filling station', '^Filling station', 6.0, -1.8]], people: [[1.6, -2.2, 0, 'stand', 'seller'], [7.4, -1.4, 270, 'stand', 'driver']] },
  mechanic: { w: 9, back: true, open: true, name: 'Mechanic & vulcanizer', floor: 'dirt',
    items: [['parkedcar', 2.0, -3.6, 0, 'mechanic'], ['parkedcar', 5.0, -3.4, 0, 'mechanic'], ['tyres', 7.6, -4.6, 0, 'mechanic'], ['tyres', 7.6, -2.8], ['drum', 0.5, -5.4]],
    stations: [['mechanic', 'Mechanic yard', '^Mechanic', 3.5, -1.2]], people: [[3.5, -4.4, 90, 'stand', 'driver'], [6.6, -1.0, 270, 'stand', 'driver', 'chat']] },
  bet: { w: 7, back: true, name: 'Betting shop', floor: 'checker', door: 3.5, doorW: 2.4,
    items: [['tv', 2.0, -5.65, 0, 'bet'], ['tv', 5.0, -5.65, 0, 'bet'], ['counter', 5.7, -3.4, 270, 'bet'], ['seats', 2.1, -3.0, 180, 'bet'], ['notice', 1.4, 0.9, 180]],
    stations: [['bet', 'Betting shop', '^Betting shop', 3.9, -2.6]],
    people: [[6.4, -3.4, 270, 'stand', 'seller'], [1.5, -3.0, 180, 'sit', 'student', 'cheer'], [2.7, -4.3, 180, 'stand', 'student', 'phone'], [1.0, -1.2, 90, 'stand', 'student', 'chat']] },
  phones: { w: 7, back: true, name: 'Phones & accessories', floor: 'tile', door: 3.5, doorW: 2.4,
    items: [['shelf2', 1.7, -5.45], ['shelf2', 5.2, -5.45], ['counter', 3.5, -3.2, 0, 'phones'], ['readtable', 0.9, -1.4, 90]],
    stations: [['phones', 'Phone shop', '^Phone shop', 3.5, -2.1]], people: [[3.5, -4.1, 0, 'stand', 'seller'], [5.6, -1.2, 270, 'stand', 'student', 'phone']] },
  market2: { w: 7, back: true, name: 'Supermarket', floor: 'tile', door: 3.5, doorW: 2.4,
    items: [['shelf2', 1.7, -5.4, 0, 'super'], ['shelf2', 1.7, -3.2, 0, 'super'], ['fridge', 4.0, -5.5], ['drinks', 5.2, -5.5], ['counter', 5.7, -2.4, 270, 'super']],
    stations: [['super', 'Supermarket', '^Supermarket', 4.2, -2.2]], people: [[6.4, -2.4, 270, 'stand', 'seller'], [1.4, -2.2, 180, 'stand', 'student', 'idle']] },
  boutique: { w: 7, back: true, name: 'Okrika & boutique', floor: 'wood', door: 3.5, doorW: 2.4,
    items: [['clothesrail', 1.4, -5.3, 0, 'boutique'], ['clothesrail', 3.9, -5.3, 0, 'boutique'], ['clothesrail', 0.7, -2.4, 90, 'boutique'], ['counter', 5.9, -3.0, 270], ['wardrobe', 6.2, -5.5]],
    stations: [['boutique', 'Boutique', '^Boutique', 2.8, -3.4]], people: [[5.0, -1.4, 270, 'stand', 'seller'], [3.8, -4.4, 180, 'stand', 'student', 'chat']] },
  books: { w: 5, back: true, name: 'Bookshop', floor: 'wood', door: 2.5, doorW: 2,
    items: [['shelf', 1.4, -5.6, 0, 'books'], ['filing', 3.4, -5.6], ['filing', 4.2, -5.6], ['counter', 2.5, -3.4, 0, 'books']],
    stations: [['books', 'Bookshop', '^Bookshop', 2.5, -2.3]], people: [[2.5, -4.3, 0, 'stand', 'seller']] },
  // ---- front row ----
  bakery: { w: 6, name: 'Bakery', floor: 'checker', door: 3, doorW: 2,
    items: [['counter', 3, 8.9, 180, 'bakery'], ['stove', 1.2, 10.4, 180], ['prep', 4.4, 10.4, 180]],
    stations: [['bakery', 'Bakery', '^Bakery', 3, 7.8]], people: [[3, 9.6, 180, 'stand', 'seller']] },
  laundry: { w: 6, name: 'Laundry', floor: 'blue', door: 3, doorW: 2,
    items: [['clothesrail', 1.6, 10.3, 180, 'laundry'], ['clothesrail', 4.4, 10.3, 180, 'laundry'], ['drum', 0.6, 8.6], ['prep', 4.4, 8.6, 180]],
    stations: [['laundry', 'Laundry', '^Laundry', 2.4, 8.4]], people: [[4.4, 9.4, 180, 'stand', 'seller']] },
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
    w: 60, name: 'Gwagwalada', back: ['game', 'shawarma', 'grill', 'pharmacy', 'cyber'], front: ['mini', 'chapel', 'bakery', 'rank', 'mamaput', 'barber', 'laundry', 'provision', 'toilet'],
    far: ['fuel', 'bet', 'phones', 'market2', 'boutique', 'books'], yard: 'park',
    lane: { name: 'Gwagwalada market', floor: 'dirt',
      items: (x) => [...[2, 5, 8, 11].map((d) => ['mstall', x + d, -6.9, 180, 'market']), ...[14.5, 17.5, 20.5].map((d) => ['mstall', x + d, -6.9, 180, 'trade']), ...[24, 27, 30, 33].map((d) => ['mstall', x + d, -6.9, 180])],
      stations: (x) => [['market', 'Market stalls', 'Market run', x + 6.5, -8.3], ['trade', 'Market trader', 'market trader', x + 17.5, -8.3]],
      people: (x) => [2, 8, 17.5, 24, 30].map((d) => [x + d, -6.25, 180, 'stand', 'seller']) },
    crowd: 5,
  },
  giri: {
    w: 44, name: 'Giri', back: ['game', 'joint', 'pharmacy'], front: ['carwash', 'mamaput', 'rank', 'barber', 'bakery', 'provision', 'toilet'],
    far: ['mechanic', 'bet', 'phones'],
    lane: { name: 'Open field', floor: 'pitchgrass',
      items: (x) => [['goal', x + 1.0, -8.5, 90, 'field'], ['goal', x + 16.0, -8.5, 270, 'field'], ['ball', x + 8, -8.6], ['tree', x + 20, -7]],
      stations: (x) => [['field', 'Open field', 'street football', x + 6.5, -8.0]],
      people: (x) => [[x + 4.5, -9.4, 90, 'stand', 'student', 'jog'], [x + 10, -7.8, 270, 'stand', 'student', 'jog']] },
    crowd: 4,
  },
  iddo: {
    w: 44, name: 'Iddo', back: ['game', 'viewing', 'cyber'], front: ['blocks', 'mamaput', 'rank', 'barber', 'laundry', 'provision', 'toilet'],
    far: ['mechanic', 'bet', 'market2'],
    lane: { name: 'Vegetable farm', floor: 'dirt',
      items: (x) => [...[3, 5, 7, 9, 11, 13].flatMap((d) => [['plant', x + d, -7.6, 0, 'farm'], ['plant', x + d, -6.7, 0, 'farm']]), ['drum', x + 16, -6.6], ['tree', x + 20, -7]],
      stations: (x) => [['farm', 'Vegetable farm', 'vegetable farm', x + 8, -8.6]],
      people: (x) => [[x + 14.4, -8.4, 270, 'stand', 'neighbour']] },
    crowd: 4,
  },
};
export const townName = (area) => TOWNS[area]?.name || null;
// Every shop and place in a town, so the game knows what you can do there.
export const townPlaces = (area) => { const T = TOWNS[area]; return T ? [...T.back, ...T.front, ...T.far, ...(T.yard ? [T.yard] : [])] : []; };

const cache = new Map();
// The lodge compound plus the street outside it, as one plan.
export function townPlan(area, lodge, house = '') {
  const T0 = TOWNS[area];
  if (!T0) return null;
  // The club stands at the right-hand end of the street, past the last shop.
  const T = { ...T0, w: T0.w + CLUB_W }, club = clubIn(area);
  const key = area + ':' + house, Y = lodge.yard || { gen: [7.9, 4.9], pay: [7.0, 3.8], bench: [7.0, 0.9], person: [5.6, 4.9] };
  if (cache.has(key)) return cache.get(key);
  const half = T.w / 2, end = half - CLUB_W, ox = -half + 9, oz = -5, edge = -half + 18, F = lodge.floors[0];
  const rooms = [], walls = [], items = [], stations = [], people = [], signs = [];
  // The compound, moved to the left end of the street, with a low fence and an open gate.
  for (const r of F.rooms) rooms.push({ ...r, rect: [r.rect[0] + ox, r.rect[1] + oz, r.rect[2] + ox, r.rect[3] + oz], plot: true, ...(r.own || house && /^Your/.test(r.name) ? {} : { lamp: false }) });
  for (const [x1, z1, x2, z2, doors = [], h] of F.walls) walls.push([x1 + ox, z1 + oz, x2 + ox, z2 + oz, doors.map(([c, w]) => [c + (z1 === z2 ? ox : oz), w]), h]);
  walls.push([-half, 1, edge, 1, [[ox + lodge.entrance, 2]], 1.5], [edge, -11, edge, 1, [], 1.5]);
  for (const i of F.items) if (!MOVED.has(i[4])) items.push([i[0], i[1] + ox, i[2] + oz, ...i.slice(3)]);
  items.push(['generator', ox + Y.gen[0], oz + Y.gen[1], 0, 'gen'], ['bench', ox + Y.bench[0], oz + Y.bench[1], Y.bench[2] || 0]);
  for (const s of F.stations) if (!MOVED.has(s.id)) stations.push({ ...s, at: [s.at[0] + ox, s.at[1] + oz] });
  stations.push({ id: 'gen', label: 'Generator & bills', pattern: 'generator|lodge rent|NEPA bill', at: [ox + Y.pay[0], oz + Y.pay[1]] });
  for (const p of F.people) if (house || p[1] < 0) people.push([p[0] + ox, p[1] + oz, ...p.slice(2)]);
  people.push([ox + Y.person[0], oz + Y.person[1], 90, 'stand', 'neighbour']);
  signs.push([lodge.sign || `${T.name} lodge`, ox + lodge.entrance, 1, 3, false, true]);

  let entrance = 0;
  const place = (key, x, dz = 0) => {
    const P = PLACES[key], z = (P.back ? 1 : 6) + dz;
    rooms.push({ name: P.name, rect: P.back ? [x, -6 + dz, x + P.w, z] : [x, 6, x + P.w, 11], floor: P.floor, ...(P.open ? { lamp: false } : {}) });
    if (P.back && !dz) walls.push([x, -6, x + P.w, -6]);
    // Shops in front turn their backs to the main road; open places can be crossed.
    if (!P.back && !P.open) walls.push([x, 11, x + P.w, 11, [], 1.6]);
    if (!P.open) walls.push([x, z, x + P.w, z, [[x + P.door, P.doorW]]]);
    for (const [k, ix, iz, ...rest] of P.items) items.push([k, x + ix, iz + dz, ...rest]);
    for (const [id, label, pattern, sx, sz] of P.stations) stations.push({ id, label, pattern, at: [x + sx, sz + dz] });
    for (const [px, pz, ...rest] of P.people) people.push([x + px, pz + dz, ...rest]);
    signs.push([P.name, x + P.w / 2, z, Math.min(P.w - 0.8, 5), !P.back, !!P.open]);
    if (P.entrance) entrance = x + P.entrance;
    return P.open;
  };
  // Shops at the back, after a gap that leads to the lane.
  const shops = edge + 2; let x = shops;
  for (const k of T.back) { walls.push([x, -6, x, 1]); place(k, x); x += PLACES[k].w; }
  walls.push([x, -6, x, 1]);
  rooms.push({ name: 'Alley', rect: [edge, -6, shops, 1], floor: 'dirt', small: true }, { name: 'Side alley', rect: [x, -6, end, 1], floor: 'dirt', small: true });
  x = -half; let open = true;
  for (const k of T.front) {
    if (x > -half && !(open && PLACES[k].open)) walls.push([x, 6, x, 11]);
    open = !!place(k, x); x += PLACES[k].w;
  }
  // The far row: an open place first (it leads to the yard behind the lodge), then shops.
  x = edge; open = true;
  for (const k of T.far) {
    if (!open) walls.push([x, -18, x, -11]);
    open = !!place(k, x, -12); x += PLACES[k].w;
    if (open) walls.push([x, -18, x, -11]);
  }
  if (x < end) { if (!open) walls.push([x, -18, x, -11]); rooms.push({ name: 'Open plot', rect: [x, -18, end, -11], floor: 'pitchgrass', small: true }); items.push(['tree', end - 1.2, -16.5]); }
  // The back and the outer side of a house are real walls, so shelves and pictures have something behind them.
  const built = house ? Math.max(...F.rooms.filter((r) => r.rect[1] === -6 && !/yard/i.test(r.name)).map((r) => r.rect[2])) + ox : -half;
  if (house) walls.push([-half, -11, built, -11], [-half, -11, -half, 1]);
  if (built < edge) walls.push([built, -11, edge, -11, [], 1.8]);
  if (T.yard === 'park') {
    rooms.push({ name: 'Motor park', rect: [-half, -18, edge, -11], floor: 'asphalt', lamp: false });
    items.push(['parkedbus', -half + 3, -15.0, 0, 'motorpark'], ['parkedbus', -half + 6.4, -15.0, 0, 'motorpark'], ['parkedbus', -half + 9.8, -15.0, 0, 'motorpark'], ['seats', edge - 3, -16.6, 0], ['booth', edge - 0.9, -16.9], ['tree', -half + 1, -11.9]);
    stations.push({ id: 'motorpark', label: 'Motor park', pattern: '^Motor park', at: [-half + 8.1, -12.2] });
    people.push([-half + 4.7, -13.0, 0, 'stand', 'driver', 'cheer'], [edge - 3.6, -16.6, 0, 'sit', 'student'], [-half + 11.6, -12.4, 270, 'stand', 'seller']);
    signs.push(['Motor park', edge - 2, -11.4, 3, false, true]);
  } else {
    rooms.push({ name: 'Palm grove', rect: [-half, -18, edge, -11], floor: 'pitchgrass', small: true });
    for (const d of [2, 5.5, 9, 12.5, 16]) items.push(['tree', -half + d, d % 2 ? -16 : -13]);
  }
  rooms.push({ name: `${T.name} street`, rect: [-half, 1, half, 6], floor: 'road', lamp: false }, { name: T.lane.name, rect: [edge, -11, end, -6], floor: T.lane.floor, lamp: false },
    { name: 'Main road', rect: [-half, 11, half, 18], floor: 'highway', lamp: false });
  items.push(...T.lane.items(edge));
  stations.push(...T.lane.stations(edge).map(([id, label, pattern, sx, sz]) => ({ id, label, pattern, at: [sx, sz] })));
  people.push(...T.lane.people(edge));
  // The club: a big building at the back of its own forecourt, with a car park across the street.
  const mid = end + CLUB_W / 2;
  walls.push([end, -18, end, -8], [end, -8, end, 1, [[-1, 4]], 0.7], [end, 6, end, 11, [[8, 3]], 0.7]);
  rooms.push({ name: club.name, rect: [end, -8, half, 1], floor: 'pavers', lamp: false }, { name: `${club.name} car park`, rect: [end, 6, half, 11], floor: 'asphalt', lamp: false, small: true });
  items.push(['clubfront', mid, -13, 0, 'clubdoor'], ['car:gwagon:black', end + 2.4, -4.6, 0], ['car:venza:white', half - 2.4, -4.6, 0], ['palmpot', mid - 4.4, -.2], ['palmpot', mid + 4.4, -.2],
    ['car:muscle:red', end + 5.5, 8.6, 0], ['car:corolla:silver', end + 9, 8.6, 0], ['car:gwagon:white', end + 14.5, 8.6, 0], ['streetlight', end + 17.5, 10.6, 180]);
  stations.push({ id: 'clubdoor', label: `${club.name} door`, pattern: `^Enter ${club.name}`, at: [mid, -6.4] });
  people.push([mid + 1.7, -7.0, 0, 'stand', 'bouncer', 'clubline'], [mid - 1.7, -7.0, 0, 'stand', 'bouncer', 'clubline'], ...[0, 1, 2, 3].map((i) => [mid - 3 - i * .8, -5.9, 90, 'stand', 'clubber', 'clubline']));
  // Across the main road: bus stop, POS stand and roadside food.
  const stop = entrance;
  items.push(['seats', stop + 5, 17.5, 180, 'busstop'], ['pos', stop - 3.6, 17.5, 180, 'posjob'], ['suya', stop - 7.4, 17.5, 180, 'roadside'], ['kiosk', stop + 9.4, 17.3, 180]);
  stations.push({ id: 'busstop', label: 'Bus stop', pattern: '^Bus stop', at: [stop + 5, 16.95] }, { id: 'posjob', label: 'POS stand', pattern: '^POS stand', at: [stop - 3.6, 16.8] }, { id: 'roadside', label: 'Roadside food', pattern: '^Roadside', at: [stop - 7.4, 16.8] });
  people.push([stop + 4.4, 17.5, 180, 'sit', 'student', 'phone'], [stop + 5.6, 17.5, 180, 'sit', 'student', 'chat'], [stop - 2.4, 17.5, 180, 'stand', 'seller'], [stop - 6.1, 17.5, 180, 'stand', 'seller', 'cook']);
  for (let d = -half + 3; d < half - 2; d += 9) { if (Math.abs(d - stop) > 1.6) items.push(['streetlight', d, 11.3]); }
  signs.push([`Welcome to ${T.name}`, -half + 5, 17.6, 5, true, true]);
  // Pedestrians on the kerbs, in the lane and beside the main road.
  const strollers = [];
  for (const [z, x1, n] of [[1.42, -half + 1, T.crowd], [5.58, -half + 1, T.crowd], [-10.55, edge + 1, T.crowd - 1], [11.95, -half + 1, T.crowd - 1]]) for (let i = 0; i < n; i++)
    strollers.push({ z, x1: x1 + i * 0.4, x2: (z < 0 ? end : half) - 1 - i * 0.4, speed: 0.75 + ((i * 7 + Math.abs(z)) % 5) * 0.1, at: (i + 0.3) * 2 * (half - x1) / n });
  const kinds = T.w > 50 ? [['car', 'bus', 'taxi', 'car', 'okada', 'car'], ['taxi', 'car', 'okada', 'bus', 'car', 'keke']] : [['car', 'bus', 'taxi', 'okada'], ['taxi', 'car', 'keke', 'car']];
  const traffic = [{ z: 15.3, dir: 1, kinds: kinds[0], stop: stop + 5 }, { z: 13.5, dir: -1, kinds: kinds[1], stop: stop + 2 },
    { z: 4.4, dir: 1, kinds: T.w > 50 ? ['keke', 'okada', 'keke'] : ['keke', 'okada'], slow: 0.75 }, { z: 2.7, dir: -1, kinds: T.w > 50 ? ['okada', 'keke', 'okada'] : ['okada', 'keke'], slow: 0.75 }];
  const gaps = { front: [[0, T.w]], left: [...(house ? [[-5, 12]] : []), [3.5, 5], [14.5, 7]], right: [[3.5, 5], [14.5, 7]] };
  // Roads carry on past the edge of town so nothing appears out of thin air.
  const outside = [-1, 1].flatMap((s) => [[4.4, 'road', 1, 6], [0, 'highway', 11, 18]].map(([, floor, z1, z2]) => ({ rect: s < 0 ? [-half - 28, z1, -half, z2] : [half, z1, half + 28, z2], floor })));
  signs.push([T.lane.name, edge + 1, -6, 2, false, true]);
  const plan = { name: T.name, entrance, start: { x: entrance, z: 11.9 }, outdoor: true, town: T.name, w: T.w, d: TOWN_D, shift: [ox, oz], clubAt: { id: club.id, x: mid, z: -13, door: { x: mid, z: -6.2 } }, floors: [{ name: T.name, w: T.w, d: TOWN_D, rooms, walls, items, stations, people, signs, strollers, traffic, gaps, outside }] };
  // Upstairs in a house: the same plot, with nothing around it.
  for (const up of lodge.floors.slice(1)) plan.floors.push({ name: up.name, w: T.w, d: TOWN_D, items: up.items.map((i) => [i[0], i[1] + ox, i[2] + oz, ...i.slice(3)]), people: up.people.map((p) => [p[0] + ox, p[1] + oz, ...p.slice(2)]),
    rooms: up.rooms.map((r) => ({ ...r, plot: true, rect: [r.rect[0] + ox, r.rect[1] + oz, r.rect[2] + ox, r.rect[3] + oz] })), stations: up.stations.map((s) => ({ ...s, at: [s.at[0] + ox, s.at[1] + oz] })),
    walls: up.walls.map(([x1, z1, x2, z2, doors = [], h]) => [x1 + ox, z1 + oz, x2 + ox, z2 + oz, doors.map(([c, w]) => [c + (z1 === z2 ? ox : oz), w]), h]),
    gaps: { front: [[0, T.w]], back: [[0, T.w]], left: [[0, TOWN_D]], right: [[0, TOWN_D]] } });
  plan.gate = { x: ox + lodge.entrance, z: 0.1 };
  if (lodge.landing) plan.landing = { x: lodge.landing[0] + ox, z: lodge.landing[1] + oz };
  cache.set(key, plan);
  return plan;
}
