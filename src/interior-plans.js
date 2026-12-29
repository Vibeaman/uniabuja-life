// Stylized game floor plans, not surveyed university interiors.
// Units are metres. Every building is 18 m wide (x -9..9) and 12 m deep (z -6..6);
// the entrance is on the front wall (z = +6). Front rooms sit at z 0..6, a corridor
// at z -2..0 and back rooms at z -6..-2. Furniture is [kind, x, z, rotationDeg, stationId].
// Rotation 0 means the item faces +z (towards the entrance / camera).

import { CLUBS, CLUB_IDS, clubPlan } from './clubs.js';
import { furnitureById, ROOM_CATEGORIES } from './rooms.js';
import { GEAR_SIZES, thingById } from './decor-catalog.js';
import { townPlan } from './towns.js';
import { justHome } from './my-home.js';
import { withYard } from './hostel-yard.js';
import { EXTRA_BED, GUEST_BEDS, HOUSE_PLANS, SOLO_LAYOUTS } from './house-plans.js';

export const W = 18, D = 12, WALL = 0.16, CELL = 0.5, RADIUS = 0.25;
// A floor can be bigger than a normal building (the off-campus streets): set `w` and `d` on it.
const PLAN_W = W, PLAN_D = D;

// Footprint [width along x, depth along z] at rotation 0, and whether it blocks walking.
export const FOOTPRINTS = {
  bunk: [1.0, 2.0], bed: [1.0, 2.0], hbed: [1.0, 2.0], wardrobe: [1.0, 0.6], locker: [0.5, 0.5],
  readtable: [1.2, 0.7], chair: [0.5, 0.5, false], sofa: [2.0, 0.9], armchair: [0.9, 0.9], coffeetable: [1.2, 0.6],
  tv: [1.6, 0.5], rug: [2.4, 1.6, false], counter: [2.0, 0.7], kcounter: [3.0, 0.7], fridge: [0.8, 0.7],
  drinks: [0.8, 0.7], sink: [1.2, 0.5], wc: [1.1, 1.3], shower: [1.1, 1.1], basins: [2.0, 0.5],
  watertank: [4.4, 3.0], tap: [0.5, 0.3], tapoff: [0.5, 0.3], drain: [12, 0.3, false], clothesline: [5.0, 0.2], ruwacart: [1.0, 1.9],
  bucket: [0.4, 0.4, false], notice: [1.6, 0.1, false], bench: [1.6, 0.5], water: [0.4, 0.4], plant: [0.5, 0.5],
  shelf: [2.4, 0.5], shelf2: [2.4, 0.8], longtable: [3.0, 2.2], carrel: [1.0, 1.3], pcdesk: [1.2, 1.2],
  copier: [0.9, 0.7], deskrow: [4.0, 0.9], lectern: [0.6, 0.6], board: [3.0, 0.1, false], screen: [2.4, 0.1, false],
  odesk: [1.6, 1.3], filing: [0.6, 0.5], dtable: [1.2, 1.2], serve: [4.0, 0.8], stove: [1.6, 0.9], prep: [2.0, 0.8],
  tabletennis: [2.7, 1.5], conftable: [4.4, 2.0], ballot: [0.6, 0.6], couch: [0.7, 1.9], curtain: [0.1, 1.8, false],
  medshelf: [2.0, 0.5], seats: [2.4, 0.6], podium: [1.2, 0.8], flag: [0.4, 0.4], gametable: [1.0, 1.0],
  turnstile: [0.8, 0.4, false], cylinder: [0.4, 0.4], studio: [2.0, 1.2], banner: [2.4, 0.1, false],
  stairs: [1.8, 3.6], stairsdown: [1.8, 3.6],
  // Lodge compound, sports complex, gate and keke park.
  pump: [0.8, 0.6], parkedcar: [1.7, 3.6], parkedbus: [1.9, 4.6], tyres: [1.2, 1.2], clothesrail: [2.0, 0.6], rope: [1.6, 0.3], streetlight: [0.3, 0.3], car: [1.6, 3.6, false], taxi: [1.6, 3.6, false], bus: [1.8, 4.6, false], okada: [0.7, 1.7, false],
  generator: [0.9, 0.6], blockpile: [1.8, 1.0], kerosene: [1.2, 0.6], drum: [0.7, 0.7], stall: [2.4, 1.4], kiosk: [2.4, 1.4], mstall: [2.2, 1.2], booth: [1.2, 1.2],
  keke: [1.4, 2.2], tree: [0.8, 0.8], goal: [2.6, 0.9], stands: [5.0, 1.8], ball: [0.3, 0.3, false], cone: [0.3, 0.3, false],
  clubbar: [7.0, 0.8], bottlewall: [7.0, 0.4], barstool: [0.4, 0.4, false], djbooth: [2.6, 0.9], speaker: [1.0, 0.8], hightable: [0.7, 0.7], vipsofa: [2.6, 1.0], viptable: [1.4, 0.7], photowall: [2.6, 0.1, false], spraymat: [2.0, 0.8, false], dancefloor: [6, 6, false], ropepost: [1.4, 0.3], firebowl: [1.2, 1.2],
  clubfront: [18.0, 9.4], palmpot: [0.7, 0.7],
  snooker: [3.0, 1.6], stage: [5.0, 2.0], mat: [0.7, 1.2, false], mihrab: [2.0, 0.4], minbar: [0.9, 1.6], wudu: [2.4, 0.8], shoerack: [1.4, 0.35], lattice: [2.2, 0.12], barrier: [3.0, 0.3, false], suya: [1.6, 0.8], pos: [1.4, 0.8], gatepost: [0.6, 0.6], booth2: [2.0, 1.6], fan: [0.5, 0.5],
};
// Footprints for the player's own room furniture from rooms.js, by furniture kind.
const OWN_SIZES = { bed: [1.35, 2.3], desk: [1.4, 0.7], seat: [0.6, 0.6], rug: [1.7, 1.35, false], light: [0.4, 0.4], plant: [0.45, 0.45], shelf: [1.1, 0.42], decor: [1.1, 0.1, false] };
export function sizeOf(kind) {
  if (kind === 'own:armchair') return [0.9, 0.6];
  if (kind.startsWith('car:')) return [1.75, 4.2];
  if (kind.startsWith('art:')) return [1.1, 0.1, false];
  if (kind.startsWith('x:')) return thingById(kind.slice(2))?.size || [0.5, 0.5, false];
  if (kind.startsWith('g:')) return GEAR_SIZES[kind.slice(2)] || [0.4, 0.4];
  if (kind.startsWith('own:')) return OWN_SIZES[furnitureById(kind.slice(4))?.kind] || [0.5, 0.5, false];
  return FOOTPRINTS[kind];
}

const STAIRS = [7.6, -4.0], LANDING = [7.6, -1.0];
const stairsUp = () => ['stairs', ...STAIRS, 0, 'stairs'];
const stairsDown = () => ['stairsdown', ...STAIRS, 0, 'stairs'];
const corridor = (x1 = -9) => ({ name: 'Corridor', rect: [x1, -2, 9, 0], floor: 'terrazzo', small: true });
const stairRoom = () => ({ name: 'Stairs', rect: [3, -6, 9, -2], floor: 'terrazzo', small: true });

// Room furniture templates. A front bedroom spans [x1,0,x2,6] with its door at x1+3 on z = 0.
function frontBedroom(x1, x2, station) {
  const items = [
    ['bunk', x1 + 0.6, 4.9, 0, station], ['bunk', x1 + 1.75, 4.9, 0, station],
    ['readtable', x2 - 1.0, 5.55, 180, station && 'read'], ['chair', x2 - 1.3, 4.85, 180], ['chair', x2 - 0.7, 4.85, 180],
    ['wardrobe', x2 - 0.6, 1.2, 270], ['wardrobe', x2 - 0.6, 2.8, 270],
    ['locker', x1 + 0.35, 0.4], ['locker', x1 + 0.9, 0.4], ['rug', x1 + 3, 2.9], ['bucket', x1 + 2.6, 5.7],
  ];
  return items;
}
// The player's own room: a 6 m x 6 m front room with its door in the middle of the z1 wall.
// One roommate bunk and storage are fixed; the furniture bought in My Room goes in these
// slots, which change with the chosen layout. Local coordinates, [x, z, rotation].
export const OWN_LAYOUTS = {
  cosy: { bed: [2.05, 4.8, 0], desk: [5.0, 5.55, 180], seat: [5.0, 4.8, 180], rug: [3.0, 2.6, 0], light: [3.55, 5.65, 0], plant: [0.4, 1.4, 0], shelf: [5.75, 3.3, 270], decor: [2.55, 2.5, 90], bedAt: [1.2, 3.3], readAt: [4.25, 4.8] },
  study: { bed: [2.05, 4.8, 0], desk: [5.6, 3.6, 270], seat: [4.95, 3.6, 270], rug: [3.2, 2.4, 0], light: [5.6, 5.5, 0], plant: [0.4, 1.4, 0], shelf: [4.3, 5.75, 180], decor: [2.55, 2.5, 90], bedAt: [1.2, 3.3], readAt: [4.95, 2.85] },
  open: { bed: [2.3, 5.25, 90], desk: [5.0, 5.55, 180], seat: [5.0, 4.8, 180], rug: [3.0, 2.0, 0], light: [3.9, 5.65, 0], plant: [4.6, 0.4, 0], shelf: [5.75, 3.3, 270], decor: [2.55, 2.5, 90], bedAt: [2.3, 4.15], readAt: [4.25, 4.8] },
};
// Hostel rooms are bigger than the 6 m by 6 m the layouts were drawn for. What stands by the far walls stays by them.
export const HOSTEL_GROW = [2.5, 2];
export const stretch = (x, z, [gx, gz]) => [x > 3 ? x + gx : x, z > 2.7 ? z + gz : z];
const STARTER_ROOM = { layout: 'cosy', wall: 'cream', equipped: { bed: 'mattress', desk: 'starterdesk', seat: 'plasticchair' } };
export function ownRoomItems(x1, z1, room = STARTER_ROOM, ids = { bed: 'bed', read: 'read' }, solo = false, grow = [0, 0]) {
  const set = solo ? SOLO_LAYOUTS : OWN_LAYOUTS, L = set[room.layout] || set.cosy, at = (x, z) => { const [a, b] = stretch(x, z, grow); return [x1 + a, z1 + b]; };
  const items = solo ? [['wardrobe', ...at(5.4, 0.42), 0, null, 'own'], ['bucket', ...at(0.4, 0.5), 0, null, 'own']] : [['bunk', ...at(0.6, 4.9), 0, null, 'own'], ['locker', ...at(0.35, 0.4), 0, null, 'own'], ['locker', ...at(0.9, 0.4), 0, null, 'own'], ['wardrobe', ...at(5.4, 0.4), 0, null, 'own']];
  for (const [kind] of ROOM_CATEGORIES) {
    const id = room.equipped?.[kind]; if (!id || !furnitureById(id) || !L[kind]) continue;
    const [x, z, r] = L[kind];
    // Wall art is listed by where it touches the wall, not by the middle of its old model.
    const a = r * Math.PI / 180, back = kind === 'decor' ? 2.41 : 0;
    items.push([`${back ? 'art' : 'own'}:${id}`, ...at(x - back * Math.sin(a), z - back * Math.cos(a)), r, kind === 'bed' ? ids.bed : kind === 'desk' || kind === 'seat' ? ids.read : null, 'own', kind]);
  }
  return items;
}
function ownStations(x1, z1, room, ids, labels, solo = false, grow = [0, 0]) {
  const set = solo ? SOLO_LAYOUTS : OWN_LAYOUTS, L = set[room?.layout] || set.cosy;
  const at = ([x, z]) => { const [a, b] = stretch(x, z, grow); return [x1 + a, z1 + b]; };
  return [
    { id: ids.bed, label: labels.bed, pattern: labels.bedPattern, at: at(L.bedAt), own: true },
    { id: ids.read, label: 'Reading table', pattern: '\\bRead|Plug in', at: at(L.readAt), own: true },
  ];
}
// The same, for a hostel's bigger rooms: front row, z 1.5 to 9.5, door in the middle.
function hallBedroom(x1, x2, station) {
  return [
    ['bunk', x1 + 0.6, 8.4, 0, station], ['bunk', x1 + 1.75, 8.4, 0, station], ['bunk', x1 + 0.6, 5.6, 0, station],
    ['readtable', x2 - 1.0, 9.05, 180, station], ['chair', x2 - 1.3, 8.35, 180], ['chair', x2 - 0.7, 8.35, 180],
    ['wardrobe', x2 - 0.6, 3.2, 270], ['wardrobe', x2 - 0.6, 5.0, 270],
    ['locker', x1 + 0.35, 1.9], ['locker', x1 + 0.9, 1.9], ['rug', (x1 + x2) / 2, 5.4], ['bucket', x1 + 2.7, 9.2],
  ];
}
function backBedroom(x1, x2) {
  return [
    ['bunk', x1 + 0.6, -4.9, 180], ['bunk', x1 + 1.75, -4.9, 180],
    ['readtable', x2 - 1.0, -5.55, 0], ['chair', x2 - 1.3, -4.85, 0], ['chair', x2 - 0.7, -4.85, 0],
    ['wardrobe', x2 - 0.35 - 0.25, -3.0, 270], ['rug', x1 + 3.2, -3.4],
  ];
}
function office(x1, x2, station) {
  const xc = (x1 + x2) / 2;
  return [
    ['odesk', xc, 4.4, 180, station], ['shelf', xc, 5.7, 180], ['chair', xc - 0.45, 3.2, 0], ['chair', xc + 0.45, 3.2, 0],
    ['filing', x2 - 0.4, 0.4, 270], ['plant', x1 + 0.4, 0.45], ['rug', xc, 3.4],
  ];
}
const toiletRow = (xs) => xs.map((x) => ['wc', x, -5.27]);
const showerRow = (xs) => xs.map((x) => ['shower', x, -5.37]);

export const PLANS = {
  // Every campus hostel: 26 m by 19 m, with a wide corridor down the middle and rooms off it on both sides.
  hostel: {
    name: 'Hostel', entrance: 0, w: 26, d: 19,
    floors: [
      {
        name: 'Ground floor', w: 26, d: 19,
        rooms: [
          { name: 'Common room', rect: [-13, 1.5, -4.5, 9.5], floor: 'checker' },
          { name: 'Lobby', rect: [-4.5, 1.5, 4.5, 9.5], floor: 'terrazzo' },
          { name: 'Kitchen', rect: [4.5, 1.5, 13, 9.5], floor: 'tile' },
          { name: 'Corridor', rect: [-13, -2, 13, 1.5], floor: 'terrazzo', small: true },
          { name: 'Toilets', rect: [-13, -9.5, -4.5, -2], floor: 'blue' },
          { name: 'Showers', rect: [-4.5, -9.5, 4.5, -2], floor: 'blue' },
          { name: 'Stairs', rect: [4.5, -9.5, 13, -2], floor: 'terrazzo', small: true },
        ],
        walls: [[-13, 1.5, 13, 1.5, [[0, 2.2]]], [-4.5, 1.5, -4.5, 9.5, [[5.2, 1.8]]], [4.5, 1.5, 4.5, 9.5, [[5.2, 1.8]]],
          [-13, -2, 4.5, -2, [[-8.75, 1.8], [0, 1.8]]], [-4.5, -9.5, -4.5, -2], [4.5, -9.5, 4.5, -2]],
        items: [
          ['tv', -9.5, 1.85, 0, 'gist'], ['sofa', -9.5, 5.6, 180, 'gist'], ['coffeetable', -9.5, 4.0], ['rug', -9.5, 4.4], ['armchair', -12.3, 4.0, 90, 'gist'],
          ['gametable', -7.0, 8.2], ['bench', -11.0, 9.05, 180], ['plant', -12.6, 9.1], ['notice', -8.6, 9.42, 180],
          ['counter', -2.9, 3.0, 0, 'shop'], ['notice', 2.6, 1.62], ['water', 4.0, 1.95], ['bench', -3.0, 9.05, 180], ['bench', 3.0, 9.05, 180],
          ['plant', 4.05, 7.9], ['plant', -4.05, 7.9],
          ['kcounter', 12.55, 4.8, 270, 'cook'], ['fridge', 12.5, 8.4, 270, 'cook'], ['sink', 7.5, 1.85], ['dtable', 8.0, 5.6, 0, 'cook'], ['dtable', 8.0, 8.3, 0, 'cook'], ['cylinder', 12.6, 2.0],
          ['plant', -12.6, -1.5], ['plant', 12.6, 1.0], ['notice', -2.6, 1.38, 180],
          ...[-12.35, -11.15, -9.95, -8.75].map((x) => ['wc', x, -8.77, 0, 'toilet']), ['basins', -4.85, -6.0, 270, 'toilet'],
          ...[-3.8, -2.6, -1.4, -0.2].map((x) => ['shower', x, -8.87, 0, 'shower']), ['bench', 4.1, -5.5, 270], ['bucket', 2.4, -8.9], ['bucket', 3.4, -8.9],
          stairsUp(),
        ],
        stations: [
          { id: 'gist', label: 'Common room', pattern: 'Gist|Ludo|chess|Whot|jam session|Campaign|Nollywood', at: [-7.4, 5.4] },
          { id: 'shop', label: 'Hostel shop', pattern: 'Buy noodles', at: [-2.9, 3.9] },
          { id: 'cook', label: 'Kitchen', pattern: 'Cook|Soak garri|Eat from your pot', at: [11.4, 3.7] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [-8.0, -5.2] },
          { id: 'shower', label: 'Showers', pattern: 'bath', at: [0, -5.6] },
        ],
        people: [[-9.95, 5.52, 180, 'sit'], [-12.3, 4.0, 90, 'sit'], [-2.9, 2.35, 0, 'stand', 'porter'], [11.6, 5.6, 90, 'stand', 'cook'], [-7.0, 7.55, 0, 'sit'], [1.4, -0.3, 90, 'walk']],
      },
      {
        name: 'First floor', w: 26, d: 19,
        rooms: [
          { name: 'Room 101', rect: [-13, 1.5, -4.5, 9.5], floor: 'wood', own: true },
          { name: 'Room 102', rect: [-4.5, 1.5, 4.5, 9.5], floor: 'checker' },
          { name: 'Room 103', rect: [4.5, 1.5, 13, 9.5], floor: 'wood' },
          { name: 'Corridor', rect: [-13, -2, 13, 1.5], floor: 'terrazzo', small: true },
          { name: 'Room 104', rect: [-13, -9.5, -4.5, -2], floor: 'checker' },
          { name: 'Bathroom', rect: [-4.5, -9.5, 4.5, -2], floor: 'blue' },
          { name: 'Stairs', rect: [4.5, -9.5, 13, -2], floor: 'terrazzo', small: true },
        ],
        walls: [[-13, 1.5, 13, 1.5, [[-8.75, 1.8], [0, 1.8], [8.75, 1.8]]], [-4.5, 1.5, -4.5, 9.5], [4.5, 1.5, 4.5, 9.5],
          [-13, -2, 4.5, -2, [[-8.75, 1.8], [0, 1.8]]], [-4.5, -9.5, -4.5, -2], [4.5, -9.5, 4.5, -2]],
        items: [
          ...ownRoomItems(-13, 1.5, undefined, undefined, false, HOSTEL_GROW), ...hallBedroom(-4.5, 4.5, 'roommates'), ...hallBedroom(4.5, 13),
          ['bunk', -12.4, -8.4, 180], ['bunk', -11.25, -8.4, 180], ['readtable', -5.5, -9.05, 0], ['chair', -5.8, -8.35, 0], ['chair', -5.2, -8.35, 0],
          ['wardrobe', -5.1, -4.4, 270], ['rug', -8.75, -5.6],
          ...[-3.8, -2.6].map((x) => ['wc', x, -8.77, 0, 'bath']), ...[0.2, 1.4, 2.6].map((x) => ['shower', x, -8.87, 0, 'bath']), ['basins', 4.15, -5.0, 270, 'bath'],
          ['plant', -12.6, -1.5], ['plant', 12.6, 1.0], stairsDown(),
        ],
        stations: [
          ...ownStations(-13, 1.5, null, { bed: 'bed', read: 'read' }, { bed: 'Your bed', bedPattern: 'Sleep|nap' }, false, HOSTEL_GROW),
          { id: 'roommates', label: 'Room 102 · roommates', pattern: 'Gist|Ludo|chess|Whot|jam session', at: [0, 4.6] },
          { id: 'bath', label: 'Upstairs bathroom', pattern: 'bath|toilet', at: [0, -5.6] },
        ],
        people: [[3.2, 8.2, 0, 'sit'], [-0.9, 5.4, 90, 'stand'], [8.4, 5.6, 180, 'stand'], [-10.0, -5.0, 0, 'stand']],
      },
    ],
  },

  faculty: {
    name: 'Faculty', entrance: 2.5,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Lecture hall', rect: [-9, -6, 0, 6], floor: 'wood' },
          { name: 'Lobby', rect: [0, 0, 5, 6], floor: 'terrazzo' },
          { name: 'Department office', rect: [5, 0, 9, 6], floor: 'tile' },
          corridor(0),
          { name: 'Toilets', rect: [0, -6, 5, -2], floor: 'blue' },
          { name: 'Stairs', rect: [5, -6, 9, -2], floor: 'terrazzo', small: true },
        ],
        walls: [[0, -6, 0, 6, [[-1, 1.4], [3, 1.4]]], [0, 0, 9, 0, [[2.5, 1.6]]], [5, 0, 5, 6, [[3, 1.4]]], [0, -2, 5, -2, [[2.5, 1.4]]], [5, -6, 5, -2]],
        items: [
          ['board', -8.9, -2.4, 90, 'lecture'], ['screen', -8.9, 2.4, 90, 'lecture'], ['lectern', -7.7, -0.2, 90, 'lecture'],
          ...[-5.8, -4.5, -3.2, -1.9].flatMap((x) => [['deskrow', x, -3.7, 270, 'lecture'], ['deskrow', x, 3.7, 270, 'lecture']]),
          ['notice', 4.9, 1.2, 270], ['bench', 0.4, 4.6, 90], ['counter', 3.9, 1.0], ['plant', 0.4, 0.4], ['plant', 4.6, 5.6],
          ['odesk', 7.6, 4.6, 180], ['filing', 8.65, 0.5, 270], ['filing', 8.65, 1.1, 270], ['shelf', 8.7, 2.6, 270], ['chair', 7.3, 3.2], ['water', 5.4, 0.4],
          ...toiletRow([0.65, 1.85, 3.05]).map((i) => [...i, 0, 'toilet']), ['basins', 4.65, -3.9, 270, 'toilet'],
          stairsUp(),
        ],
        stations: [
          { id: 'lecture', label: 'Lecture hall', pattern: 'Attend|Campaign', at: [-6.6, 0] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [2.0, -3.6] },
        ],
        people: [[-7.7, 0.4, 90, 'stand', 'lecturer'], [-4.25, -3.2, 270, 'sit'], [-2.95, 3.0, 270, 'sit'], [-5.55, 4.2, 270, 'sit'], [-1.65, -4.4, 270, 'sit'], [7.6, 5.1, 180, 'sit', 'clerk'], [2.3, 3.4, 0, 'stand']],
      },
      {
        name: 'First floor',
        rooms: [
          { name: "Lecturer's office", rect: [-9, 0, -3, 6], floor: 'wood' },
          { name: 'Lecturer office', rect: [-3, 0, 3, 6], floor: 'carpet' },
          { name: 'HOD office', rect: [3, 0, 9, 6], floor: 'red' },
          corridor(),
          { name: 'CBT computer lab', rect: [-9, -6, 0, -2], floor: 'tile' },
          { name: 'Toilets', rect: [0, -6, 5, -2], floor: 'blue' },
          { name: 'Stairs', rect: [5, -6, 9, -2], floor: 'terrazzo', small: true },
        ],
        walls: [[-9, 0, 9, 0, [[-6, 1.4], [0, 1.4], [6, 1.4]]], [-3, 0, -3, 6], [3, 0, 3, 6], [-9, -2, 5, -2, [[-4.5, 1.4], [2.5, 1.4]]], [0, -6, 0, -2], [5, -6, 5, -2]],
        items: [
          ...office(-9, -3, 'lecturer'), ...office(-3, 3), ...office(3, 9), ['flag', 8.5, 5.5],
          ...[-8.3, -7.0, -5.7, -3.3, -2.0, -0.7].map((x) => ['pcdesk', x, -5.3, 180, 'cbt']), ['board', -8.9, -3.6, 90],
          ...toiletRow([0.65, 1.85, 3.05]).map((i) => [...i, 0, 'toilet']), ['basins', 4.65, -3.9, 270, 'toilet'],
          stairsDown(),
        ],
        stations: [
          { id: 'lecturer', label: "Lecturer's office", pattern: 'lecturer|lab|shift', at: [-6, 2.4] },
          { id: 'cbt', label: 'CBT lab', pattern: 'Write test', at: [-4.5, -3.3] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [2.0, -3.6] },
        ],
        people: [[-6, 4.95, 180, 'sit', 'lecturer'], [0, 4.95, 180, 'sit', 'lecturer'], [6, 4.95, 180, 'sit', 'lecturer'], [-7.0, -4.75, 180, 'sit'], [-2.0, -4.75, 180, 'sit'], [-3.3, -4.75, 180, 'sit']],
      },
    ],
  },

  library: {
    name: 'Library', entrance: 0.5,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Reading hall', rect: [-9, -6, -2, 6], floor: 'wood' },
          { name: 'Lobby & loans desk', rect: [-2, 0, 3, 6], floor: 'terrazzo' },
          { name: 'Photocopy centre', rect: [3, 0, 9, 6], floor: 'tile' },
          corridor(-2),
          { name: 'Toilets', rect: [-2, -6, 3, -2], floor: 'blue' },
          stairRoom(),
        ],
        walls: [[-2, -6, -2, 6, [[-1, 1.4], [3, 1.4]]], [-2, 0, 9, 0, [[0.5, 1.6]]], [3, 0, 3, 6, [[3, 1.4]]], [-2, -2, 3, -2, [[0.5, 1.4]]], [3, -6, 3, -2]],
        items: [
          ...[-4.5, -1.6, 1.6, 4.5].map((z) => ['shelf', -8.7, z, 90, 'reading']),
          ['shelf', -5.2, 5.7, 180, 'reading'], ['shelf', -5.2, -5.7, 0, 'reading'],
          ['longtable', -5.0, -2.6, 0, 'reading'], ['longtable', -5.0, 1.0, 0, 'reading'], ['plant', -2.4, -5.6], ['plant', -2.4, 5.6],
          ['counter', 1.9, 1.0, 0, 'loans'], ['turnstile', 0.5, 4.3], ['locker', -1.65, 4.6], ['locker', -1.65, 5.15], ['plant', 2.6, 5.6], ['notice', -1.9, 1.6, 90],
          ['copier', 5.0, 5.55, 180, 'copy'], ['copier', 6.2, 5.55, 180, 'copy'], ['counter', 7.0, 2.4, 180, 'copy'], ['shelf', 8.7, 4.4, 270], ['seats', 4.3, 0.4],
          ...toiletRow([-1.35, -0.15]).map((i) => [...i, 0, 'toilet']), ['wc', 1.05, -5.27, 0, 'toilet'], ['basins', 2.65, -3.9, 270, 'toilet'],
          stairsUp(),
        ],
        stations: [
          { id: 'reading', label: 'Reading hall', pattern: 'Attend|Group study', at: [-3.0, -0.8] },
          { id: 'copy', label: 'Photocopy centre', pattern: 'Photocopy', at: [7.0, 1.5] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [0.5, -3.4] },
        ],
        people: [[-5.6, -1.9, 180, 'sit'], [-4.4, -3.3, 0, 'sit'], [-5.6, 1.7, 180, 'sit'], [-4.4, 0.3, 0, 'sit'], [1.9, 0.35, 0, 'stand', 'librarian'], [7.0, 3.1, 180, 'stand', 'clerk'], [-8.0, 3.0, 270, 'stand', 'librarian']],
      },
      {
        name: 'First floor',
        rooms: [
          { name: 'Book stacks', rect: [-9, 0, 3, 6], floor: 'carpet' },
          { name: 'E-library', rect: [3, 0, 9, 6], floor: 'tile' },
          corridor(),
          { name: 'Quiet study carrels', rect: [-9, -6, 3, -2], floor: 'wood' },
          stairRoom(),
        ],
        walls: [[-9, 0, 9, 0, [[-2.5, 1.4], [6, 1.4]]], [3, 0, 3, 6], [-9, -2, 3, -2, [[-3, 1.4]]], [3, -6, 3, -2]],
        items: [
          ...[-7.5, -5.5, -3.5, -1.5, 0.5].map((x) => ['shelf2', x, 3.4, 90, 'stacks']),
          ...[-7.5, -5.0, -2.5, 0.0].map((x) => ['shelf', x, 5.7, 180, 'stacks']), ['pcdesk', 2.0, 1.0, 180], ['plant', -8.6, 0.45],
          ...[3.9, 5.2, 6.5, 7.8].flatMap((x) => [['pcdesk', x, 5.3, 0, 'elib'], ['pcdesk', x, 2.8, 0, 'elib']]),
          ...[-8.4, -7.3, -6.2, -5.1, -4.0, -2.0, -0.9, 0.2, 1.3, 2.4].map((x) => ['carrel', x, -5.25, 0, 'carrels']),
          ['plant', -8.6, -1.0], stairsDown(),
        ],
        stations: [
          { id: 'stacks', label: 'Book stacks', pattern: 'Study alone', at: [-2.5, 1.2] },
          { id: 'elib', label: 'E-library', pattern: 'Study|coding|article|shift|Campaign', at: [6, 1.4] },
          { id: 'carrels', label: 'Quiet carrels', pattern: 'Study alone', at: [-3, -3.4] },
        ],
        people: [[-4.5, 2.6, 270, 'stand'], [5.2, 2.35, 0, 'sit'], [7.8, 2.35, 0, 'sit'], [-6.2, -4.75, 180, 'sit'], [0.2, -4.75, 180, 'sit'], [-2.0, -4.75, 180, 'sit']],
      },
    ],
  },

  // Adelabu Market: a plaza of small shops around an open courtyard.
  market: {
    name: 'Adelabu Market', entrance: 0,
    floors: [
      {
        name: 'Plaza',
        rooms: [
          { name: 'Phone repair', rect: [-9, -6, -5.4, -2], floor: 'tile' },
          { name: 'Jewellery', rect: [-5.4, -6, -1.8, -2], floor: 'red' },
          { name: 'Perfumes', rect: [-1.8, -6, 1.8, -2], floor: 'wood' },
          { name: 'Cyber café', rect: [1.8, -6, 5.4, -2], floor: 'blue' },
          { name: 'Toilets', rect: [5.4, -6, 9, -2], floor: 'tile' },
          { name: 'Buka restaurant', rect: [-9, 2, -4, 6], floor: 'checker' },
          { name: 'Provision shop', rect: [4, 2, 9, 6], floor: 'terrazzo' },
          { name: 'Courtyard', rect: [-9, -2, 9, 2], floor: 'cement' },
          { name: 'Mai shai corner', rect: [-4, 2, 4, 6], floor: 'cement', small: true },
        ],
        walls: [[-9, -2, 9, -2, [[-7.2, 1.4], [-3.6, 1.4], [0, 1.4], [3.6, 1.4], [7.2, 1.4]]], [-5.4, -6, -5.4, -2], [-1.8, -6, -1.8, -2], [1.8, -6, 1.8, -2], [5.4, -6, 5.4, -2],
          [-9, 2, -4, 2, [[-4.9, 1.4]]], [-4, 2, -4, 6, [[4.6, 1.4]]], [4, 2, 9, 2, [[4.9, 1.4]]], [4, 2, 4, 6, [[4.6, 1.4]]]],
        items: [
          ['counter', -7.2, -2.9, 0, 'phone'], ['shelf', -7.2, -5.6, 0], ['pcdesk', -8.3, -4.6, 90],
          ['counter', -3.6, -2.9, 0, 'jewel'], ['shelf2', -3.6, -5.45, 0],
          ['counter', 0, -2.9, 0, 'perfume'], ['shelf2', 0, -5.45, 0],
          ['pcdesk', 2.6, -4.8, 0, 'cyber'], ['pcdesk', 4.5, -4.8, 0, 'cyber'], ['copier', 4.9, -2.7, 0, 'cyber'],
          ...toiletRow([6.2, 8.2]).map((i) => [...i, 0, 'toilet']), ['basins', 8.65, -3.2, 270, 'toilet'],
          ['counter', -7.6, 2.6, 180, 'buka'], ['dtable', -7.6, 4.9, 0, 'buka'], ['dtable', -5.6, 4.9, 0, 'buka'],
          ['counter', 7.2, 2.6, 180, 'provision'], ['shelf', 8.6, 3.7, 270], ['drinks', 8.55, 5.35, 270], ['shelf', 5.3, 5.45, 0],
          ['kiosk', -2.4, 2.9, 0, 'maishai'], ['bench', 2.4, 2.9, 0, 'maishai'], ['suya', 2.8, 0.6, 0, 'corn'], ['pos', -2.8, 0.6, 0, 'corn'],
          ['plant', -8.6, -1.4], ['plant', 8.6, 1.4], ['banner', 0, 1.9, 180],
        ],
        stations: [
          { id: 'provision', label: 'Provision shop', pattern: 'Provision shop|ankara', at: [6.6, 3.7] },
          { id: 'maishai', label: 'Mai shai (indomie spot)', pattern: 'Mai shai', at: [-1.0, 3.9] },
          { id: 'buka', label: 'Buka restaurant', pattern: 'Buka', at: [-6.6, 3.7] },
          { id: 'phone', label: 'Phone repair', pattern: 'Phone repair', at: [-7.2, -1.6] },
          { id: 'jewel', label: 'Jewellery shop', pattern: 'Jewellery', at: [-3.6, -1.6] },
          { id: 'perfume', label: 'Perfume shop', pattern: 'Perfume', at: [0, -1.6] },
          { id: 'cyber', label: 'Cyber café', pattern: 'Cyber|cybercafé|Print', at: [3.6, -1.6] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [7.2, -1.6] },
          { id: 'corn', label: 'Courtyard vendors', pattern: 'corn|airtime', at: [0, 0.4] },
        ],
        people: [[-7.2, -3.8, 0, 'stand', 'seller'], [-3.6, -3.8, 0, 'stand', 'seller'], [0, -3.8, 0, 'stand', 'seller'], [2.6, -4.1, 180, 'sit'], [4.5, -4.1, 180, 'sit'],
          [-6.0, 2.65, 0, 'stand', 'cook'], [-7.6, 5.55, 180, 'sit'], [-5.6, 4.25, 0, 'sit'], [5.75, 2.65, 0, 'stand', 'seller'], [-2.4, 2.25, 0, 'stand', 'cook'],
          [2.0, 3.0, 180, 'sit'], [2.8, 3.0, 180, 'sit'], [2.8, 1.3, 180, 'stand', 'seller'], [-3.0, -0.6, 90, 'walk'], [5.0, 0.2, 270, 'walk'], [-6.8, 0.6, 90, 'walk']],
      },
    ],
  },

  cafeteria: {
    name: 'Cafeteria', entrance: 0,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Dining hall', rect: [-9, -2, 9, 6], floor: 'checker' },
          { name: 'Kitchen (staff only)', rect: [-9, -6, 3, -2], floor: 'tile' },
          { name: 'Toilets', rect: [3, -6, 9, -2], floor: 'blue' },
        ],
        walls: [[-9, -2, 9, -2, [[1.8, 1.4], [6, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['serve', -6.5, -1.4, 0, 'food'], ['serve', -2.3, -1.4, 0, 'food'], ['counter', 3.6, -1.45, 0, 'snack'], ['drinks', 8.5, -1.55, 0, 'snack'],
          ...[-7.2, -4.6, -2.0, 2.0, 4.6, 7.2].flatMap((x) => [['dtable', x, 1.4, 0, 'dine'], ['dtable', x, 4.3, 0, 'dine']]),
          ['plant', -8.6, 5.6], ['plant', 8.6, 5.6], ['water', -8.6, -0.5], ['notice', 0, -1.9, 0],
          ['kcounter', -7.3, -5.55], ['kcounter', -4.1, -5.55], ['stove', -1.2, -5.45], ['fridge', 1.4, -5.6], ['prep', -5.2, -3.5], ['cylinder', 2.5, -5.6],
          ...toiletRow([3.7, 4.9, 7.15, 8.35]).map((i) => [...i, 0, 'toilet']), ['basins', 8.65, -3.2, 270, 'toilet'],
        ],
        stations: [
          { id: 'food', label: 'Food counter', pattern: 'rice|Amala|cook in the kitchen|shift', at: [-4.4, -0.3] },
          { id: 'snack', label: 'Snack bar', pattern: 'Puff', at: [3.6, -0.4] },
          { id: 'dine', label: 'Dining tables', pattern: 'Hang out|Date|Campaign|rice|Amala|Puff', at: [-3.3, 2.8] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [6, -3.4] },
        ],
        people: [[-6.5, -2.1, 0, 'stand', 'cook'], [-2.3, -2.1, 0, 'stand', 'cook'], [-4.4, -3.0, 0, 'stand', 'cook'], [-1.2, -4.6, 180, 'stand', 'cook'],
          [-7.2, 0.75, 0, 'sit'], [-7.2, 2.05, 180, 'sit'], [2.0, 4.95, 180, 'sit'], [4.6, 0.75, 0, 'sit'], [4.6, 2.05, 180, 'sit'], [-2.0, 3.65, 0, 'sit'], [5.15, -1.35, 0, 'stand', 'seller']],
      },
    ],
  },

  health: {
    name: 'Health centre', entrance: 0,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Consulting room', rect: [-9, 0, -4, 6], floor: 'tile' },
          { name: 'Waiting area', rect: [-4, 0, 4, 6], floor: 'terrazzo' },
          { name: 'Pharmacy', rect: [4, 0, 9, 6], floor: 'tile' },
          corridor(),
          { name: 'Ward', rect: [-9, -6, 3, -2], floor: 'blue' },
          { name: 'Toilet', rect: [3, -6, 9, -2], floor: 'blue' },
        ],
        walls: [[-4, 0, -4, 6, [[3, 1.4]]], [4, 0, 4, 6, [[3, 1.4]]], [-9, 0, 9, 0, [[0, 1.6]]], [-9, -2, 9, -2, [[-3, 1.4], [6, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['seats', -2.2, 4.6, 180], ['seats', 2.2, 4.6, 180], ['counter', 2.3, 1.2], ['water', -3.6, 0.4], ['notice', 0, 5.92, 180], ['plant', 3.6, 5.6], ['plant', -3.6, 5.6],
          ['odesk', -7.8, 3.0, 90, 'consult'], ['couch', -6.5, 5.5, 90, 'consult'], ['curtain', -5.4, 4.6, 0], ['chair', -6.6, 3.0, 270], ['medshelf', -6.5, 0.3, 0], ['plant', -8.6, 0.45],
          ['medshelf', 8.7, 1.6, 270, 'pharmacy'], ['medshelf', 8.7, 4.2, 270, 'pharmacy'], ['counter', 6.6, 3.0, 270, 'pharmacy'],
          ...[-8.2, -6.5, -4.8, -1.2, 0.6, 2.3].map((x) => ['hbed', x, -4.9, 0, 'ward']), ['curtain', -7.35, -4.9, 0], ['curtain', -5.65, -4.9, 0], ['curtain', -0.3, -4.9, 0], ['curtain', 1.45, -4.9, 0],
          ['wc', 3.7, -5.27], ['wc', 4.9, -5.27], ['basins', 8.65, -3.2, 270], ['plant', 8.6, -1.0],
        ],
        stations: [
          { id: 'consult', label: 'Consulting room', pattern: 'nurse', at: [-5.6, 2.2] },
          { id: 'pharmacy', label: 'Pharmacy', pattern: 'vitamins', at: [5.4, 3.0] },
          { id: 'ward', label: 'Ward', pattern: 'nurse', at: [-3, -3.0] },
        ],
        people: [[-8.25, 3.0, 90, 'sit', 'nurse'], [7.4, 3.0, 270, 'stand', 'nurse'], [-2.6, 4.9, 180, 'sit'], [1.6, 4.9, 180, 'sit'], [2.3, 0.55, 0, 'stand', 'nurse'], [-6.5, -4.9, 0, 'lie', 'patient'], [0.0, -3.2, 180, 'stand', 'nurse']],
      },
    ],
  },

  senate: {
    name: 'Senate building', entrance: 0,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Registry', rect: [-9, 0, -3, 6], floor: 'tile' },
          { name: 'Main lobby', rect: [-3, 0, 3, 6], floor: 'terrazzo' },
          { name: 'Exams & results', rect: [3, 0, 9, 6], floor: 'tile' },
          corridor(),
          { name: 'Records archive', rect: [-9, -6, 3, -2], floor: 'wood' },
          stairRoom(),
        ],
        walls: [[-3, 0, -3, 6, [[3, 1.4]]], [3, 0, 3, 6, [[3, 1.4]]], [-9, 0, 9, 0, [[0, 1.6]]], [-9, -2, 3, -2, [[-3, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['counter', -1.6, 1.1], ['flag', 2.4, 0.4], ['flag', 1.8, 0.4], ['seats', -2.6, 4.6, 90], ['seats', 2.6, 4.6, 270], ['plant', -2.6, 0.4], ['banner', 0, 5.92, 180],
          ['counter', -6.0, 1.6, 90, 'registry'], ['counter', -6.0, 4.4, 90, 'registry'], ['odesk', -8.0, 1.6, 90], ['odesk', -8.0, 4.4, 90], ['seats', -4.3, 5.6, 180], ['notice', -5.0, 0.12],
          ['counter', 6.0, 1.6, 270, 'results'], ['counter', 6.0, 4.4, 270, 'results'], ['odesk', 8.0, 1.6, 270], ['odesk', 8.0, 4.4, 270], ['notice', 4.6, 5.92, 180, 'results'],
          ...[-7.6, -5.1, -0.65, 1.75].map((x) => ['shelf', x, -5.7, 0, 'archive']), ...[-7.4, -4.6].map((x) => ['shelf2', x, -3.9, 0, 'archive']),
          ['filing', 1.4, -3.4], ['filing', 2.1, -3.4], ['odesk', 0.0, -3.5, 0, 'archive'],
          stairsUp(),
        ],
        stations: [
          { id: 'registry', label: 'Registry counter', pattern: 'Attend|registration|school fees|shift', at: [-4.9, 3.0] },
          { id: 'results', label: 'Results office', pattern: 'results', at: [4.9, 3.0] },
          { id: 'archive', label: 'Records archive', pattern: 'Work-study', at: [-3, -3.0] },
        ],
        people: [[-1.6, 0.4, 0, 'stand', 'clerk'], [-6.75, 1.6, 90, 'stand', 'clerk'], [-6.75, 4.4, 90, 'stand', 'clerk'], [-5.2, 1.6, 270, 'stand'], [-4.6, 1.6, 270, 'stand'], [6.75, 1.6, 270, 'stand', 'clerk'], [0, -3.0, 180, 'sit', 'clerk']],
      },
      {
        name: 'First floor',
        rooms: [
          { name: "Vice-Chancellor's office", rect: [-9, 0, -1, 6], floor: 'red' },
          { name: 'Council chamber', rect: [-1, 0, 9, 6], floor: 'wood' },
          corridor(),
          { name: 'Bursary', rect: [-9, -6, 3, -2], floor: 'tile' },
          stairRoom(),
        ],
        walls: [[-1, 0, -1, 6], [-9, 0, 9, 0, [[-5, 1.4], [4, 1.6]]], [-9, -2, 3, -2, [[-3, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['odesk', -5.0, 4.6, 180], ['shelf', -5.0, 5.7, 180], ['flag', -7.0, 5.5], ['flag', -3.0, 5.5], ['sofa', -7.8, 2.0, 90], ['coffeetable', -6.6, 2.0, 90], ['armchair', -2.0, 2.0, 270], ['rug', -5, 2.2], ['plant', -8.6, 0.45],
          ['conftable', 4.0, 3.4], ['screen', 4.0, 5.92, 180], ['plant', -0.5, 5.6], ['plant', 8.6, 5.6], ['flag', 8.5, 0.5],
          ...[-7.8, -5.6].map((x) => ['odesk', x, -4.8]), ['counter', 0.0, -3.4, 0], ['filing', 2.5, -5.6], ['filing', 1.8, -5.6], ['seats', -0.4, -5.6],
          stairsDown(),
        ],
        stations: [],
        people: [[-5.0, 5.15, 180, 'sit', 'clerk'], [2.6, 2.5, 0, 'sit'], [4.0, 4.3, 180, 'sit'], [5.4, 2.5, 0, 'sit'], [-7.8, -4.25, 180, 'sit'], [0, -4.0, 0, 'stand']],
      },
    ],
  },

  sug: {
    name: 'SUG building', entrance: 0,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Meeting hall', rect: [-9, -6, -3, 6], floor: 'wood' },
          { name: 'Lobby', rect: [-3, 0, 3, 6], floor: 'terrazzo' },
          { name: 'Games room', rect: [3, 0, 9, 6], floor: 'checker' },
          corridor(-3),
          { name: 'Toilets', rect: [-3, -6, 3, -2], floor: 'blue' },
          stairRoom(),
        ],
        walls: [[-3, -6, -3, 6, [[-1, 1.4], [3, 1.4]]], [3, 0, 3, 6, [[3, 1.4]]], [-3, 0, 9, 0, [[0, 1.6]]], [-3, -2, 3, -2, [[0, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['podium', -8.4, 0, 90, 'meeting'], ['banner', -8.92, 3.0, 90], ...[-6.6, -5.4, -4.2].flatMap((x) => [['seats', x, -3.2, 270, 'meeting'], ['seats', x, 3.2, 270, 'meeting']]),
          ['ballot', -8.3, -4.8, 0, 'vote'], ['flag', -8.5, 5.5],
          ['notice', -2.9, 1.5, 90], ['notice', 2.9, 1.5, 270], ['seats', -1.7, 5.6, 180], ['plant', 2.6, 5.6], ['water', 2.6, 0.4],
          ['tabletennis', 6.2, 4.0, 90, 'tennis'], ['gametable', 8.2, 1.2], ['gametable', 6.4, 1.0], ['tv', 8.7, 4.0, 270], ['bench', 4.6, 0.4],
          ...toiletRow([-2.35, -1.15, 1.25]).map((i) => [...i, 0, 'toilet']), ['basins', 2.65, -3.9, 270, 'toilet'],
          stairsUp(),
        ],
        stations: [
          { id: 'meeting', label: 'Meeting hall', pattern: 'Attend|meeting|rally|office hours|dinner|Movie', at: [-7.2, 0] },
          { id: 'vote', label: 'Ballot box', pattern: 'Vote', at: [-7.2, -4.8] },
          { id: 'tennis', label: 'Games room', pattern: 'tennis|chess|draughts|Design|shift|Date', at: [4.4, 4.0] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [0, -3.6] },
        ],
        people: [[-8.4, 0.6, 90, 'stand', 'leader'], [-6.6, -2.8, 270, 'sit'], [-5.4, 3.6, 270, 'sit'], [-4.2, -3.8, 270, 'sit'], [6.2, 2.4, 0, 'stand'], [6.2, 5.6, 180, 'stand'], [8.2, 0.55, 0, 'sit']],
      },
      {
        name: 'First floor',
        rooms: [
          { name: 'Tutorial room', rect: [-9, 0, 0, 6], floor: 'tile' },
          { name: 'SUG executive offices', rect: [0, 0, 9, 6], floor: 'carpet' },
          corridor(),
          { name: 'Campus radio', rect: [-9, -6, 3, -2], floor: 'wood' },
          stairRoom(),
        ],
        walls: [[0, 0, 0, 6], [-9, 0, 9, 0, [[-4.5, 1.4], [4.5, 1.4]]], [-9, -2, 3, -2, [[-3, 1.4]]], [3, -6, 3, -2]],
        items: [
          ['board', -8.92, 3.2, 90, 'tutor'], ...[-6, -4, -2].map((x) => ['deskrow', x, 3.5, 270, 'tutor']),
          ['odesk', 4.5, 4.6, 180], ['shelf', 4.5, 5.7, 180], ['flag', 2.5, 5.5], ['sofa', 8.2, 2.4, 270], ['coffeetable', 7.0, 2.4, 90], ['filing', 0.5, 0.4], ['plant', 8.6, 5.6], ['rug', 6.5, 3.0],
          ['studio', -6.5, -5.2], ['shelf', -2.2, -5.7], ['seats', 0.8, -5.6], ['banner', -8.92, -4, 90], ['plant', 2.6, -2.5],
          stairsDown(),
        ],
        stations: [{ id: 'tutor', label: 'Tutoring', pattern: 'Tutor', at: [-7.6, 1.0] }],
        people: [[-6, 4.0, 270, 'sit'], [-4, 2.6, 270, 'sit'], [-8.2, 3.2, 90, 'stand', 'leader'], [4.5, 5.15, 180, 'sit', 'leader'], [-6.5, -4.4, 180, 'sit'], [0, -4.0, 0, 'stand']],
      },
    ],
  },
};

// ---------- Off-campus lodge compound (Giri, Iddo, Gwagwalada) ----------
PLANS.lodge = {
  name: 'Lodge compound', entrance: 3, outdoor: true,
  floors: [{
    name: 'Compound',
    rooms: [
      { name: 'Your room', rect: [-9, 0, -3, 6], floor: 'cement', own: true },
      { name: 'Compound yard', rect: [-3, 0, 9, 6], floor: 'dirt' },
      { name: 'Passage', rect: [-9, -2, 9, 0], floor: 'cement', small: true },
      { name: "Neighbour's room", rect: [-9, -6, -3, -2], floor: 'cement' },
      { name: 'Bathroom & toilet', rect: [-3, -6, 1, -2], floor: 'blue' },
      { name: 'Shared kitchen', rect: [1, -6, 5, -2], floor: 'cement' },
      { name: "Tenant's room", rect: [5, -6, 9, -2], floor: 'cement' },
    ],
    walls: [[-9, 0, -3, 0, [[-6, 1.4]]], [-3, 0, -3, 6], [-9, -2, 9, -2, [[-6, 1.4], [-1, 1.4], [3, 1.4], [7, 1.4]]], [-3, -6, -3, -2], [1, -6, 1, -2], [5, -6, 5, -2]],
    items: [
      ...ownRoomItems(-9, 0),
      ['bed', -8.4, -4.95], ['chair', -7.2, -5.5], ['tv', -5.0, -5.7], ['bucket', -3.5, -5.5], ['fan', -3.6, -2.6],
      ['wc', -2.35, -5.27, 0, 'bath'], ['shower', -0.6, -5.37, 0, 'bath'], ['drum', 0.5, -2.6, 0, 'bath'], ['bucket', 0.4, -4.0],
      ['kerosene', 2.2, -5.6, 0, 'cook'], ['drum', 4.5, -5.5], ['bucket', 1.5, -3.0], ['plant', 4.6, -2.5],
      ['bed', 8.4, -4.95], ['chair', 7.2, -5.5], ['plant', 5.4, -5.6],
      ['stall', -1.2, 5.1, 180, 'mamaput'], ['kiosk', 7.3, 5.2, 180, 'kiosk'], ['keke', 4.6, 3.5, 0, 'keke'], ['booth', 8.3, 0.8, 0, 'publictoilet'],
      ['bench', 1.0, 1.3, 0, 'hang'], ['tree', -2.3, 1.0],
    ],
    stations: [
      ...ownStations(-9, 0, null, { bed: 'bed', read: 'read' }, { bed: 'Your bed', bedPattern: 'Sleep at your lodge' }),
      { id: 'mamaput', label: 'Mama put', pattern: 'mama put', at: [-1.2, 3.7] },
      { id: 'cook', label: 'Shared kitchen', pattern: 'Cook|Soak garri|Eat from your pot', at: [3, -3.4] },
      { id: 'bath', label: 'Bathroom & toilet', pattern: 'Bath at your lodge|toilet at your lodge', at: [-1, -3.4] },
      { id: 'kiosk', label: 'Provision kiosk', pattern: 'foodstuff', at: [7.3, 3.9] },
      { id: 'keke', label: 'Rides back to campus', pattern: 'back to campus|to Outside Keke Park', at: [5.8, 3.6] },
      { id: 'publictoilet', label: 'Public toilet', pattern: 'public toilet', at: [6.9, 0.8] },
      { id: 'hang', label: 'Bench under the tree', pattern: 'Hang out|Visit friends|FIFA|Club|Date', at: [1.0, 2.3] },
    ],
    people: [[0.45, 5.2, 270, 'stand', 'seller'], [8.45, 3.85, 270, 'stand', 'seller'], [5.75, 4.75, 270, 'stand', 'driver'], [-6.5, -3.2, 0, 'stand', 'neighbour'],
      [2.2, -4.95, 180, 'stand', 'cook'], [1.6, 3.4, 0, 'stand', 'student'], [0.6, 1.5, 180, 'sit', 'student']],
  }],
};

// ---------- Sports complex ----------
// Where the ball, the runners and the crowd go. The match and the joggers read these, so they always fit the ground.
export const SPORTS = { pitch: { x1: -17.4, x2: 7.4, z1: -3.4, z2: 12.4 }, track: { x: -5, z: -8.5, rx: 11.2, rz: 3 }, standX: 16 };
PLANS.sports = {
  name: 'Sports complex', entrance: 11, outdoor: true, w: 36, d: 26,
  floors: [{
    name: 'Ground level', w: 36, d: 26,
    rooms: [
      { name: 'Football pitch', rect: [-18, -4, 8, 13], floor: 'pitch' },
      { name: 'Running track', rect: [-18, -13, 8, -4], floor: 'track' },
      { name: 'Stands', rect: [8, -4, 18, 13], floor: 'cement' },
      { name: 'Changing room', rect: [8, -13, 18, -4], floor: 'blue' },
    ],
    walls: [[-18, -4, 8, -4, [[-12, 2.4], [-5, 2.4], [3, 2.4]], 0.9], [8, -4, 8, 13, [[0, 2.4], [9, 2.4]], 0.9], [8, -4, 18, -4, [[12, 2]]], [8, -13, 8, -4]],
    items: [
      ['goal', -17.4, 4.5, 90, 'football'], ['goal', 7.4, 4.5, 270, 'football'],
      ...[-14, -11, -8, -2, 1, 4].map((x) => ['cone', x, -8.5, 0, 'jog']),
      ...[-1, 4.5, 10].map((z) => ['stands', 16, z, 270, 'watch']), ['bench', 8.8, 3.2, 90], ['bench', 8.8, 5.8, 90], ['flag', 17.4, 12.7], ['water', 8.8, -2.6],
      ...[[-17.5, -4.5], [7.5, -4.5], [-17.5, 12.5], [7.5, 12.5]].map(([x, z]) => ['streetlight', x, z]),
      ...[0, 1, 2, 3, 4, 5].map((n) => ['locker', 8.6 + n * 0.55, -12.7]), ['bench', 10.4, -10.2], ['bench', 10.4, -7.6], ['wc', 14.95, -12.27, 0, 'toilet'], ['wc', 16.15, -12.27, 0, 'toilet'], ['wc', 17.35, -12.27, 0, 'toilet'], ['basins', 17.7, -9.4, 270, 'toilet'], ['basins', 17.7, -6.8, 270, 'toilet'],
    ],
    stations: [
      { id: 'football', label: 'Football pitch', pattern: 'football|gym|shift', at: [-5, 1] },
      { id: 'jog', label: 'Running track', pattern: 'Jog', at: [-5, -6] },
      { id: 'watch', label: 'Stands', pattern: 'Watch', at: [13.2, 4.5] },
      { id: 'toilet', label: 'Changing room', pattern: 'toilet', at: [13.5, -7.5] },
    ],
    // Goalkeepers and the coach; the match, joggers and fans come from interior-life.js.
    people: [[-16.8, 4.5, 90, 'stand', 'student', 'idle', { top: 'jersey', topColor: 'green', bottom: 'shorts', bottomColor: 'black', full: 'none', bag: 'none', hat: 'none' }],
      [6.8, 4.5, 270, 'stand', 'student', 'idle', { top: 'jersey', topColor: 'mustard', bottom: 'shorts', bottomColor: 'black', full: 'none', bag: 'none', hat: 'none' }],
      [8.8, 7.6, 270, 'stand', 'coach'], [16, 3.2, 270, 'sit', 'student'], [16, 5.4, 270, 'sit', 'student']],
  }],
};

// ---------- Main gate ----------
PLANS.gate = {
  name: 'Main gate', entrance: 0, outdoor: true,
  floors: [{
    name: 'Gate',
    rooms: [
      { name: 'Security post', rect: [-9, 0, -3, 6], floor: 'tile' },
      { name: 'Waiting shed', rect: [-9, -6, -3, 0], floor: 'cement' },
      { name: 'Gate plaza', rect: [-3, -6, 9, 6], floor: 'asphalt' },
    ],
    walls: [[-3, -6, -3, 6, [[-3, 1.4], [3, 1.4]]], [-9, 0, -3, 0]],
    items: [
      ['odesk', -6.0, 4.6, 180], ['tv', -8.6, 3.0, 90], ['filing', -3.5, 5.6], ['flag', -8.5, 0.5], ['bench', -6, 1.0], ['notice', -3.1, 1.5, 270],
      ['seats', -6.0, -3.0, 180], ['seats', -6.0, -5.4, 0], ['water', -8.6, -0.5], ['plant', -3.5, -0.5],
      ['barrier', 3.0, 0, 0], ['gatepost', 4.8, 0], ['gatepost', 1.2, 0],
      ['pos', 1.0, -4.6, 0, 'pos'], ['suya', 5.0, -4.6, 0, 'suya'], ['kiosk', 7.6, -5.0, 0], ['keke', 2.4, 4.2], ['tree', 8.4, 3.0], ['tree', 8.4, 5.4],
    ],
    stations: [
      { id: 'pos', label: 'POS stand', pattern: 'POS|shift|Campaign', at: [1.0, -3.6] },
      { id: 'suya', label: 'Suya spot', pattern: 'suya|Jabi|Cinema|Date', at: [5.0, -3.6] },
    ],
    people: [[-6.0, 5.1, 180, 'sit', 'mamagate'], [3.0, 0.8, 0, 'stand', 'security'], [1.0, -5.3, 0, 'stand', 'seller'], [5.0, -5.3, 0, 'stand', 'seller'], [-6.0, -2.6, 180, 'sit', 'student'], [6.5, 2.5, 270, 'walk', 'student']],
  }],
};

// ---------- Keke park ----------
PLANS.keke = {
  name: 'Keke park', entrance: 0, outdoor: true,
  floors: [{
    name: 'Keke park',
    rooms: [
      { name: 'Keke rank', rect: [-9, -6, 4, 6], floor: 'asphalt' },
      { name: 'Ticket booth', rect: [4, 0, 9, 6], floor: 'tile' },
      { name: 'Waiting shed', rect: [4, -6, 9, 0], floor: 'cement' },
    ],
    walls: [[4, -6, 4, 6, [[-3, 1.4], [3, 1.4]]], [4, 0, 9, 0, [[6.5, 1.4]]]],
    items: [
      ...[-8, -6, -4, -2, 0, 2].map((x) => ['keke', x, -4.6, 0, 'ride']), ...[-8, -6, -4].map((x) => ['keke', x, 0.8, 180, 'ride']),
      ['cone', -2.0, 0.8], ['notice', 3.9, 4.0, 270, 'ride'],
      ['counter', 6.5, 2.4, 0, 'booth'], ['seats', 6.5, 5.6, 180], ['plant', 8.6, 0.5],
      ['seats', 6.6, -3.6, 0], ['seats', 6.6, -1.6, 180], ['booth', 8.3, -5.3, 0, 'toilet'], ['water', 4.5, -5.6],
    ],
    stations: [
      { id: 'ride', label: 'Transport rank', pattern: 'Keke|Okada|Drive', at: [-3, -2.6] },
      { id: 'booth', label: 'School bus ticket booth', pattern: 'Bus', at: [6.5, 3.6] },
      { id: 'toilet', label: 'Public toilet', pattern: 'public toilet', at: [8.3, -3.9] },
    ],
    people: [[-5.0, -3.0, 0, 'stand', 'driver'], [-1.0, -3.2, 90, 'stand', 'driver'], [-7.0, 2.4, 180, 'stand', 'driver'], [6.5, 1.75, 0, 'stand', 'seller'],
      [6.0, -3.2, 0, 'sit', 'student'], [7.2, -3.2, 0, 'sit', 'student'], [1.5, 2.5, 270, 'walk', 'student']],
  }],
};

// ---------- ICT Centre ----------
PLANS.ict = {
  name: 'ICT Centre', entrance: 5,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'CBT hall', rect: [-9, -6, 2, 6], floor: 'tile' },
      { name: 'Help desk', rect: [2, 0, 9, 6], floor: 'terrazzo' },
      { name: 'Corridor', rect: [2, -2, 9, 0], floor: 'terrazzo', small: true },
      { name: 'Server room', rect: [2, -6, 6, -2], floor: 'blue' },
      { name: 'Toilet', rect: [6, -6, 9, -2], floor: 'blue' },
    ],
    walls: [[2, -6, 2, 6, [[3, 1.6], [-1, 1.4]]], [2, 0, 9, 0, [[4, 1.4]]], [2, -2, 9, -2, [[4, 1.2], [7.5, 1.2]]], [6, -6, 6, -2]],
    items: [
      ...[-7.8, -5.4, -3.0, -0.6].flatMap((x) => [4.4, 1.6, -1.2, -4.0].map((z) => ['pcdesk', x, z, 0, 'cbt'])),
      ['counter', 5.5, 1.0, 0, 'desk'], ['filing', 3.0, 0.4], ['bench', 8.4, 4.0, 270, 'wifi'], ['copier', 8.4, 1.0, 270, 'print'], ['plant', 2.5, 5.6], ['notice', 5.5, 5.92, 180],
      ['shelf2', 3.6, -5.5, 0], ['shelf2', 2.5, -3.6, 90], ['wc', 7.5, -5.27, 0, 'toilet'],
    ],
    stations: [
      { id: 'cbt', label: 'CBT hall', pattern: 'CBT', at: [-4.2, 3.0] },
      { id: 'desk', label: 'Help desk', pattern: 'help desk', at: [5.5, 2.4] },
      { id: 'wifi', label: 'Wi-Fi corner', pattern: 'Wi-Fi', at: [7.2, 4.0] },
      { id: 'print', label: 'Printer', pattern: 'Print', at: [7.2, 1.2] },
      { id: 'toilet', label: 'Toilet', pattern: 'toilet', at: [7.5, -3.4] },
    ],
    people: [[5.5, 0.35, 0, 'stand', 'clerk'], [-5.4, 2.2, 180, 'sit', 'student'], [-0.6, 2.2, 180, 'sit', 'student'], [-3.0, -0.6, 180, 'sit', 'student'], [-7.8, -3.4, 180, 'sit', 'student'], [8.4, 4.6, 270, 'sit', 'student'], [3.6, 3.6, 90, 'walk', 'student']],
  }],
};

// ---------- TETFund Lecture Halls ----------
PLANS.halls = {
  name: 'TETFund Lecture Halls', entrance: -2,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Lecture theatre', rect: [-9, -6, 4, 6], floor: 'wood' },
      { name: 'Tutorial room', rect: [4, 0, 9, 6], floor: 'carpet' },
      { name: 'Corridor', rect: [4, -2, 9, 0], floor: 'terrazzo', small: true },
      { name: 'Toilets', rect: [4, -6, 9, -2], floor: 'blue' },
    ],
    walls: [[4, 0, 4, 6, [[1.0, 1.4]]], [4, -6, 4, 0, [[-1, 1.4]]], [4, 0, 9, 0], [4, -2, 9, -2, [[6.5, 1.2]]]],
    items: [
      ['board', -2.5, -5.92, 0, 'lecture'], ['screen', 1.6, -5.92, 0], ['lectern', -2.5, -4.6, 0, 'lecture'],
      ...[-2.0, -0.2, 1.6, 3.4].flatMap((z) => [['deskrow', -6.4, z, 180, 'read'], ['deskrow', -1.2, z, 180, 'lecture']]),
      ['conftable', 6.5, 3.0, 0, 'tutor'], ['board', 6.5, 5.92, 180], ['plant', 8.6, 0.45],
      ['wc', 5.5, -5.27, 0, 'toilet'], ['wc', 6.8, -5.27, 0, 'toilet'], ['basins', 8.65, -3.6, 270],
    ],
    stations: [
      { id: 'lecture', label: 'Lecture theatre', pattern: 'lecture|GST', at: [2.4, 0.0] },
      { id: 'read', label: 'Empty rows', pattern: 'Read', at: [-3.8, 0.7] },
      { id: 'tutor', label: 'Tutorial room', pattern: 'tutorial', at: [6.5, 1.0] },
      { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [6.2, -3.2] },
    ],
    people: [[-2.5, -5.2, 0, 'stand', 'lecturer'], [-6.4, -1.5, 180, 'sit', 'student'], [-1.2, -1.5, 180, 'sit', 'student'], [-0.4, 0.3, 180, 'sit', 'student'], [-7.2, 2.1, 180, 'sit', 'student'], [-1.8, 3.9, 180, 'sit', 'student'], [7.6, 1.4, 270, 'stand', 'lecturer']],
  }],
};

// ---------- University Press ----------
PLANS.press = {
  name: 'University Press', entrance: -3,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Bookshop', rect: [-9, 0, 3, 6], floor: 'wood' },
      { name: 'Bindery', rect: [3, 0, 9, 6], floor: 'tile' },
      corridor(),
      { name: 'Print room', rect: [-9, -6, 3, -2], floor: 'cement' },
      { name: 'Store', rect: [3, -6, 9, -2], floor: 'cement' },
    ],
    walls: [[3, 0, 3, 6, [[3, 1.4]]], [-9, 0, 9, 0, [[-6, 1.6], [6, 1.4]]], [-9, -2, 9, -2, [[-3, 1.6], [6, 1.2]]], [3, -6, 3, -2]],
    items: [
      ['shelf', -8.6, 3.0, 90, 'books'], ['shelf2', -6.0, 5.5, 180, 'books'], ['shelf2', -0.4, 5.5, 180, 'books'], ['counter', 1.6, 1.2, 0, 'books'], ['plant', -8.5, 0.5],
      ['odesk', 6.0, 3.8, 180, 'bind'], ['prep', 8.3, 1.4, 270], ['shelf', 6.0, 5.7, 180],
      ['copier', -7.6, -5.4, 0, 'printroom'], ['copier', -5.8, -5.4, 0, 'printroom'], ['prep', -1.5, -5.3, 0, 'printroom'], ['filing', 2.5, -5.6],
      ['shelf2', 5.0, -5.5, 0], ['shelf2', 7.6, -5.5, 0],
    ],
    stations: [
      { id: 'books', label: 'Bookshop', pattern: 'textbook|past questions', at: [-3.8, 3.0] },
      { id: 'bind', label: 'Bindery', pattern: 'Bind|Print', at: [6.0, 2.0] },
      { id: 'printroom', label: 'Print room', pattern: 'print room', at: [-4.5, -3.6] },
    ],
    people: [[1.6, 0.45, 0, 'stand', 'clerk'], [6.0, 4.75, 180, 'sit', 'clerk'], [-7.6, -4.6, 180, 'stand', 'clerk'], [-6.0, 4.4, 180, 'stand', 'student'], [-2.6, 2.4, 0, 'walk', 'student']],
  }],
};

// ---------- Cue & Play snooker spot ----------
PLANS.snooker = {
  name: 'Cue & Play Spot', entrance: 0, outdoor: false,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Snooker room', rect: [-9, -6, 3, 6], floor: 'cement' },
      { name: 'Bar', rect: [3, 0, 9, 6], floor: 'tile' },
      { name: 'Screen corner', rect: [3, -6, 9, 0], floor: 'red' },
    ],
    walls: [[3, -6, 3, 6, [[3, 1.6], [-3, 1.6]]], [3, 0, 9, 0, [[6, 1.6]]]],
    items: [
      ['snooker', -5.5, 3.2, 0, 'pool'], ['snooker', -5.5, -1.0, 0, 'pool'], ['snooker', -1.0, -4.2, 0, 'pool'], ['bench', -8.6, 1.1, 90], ['plant', 2.5, 5.6],
      ['counter', 6.0, 1.2, 0, 'bar'], ['drinks', 8.4, 5.5, 180, 'bar'], ['fridge', 4.0, 5.5, 180], ['plant', 8.6, 0.5],
      ['tv', 6.0, -5.6, 0, 'screen'], ['seats', 6.0, -3.2, 180, 'screen'], ['seats', 6.0, -1.0, 180],
    ],
    stations: [
      { id: 'pool', label: 'Snooker tables', pattern: 'snooker', at: [-2.4, 1.2] },
      { id: 'bar', label: 'Bar', pattern: 'drink', at: [6.0, 2.6] },
      { id: 'screen', label: 'Big screen', pattern: 'football', at: [8.2, -2.2] },
    ],
    people: [[-5.5, 4.4, 180, 'stand', 'student'], [-3.6, 3.2, 270, 'stand', 'student'], [-5.5, 0.2, 180, 'stand', 'student'], [6.0, 0.45, 0, 'stand', 'seller'], [5.2, -3.2, 180, 'sit', 'student'], [6.8, -3.2, 180, 'sit', 'student'], [6.0, -1.0, 180, 'sit', 'student']],
  }],
};

// ---------- Freshfoods247 & Mini Mart ----------
PLANS.minimart = {
  name: 'Freshfoods247 & Mini Mart', entrance: 0,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Shop floor', rect: [-9, -2, 9, 6], floor: 'tile' },
      { name: 'Store', rect: [-9, -6, 9, -2], floor: 'cement' },
    ],
    walls: [[-9, -2, 9, -2, [[6, 1.4]]]],
    items: [
      ['shelf2', -6.5, 3.6, 0, 'groceries'], ['shelf2', -6.5, 0.8, 0, 'groceries'], ['shelf2', -3.0, 3.6, 0, 'groceries'], ['shelf2', -3.0, 0.8, 0, 'groceries'],
      ['drinks', 8.55, 4.5, 270, 'snacks'], ['fridge', 8.55, 2.8, 270, 'snacks'], ['counter', 5.0, 0.4, 0, 'snacks'], ['plant', 2.0, 5.6],
      ['shelf2', -6.0, -5.5, 0], ['shelf2', -2.5, -5.5, 0], ['drum', 2.0, -5.5], ['shelf', 7.5, -5.7, 0],
    ],
    stations: [
      { id: 'groceries', label: 'Grocery shelves', pattern: 'groceries|toiletries', at: [-4.75, 2.2] },
      { id: 'snacks', label: 'Snacks & drinks', pattern: 'meat pie', at: [6.6, 3.6] },
    ],
    people: [[5.0, -0.25, 0, 'stand', 'seller'], [-4.75, 2.6, 90, 'stand', 'student'], [6.8, 4.6, 90, 'stand', 'student']],
  }],
};

// ---------- PEACE ICT Centre (business centre) ----------
PLANS.cyber = {
  name: 'PEACE ICT Centre', entrance: 6,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Browsing room', rect: [-9, -6, 3, 6], floor: 'tile' },
      { name: 'Front desk', rect: [3, 0, 9, 6], floor: 'terrazzo' },
      { name: 'Class room', rect: [3, -6, 9, 0], floor: 'carpet' },
    ],
    walls: [[3, -6, 3, 6, [[3, 1.4], [-3, 1.4]]], [3, 0, 9, 0, [[6, 1.4]]]],
    items: [
      ...[-7.6, -5.2, -2.8, -0.4].flatMap((x) => [4.2, 1.4, -1.4, -4.2].map((z) => ['pcdesk', x, z, 0, 'browse'])),
      ['odesk', 5.0, 3.6, 180, 'type'], ['copier', 8.5, 1.0, 270, 'type'], ['seats', 8.6, 3.8, 270],
      ['pcdesk', 4.8, -3.6, 0, 'class'], ['pcdesk', 7.2, -3.6, 0, 'class'], ['board', 6.0, -5.92, 0, 'class'],
    ],
    stations: [
      { id: 'browse', label: 'Browsing room', pattern: 'Browse', at: [-4.0, 2.8] },
      { id: 'type', label: 'Front desk', pattern: 'Type|Print', at: [5.0, 2.0] },
      { id: 'class', label: 'Computer class', pattern: 'computer class', at: [6.0, -1.6] },
    ],
    people: [[5.0, 4.55, 180, 'sit', 'clerk'], [-5.2, 2.0, 180, 'sit', 'student'], [-2.8, -0.8, 180, 'sit', 'student'], [-7.6, -3.6, 180, 'sit', 'student'], [6.0, -5.2, 0, 'stand', 'lecturer'], [4.8, -2.4, 180, 'sit', 'student']],
  }],
};

// ---------- Adem Baba Hostel (private hostel) ----------
PLANS.privatehostel = {
  name: 'Adem Baba Hostel', entrance: -4.5,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Lobby', rect: [-9, 0, 3, 6], floor: 'tile' },
      { name: 'Common room', rect: [3, 0, 9, 6], floor: 'wood' },
      corridor(),
      { name: 'Room A', rect: [-9, -6, -3, -2], floor: 'tile' },
      { name: 'Room B', rect: [-3, -6, 3, -2], floor: 'tile' },
      { name: 'Generator corner', rect: [3, -6, 9, -2], floor: 'cement' },
    ],
    walls: [[3, 0, 3, 6, [[3, 1.4]]], [-9, 0, 9, 0, [[-6.5, 1.4], [6, 1.4]]], [-9, -2, 9, -2, [[-6, 1.2], [0, 1.2], [6, 1.2]]], [-3, -6, -3, -2], [3, -6, 3, -2]],
    items: [
      ['counter', -7.0, 3.6, 90, 'caretaker'], ['seats', -1.0, 5.5, 180], ['plant', 2.5, 5.6], ['notice', -4.5, 0.08, 0],
      ['sofa', 6.0, 5.3, 180, 'friend'], ['coffeetable', 6.0, 3.6, 0, 'friend'], ['tv', 6.0, 0.4, 0], ['armchair', 8.3, 3.6, 270],
      ...backBedroom(-9, -3), ...backBedroom(-3, 3),
      ['drum', 8.4, -5.4], ['counter', 5.6, -5.4, 0, 'charge'], ['fan', 3.5, -5.5],
    ],
    stations: [
      { id: 'caretaker', label: "Caretaker's desk", pattern: 'bedspace', at: [-5.6, 3.6] },
      { id: 'friend', label: 'Common room', pattern: 'Visit', at: [6.0, 2.2] },
      { id: 'charge', label: 'Generator corner', pattern: 'Charge', at: [5.6, -3.8] },
    ],
    people: [[-7.6, 3.6, 90, 'stand', 'porter'], [5.2, 5.0, 180, 'sit', 'student'], [6.8, 5.0, 180, 'sit', 'student'], [-6.0, -3.6, 0, 'stand', 'student']],
  }],
};

// ---------- Convocation Square ----------
PLANS.square = {
  name: 'Convocation Square', entrance: 0, outdoor: true,
  floors: [{
    name: 'Ground',
    rooms: [
      { name: 'Plaza', rect: [-9, -1, 9, 6], floor: 'pavers' },
      { name: 'Grandstand', rect: [-9, -6, 9, -1], floor: 'cement' },
    ],
    walls: [],
    items: [
      ['stands', -6.0, -4.9, 0, 'stands'], ['stands', 0, -4.9, 0, 'stands'], ['stands', 6.0, -4.9, 0, 'stands'],
      ['stage', 0, -2.4, 0, 'event'], ['flag', -3.2, -2.4], ['flag', 3.2, -2.4],
      ...[-6.5, -3.5, 3.5, 6.5].flatMap((x) => [['seats', x, 0.8, 180, 'event'], ['seats', x, 2.2, 180, 'event']]),
      ['plant', -8.4, 5.4, 0, 'plaza'], ['plant', 8.4, 5.4], ['tree', -8.4, 3.6], ['tree', 8.4, 3.6],
    ],
    stations: [
      { id: 'event', label: 'Ceremony seats', pattern: 'oath|Convocation|show|matriculation', at: [0, 0.8] },
      { id: 'stands', label: 'Grandstand', pattern: 'stands|gist', at: [-3.0, -3.3] },
      { id: 'plaza', label: 'The square', pattern: 'photos', at: [-4.5, 4.4] },
    ],
    people: [[0, -2.6, 0, 'stand', 'lecturer'], [-6.0, -4.9, 0, 'sit', 'student'], [6.0, -4.9, 0, 'sit', 'student'], [-3.5, 2.8, 180, 'sit', 'student'], [3.5, 0.2, 180, 'sit', 'student'], [5.5, 4.4, 200, 'walk', 'student']],
  }],
};

// ---------- Central Mosque ----------
// Entrance (shoes off here), ablution room, the men's prayer hall facing the mihrab, and the
// women's section behind a wooden lattice with its own door from the entrance.
const MEN = { gender: 'male', hat: 'kufi' }, SISTER = { gender: 'female', hat: 'hijab' };
PLANS.mosque = {
  name: 'Central Mosque', entrance: 0,
  floors: [{
    name: 'Ground floor',
    rooms: [
      { name: 'Prayer hall', rect: [-9, -6, 9, 0.5], floor: 'prayer' },
      { name: "Women's section", rect: [-9, 0.5, -2, 6], floor: 'prayer' },
      { name: 'Entrance', rect: [-2, 0.5, 3, 6], floor: 'terrazzo' },
      { name: 'Ablution room', rect: [3, 0.5, 9, 6], floor: 'tile' },
    ],
    walls: [[-2, 0.5, -2, 6, [[3.2, 1.4]]], [3, 0.5, 3, 6, [[3.2, 1.4]]], [-2, 0.5, 9, 0.5, [[0.5, 1.8], [6, 1.4]]]],
    items: [
      ['mihrab', 0, -5.75, 0], ['minbar', 2.2, -5.15, 0],
      ...[-3.7, -2.3, -0.9].flatMap((z) => [-6.0, -4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x) => ['mat', x, z, 180, 'pray'])),
      ['mat', 0, -4.95, 180],
      ['lattice', -7.75, 0.5, 0], ['lattice', -5.5, 0.5, 0], ['lattice', -3.25, 0.5, 0],
      ...[2.2, 3.7].flatMap((z) => [-7.8, -6.6, -5.4, -4.2, -3.0].map((x) => ['mat', x, z, 180, 'prayw'])),
      ['rug', 7.0, -4.3, 0, 'circle'], ['shelf', 8.7, -4.3, 270], ['fan', 8.5, -1.4], ['fan', -8.5, -1.4],
      ['bucket', 8.5, -0.2, 0, 'clean'], ['plant', -8.5, -5.5], ['plant', 5.2, -5.6],
      ['shoerack', 1.9, 5.75, 180], ['shoerack', -1.25, 5.75, 180], ['notice', 2.95, 2.0, 270],
      ['wudu', 6.0, 5.55, 180, 'wudu'], ['wudu', 8.55, 3.1, 270, 'wudu'], ['water', 3.5, 1.0],
    ],
    stations: [
      { id: 'pray', label: 'Prayer hall', pattern: "Salah|Jumu'ah", at: [0, -2.3], for: 'male' },
      { id: 'prayw', label: "Women's section", pattern: "Salah|Jumu'ah", at: [-5.4, 2.95], for: 'female' },
      { id: 'circle', label: "Qur'an study circle", pattern: 'study circle', at: [5.9, -3.2] },
      { id: 'clean', label: 'Cleaning things', pattern: 'clean the mosque', at: [7.6, -0.6] },
      { id: 'wudu', label: 'Ablution taps', pattern: 'ablution', at: [6.0, 4.2] },
    ],
    people: [
      [0, -4.95, 180, 'pray', 'imam', null, MEN],
      [-2.4, -3.7, 180, 'pray', 'student', null, MEN], [-1.2, -3.7, 180, 'pray', 'student', null, MEN], [1.2, -3.7, 180, 'pray', 'student', null, MEN], [2.4, -3.7, 180, 'pray', 'student', null, MEN],
      [-6.6, 2.2, 180, 'pray', 'student', null, SISTER], [-4.2, 2.2, 180, 'pray', 'student', null, SISTER],
      [7.0, -3.6, 180, 'kneel', 'student', null, MEN], [6.3, -4.3, 90, 'kneel', 'student', null, MEN], [7.7, -4.3, 270, 'kneel', 'student', null, MEN],
      [5.4, 4.5, 0, 'stand', 'student', null, MEN], [0.4, 3.2, 90, 'walk', 'student', null, MEN],
    ],
  }],
};

for (const id of CLUB_IDS) PLANS[id] = clubPlan(id);
// Every building type with an interior. Kept for main.js and older callers.
export const INTERIORS = Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p]));

export function footprint([kind, x, z, rot = 0]) {
  const [w, d, blocks = true] = sizeOf(kind);
  const turned = Math.round(rot / 90) % 2 !== 0;
  const hw = (turned ? d : w) / 2, hd = (turned ? w : d) / 2;
  return { x1: x - hw, x2: x + hw, z1: z - hd, z2: z + hd, blocks };
}

// Wall segments split around their door openings.
export function wallPieces(floor, entrance = null) {
  const W = floor.w || PLAN_W, D = floor.d || PLAN_D;
  const gaps = floor.gaps || {};
  const [ex1, ez1, ex2, ez2] = floor.edge || [-W / 2, -D / 2, W / 2, D / 2];
  const segs = [[ex1, ez1, ex2, ez1, gaps.back || [], true], [ex1, ez1, ex1, ez2, gaps.left || [], true], [ex2, ez1, ex2, ez2, gaps.right || [], true],
    [ex1, ez2, ex2, ez2, gaps.front || (entrance === null || floor.edge ? [] : [[entrance, 1.6]]), true], ...floor.walls.map((w) => [...w.slice(0, 4), w[4] || [], false, w[5]])];
  const pieces = [];
  for (const [x1, z1, x2, z2, doors, outer, h] of segs) {
    const horiz = z1 === z2, a = horiz ? x1 : z1, b = horiz ? x2 : z2;
    let cur = a;
    const cuts = doors.map(([c, w]) => [c - w / 2, c + w / 2]).sort((p, q) => p[0] - q[0]);
    for (const [s, e] of [...cuts, [b, b]]) {
      if (s > cur) pieces.push(horiz ? { x1: cur, z1, x2: s, z2, outer, h } : { x1, z1: cur, x2, z2: s, outer, h });
      cur = Math.max(cur, e);
    }
    for (const [s, e] of cuts) pieces.push(horiz ? { x1: s, z1, x2: e, z2, door: true, outer, h } : { x1, z1: s, x2, z2: e, door: true, outer, h });
  }
  return pieces;
}

// Every doorway between two rooms: where it is, and what is on each side of it.
export function doorsOf(floor) {
  const at = (x, z) => floor.rooms.find((r) => x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3]);
  return wallPieces(floor).filter((p) => p.door && !p.h).map((p) => {
    const x = (p.x1 + p.x2) / 2, z = (p.z1 + p.z2) / 2, across = p.z1 === p.z2;
    return { x, z, across, sides: across ? [at(x, z - 0.4), at(x, z + 0.4)] : [at(x - 0.4, z), at(x + 0.4, z)] };
  }).filter((d) => d.sides[0] && d.sides[1] && d.sides[0] !== d.sides[1]);
}
// The rooms you can walk straight into from this one, nearest first, each once.
export function nextRooms(floor, me) {
  const here = floor.rooms.find((r) => me.x >= r.rect[0] && me.x <= r.rect[2] && me.z >= r.rect[1] && me.z <= r.rect[3]), seen = new Set(), out = [];
  // The way to the water yard is by the stairs, which are open to the corridor.
  const byStairs = (q) => here?.small && q.sides.some((r) => r.name === 'Water yard') && !q.sides.includes(here);
  for (const d of doorsOf(floor).map((q) => (byStairs(q) ? { ...q, sides: q.sides.map((r) => (r.small ? here : r)) } : q)).filter((q) => q.sides.includes(here)).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))) {
    const room = d.sides[0] === here ? d.sides[1] : d.sides[0]; if (!seen.has(room)) { seen.add(room); out.push({ room, door: d }); }
  }
  return { here, rooms: out };
}

export function entryPoint(plan) { return plan.start ? { ...plan.start } : { x: plan.entrance, z: (plan.d || D) / 2 - 0.75 }; }
export const landing = (plan = null) => (plan?.landing ? { ...plan.landing } : { x: LANDING[0], z: LANDING[1] });

export function buildNav(plan, floorIndex) {
  const floor = plan.floors[floorIndex];
  const W = floor.w || PLAN_W, D = floor.d || PLAN_D;
  const cols = W / CELL, rows = D / CELL;
  const blocked = new Uint8Array(cols * rows);
  const rects = [];
  for (const p of wallPieces(floor, floorIndex === 0 ? plan.entrance : null)) if (!p.door) rects.push({ x1: Math.min(p.x1, p.x2) - WALL / 2, x2: Math.max(p.x1, p.x2) + WALL / 2, z1: Math.min(p.z1, p.z2) - WALL / 2, z2: Math.max(p.z1, p.z2) + WALL / 2 });
  // A desk can separate two speakers, but a room wall cannot.
  const walls = rects.slice();
  function canTalk(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z;
    if (Math.hypot(dx, dz) > 2.4) return false;
    return !walls.some(r => {
      let start = 0, end = 1;
      for (const [origin, delta, lo, hi] of [[a.x, dx, r.x1, r.x2], [a.z, dz, r.z1, r.z2]]) {
        if (!delta) {
          if (origin < lo || origin > hi) return false;
          continue;
        }
        const t = (lo - origin) / delta, u = (hi - origin) / delta;
        start = Math.max(start, Math.min(t, u));
        end = Math.min(end, Math.max(t, u));
      }
      return start <= end;
    });
  }
  for (const it of floor.items) { const f = footprint(it); if (f.blocks) rects.push(f); }
  if (floor.bounds) { const [x1, z1, x2, z2] = floor.bounds, far = 500; rects.push({ x1: -far, x2: x1, z1: -far, z2: far }, { x1: x2, x2: far, z1: -far, z2: far }, { x1: -far, x2: far, z1: -far, z2: z1 }, { x1: -far, x2: far, z1: z2, z2: far }); }
  const cx = (i) => -W / 2 + CELL / 2 + i * CELL, cz = (j) => -D / 2 + CELL / 2 + j * CELL;
  const hit = (x, z) => rects.some((r) => x > r.x1 - RADIUS && x < r.x2 + RADIUS && z > r.z1 - RADIUS && z < r.z2 + RADIUS);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) blocked[j * cols + i] = hit(cx(i), cz(j)) ? 1 : 0;
  const toCell = (p) => [Math.max(0, Math.min(cols - 1, Math.floor((p.x + W / 2) / CELL))), Math.max(0, Math.min(rows - 1, Math.floor((p.z + D / 2) / CELL)))];
  const free = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows && !blocked[j * cols + i];
  const walkable = (p) => Math.abs(p.x) < W / 2 && Math.abs(p.z) < D / 2 && !hit(p.x, p.z);
  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1);
    for (let k = 1; k <= n; k++) if (hit(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n)) return false;
    return true;
  };
  function nearestFree(p) {
    const [i0, j0] = toCell(p);
    if (free(i0, j0)) return [i0, j0];
    for (let r = 1; r < 6; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (free(i0 + di, j0 + dj)) return [i0 + di, j0 + dj];
    return null;
  }
  // `near`: when the exact spot is boxed in by furniture, go to the closest place you can reach.
  function path(from, to, near = false) {
    const s = nearestFree(from), t = nearestFree(to);
    if (!s || !t) return null;
    const prev = new Int32Array(cols * rows).fill(-1), start = s[1] * cols + s[0]; let goal = t[1] * cols + t[0];
    const queue = [start]; prev[start] = start;
    while (queue.length) {
      const c = queue.shift(); if (c === goal) break;
      const i = c % cols, j = (c - i) / cols;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di, nj = j + dj;
        if (!free(ni, nj) || (di && dj && (!free(i + di, j) || !free(i, j + dj)))) continue;
        const n = nj * cols + ni; if (prev[n] !== -1) continue;
        prev[n] = c; queue.push(n);
      }
    }
    if (prev[goal] === -1) {
      if (!near) return null;
      let best = Infinity;
      for (let c = 0; c < prev.length; c++) if (prev[c] !== -1) {
        const d = Math.hypot(cx(c % cols) - to.x, cz(Math.floor(c / cols)) - to.z);
        if (d < best) { best = d; goal = c; }
      }
      to = { x: cx(goal % cols), z: cz(Math.floor(goal / cols)) };
    }
    const cells = [];
    for (let c = goal; c !== start; c = prev[c]) cells.push(c);
    const pts = cells.reverse().map((c) => ({ x: cx(c % cols), z: cz(Math.floor(c / cols)) }));
    if (walkable(to) && (pts.length === 0 || clear(pts[pts.length - 1], to))) pts.push({ x: to.x, z: to.z });
    // String-pull: skip waypoints while the straight line stays clear.
    const out = []; let a = from.x !== undefined && walkable(from) ? from : pts[0] || from;
    for (let k = 0; k < pts.length; k++) {
      const nxt = pts[k + 1];
      if (nxt && clear(a, nxt)) continue;
      out.push(pts[k]); a = pts[k];
    }
    return out;
  }
  // Everywhere you can walk to from one place, worked out once.
  function reach(from) {
    const s = nearestFree(from), seen = new Uint8Array(cols * rows); if (!s) return () => false;
    const queue = [s]; seen[s[1] * cols + s[0]] = 1;
    for (let q = 0; q < queue.length; q++) { const [i, j] = queue[q];
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(i + di, j + dj) && !seen[(j + dj) * cols + i + di]) { seen[(j + dj) * cols + i + di] = 1; queue.push([i + di, j + dj]); } }
    return (p) => { const t = nearestFree(p); return !!t && !!seen[t[1] * cols + t[0]]; };
  }
  function conversationPath(from, person) {
    if (Math.hypot(from.x - person.x, from.z - person.z) < 1.4 && canTalk(from, person)) return [];
    const bearing = Math.atan2(from.z - person.z, from.x - person.x);
    // Try the near side first, then either side of a seat or counter.
    const angles = Array.from({ length: 8 }, (_, i) => i * Math.PI / 4);
    angles.sort((a, b) => Math.cos(b - bearing) - Math.cos(a - bearing));
    for (const radius of [0.9, 1.3, 1.75, 2.25]) {
      for (const angle of [bearing, ...angles]) {
        const spot = { x: person.x + radius * Math.cos(angle), z: person.z + radius * Math.sin(angle) };
        if (!walkable(spot) || !canTalk(spot, person)) continue;
        const route = path(from, spot);
        if (route && canTalk(route.at(-1) || from, person)) return route;
      }
    }
    return null;
  }
  return { walkable, path, reach, clear, cols, rows, blocked, canTalk, conversationPath };
}

// The plan as one player sees it: their own room's furniture and layout, and the
// street outside the lodge for an off-campus area (see towns.js).
// A hostel for the other gender: the lobby is open to visitors, with a rope across each way in.
export function visitorPlan(plan) {
  const hall = plan.floors[0], stops = [['rope', -0.55, 1.5, 0], ['rope', 0.55, 1.5, 0], ['rope', -4.5, 5.2, 90], ['rope', 4.5, 5.2, 90]];
  return { ...plan, visitor: true, floors: [{ ...hall, items: [...hall.items, ...stops],
    stations: hall.stations.filter((s) => s.id === 'shop').map((s) => ({ ...s, label: 'Porter & hostel shop', pattern: 'Buy noodles|porter|visitors' })),
    people: [...hall.people, [1.2, 6.2, 0, 'stand', 'student', 'chat'], [1.9, 5.5, 230, 'stand', 'student', 'chat']] }] };
}
// `alone`: only your own home, cut out of its street or hostel (my-home.js).
// `yard`: { dry, empty } for a hostel with the water yard behind it (hostel-yard.js).
export function planFor(type, { alone = false, yard = null, ...o } = {}) { const whole = wholePlan(type, o), plan = yard && whole && type === 'hostel' && !o.visitor ? withYard(whole, yard) : whole; return alone && plan ? justHome(plan) : plan; }
function wholePlan(type, { vip = true, room = null, area = null, visitor = false, house = null, household = null, car = null } = {}) {
  if (visitor && type === 'hostel') return visitorPlan(planFor(type));
  if (CLUBS[type]) return { ...clubPlan(type, vip), type };
  const own = type === 'lodge' && HOUSE_PLANS[house] ? house : null, solo = !!own;
  const base = (type === 'lodge' && area && townPlan(area, own ? HOUSE_PLANS[own] : PLANS.lodge, own || '')) || PLANS[type];
  if (!base) return null;
  const made = {
    ...base, type, area, house: own, home: !!room,
    floors: base.floors.map((f) => {
      const ownRoom = f.rooms.find((r) => r.own);
      let items = [...f.items], stations = [...f.stations];
      if (ownRoom) {
        const [x1, z1] = ownRoom.rect, ids = { bed: 'bed', read: 'read' }, grow = type === 'hostel' ? HOSTEL_GROW : undefined;
        if (room || solo) items = [...items.filter((i) => i[5] !== 'own'), ...ownRoomItems(x1, z1, room || { layout: 'cosy', equipped: {} }, ids, solo, grow)];
        const fresh = ownStations(x1, z1, room, ids, { bed: 'Your bed', bedPattern: stations.find((st) => st.id === 'bed').pattern }, solo, grow);
        stations = stations.map((st) => (st.own ? fresh.find((n) => n.id === st.id) : st));
      }
      return { ...f, items, stations, people: [...(f.people || [])], rooms: f.rooms.map((r) => (r.own ? { ...r, name: room ? (type === 'lodge' ? 'Your room' : 'Room 101 · yours') : (solo ? 'Main bedroom' : type === 'lodge' ? 'Lodge room' : r.name) } : r)) };
    }),
  };
  // Your car stands in the compound when it is at home.
  const spot = own && car && HOUSE_PLANS[own].yard.car;
  if (spot) { const [ox, oz] = made.shift, [x, z, r] = spot; made.floors[0].items.push([`car:${car.id}:${car.paint}`, x + ox, z + oz, r, 'mycar']); made.floors[0].stations.push({ id: 'mycar', label: 'Your car', pattern: '^Drive', at: r ? [x + ox, z + oz + 1.35] : [x + ox - 1.4, z + oz] }); }
  const shared = own && room && household ? shareHouse(made, household, room) : made;
  return room && (own || type === 'hostel') ? placeThings(shared, room, base) : shared;
}

// ---------- Everything the student has moved, bought or put away ----------
// Rooms of your own home where you can put things.
export const isYours = (r) => !!r && (r.own || (r.plot && !r.small && /^(Your |Second bedroom|Balcony)/.test(r.name)));
// Furniture that came with the house and can be moved. Beds stay, because a roommate may sleep there.
const LOOSE = new Set(['sofa', 'armchair', 'coffeetable', 'rug', 'tv', 'plant', 'fan', 'shelf', 'dtable', 'fridge', 'wardrobe', 'filing', 'chair', 'readtable', 'bucket', 'drum', 'seats']);
const inside = ([x1, z1, x2, z2], x, z) => x >= x1 && x <= x2 && z >= z1 && z <= z2;
export const corner = (plan) => { for (const f of plan.floors) { const r = f.rooms.find((q) => q.own); if (r) return r.rect; } return [0, 0, 6, 6]; };
// Where you stand to use something: the front first, then the sides, wherever there is floor.
export function standBy(floor, item, entrance = null) {
  const f = footprint(item), a = (item[3] || 0) * Math.PI / 180, room = floor.rooms.find((r) => inside(r.rect, item[1], item[2]))?.rect; if (!room) return null;
  const solid = [...floor.items.map(footprint).filter((r) => r.blocks), ...wallPieces(floor, entrance).filter((p) => !p.door).map((p) => ({ x1: Math.min(p.x1, p.x2) - WALL / 2, x2: Math.max(p.x1, p.x2) + WALL / 2, z1: Math.min(p.z1, p.z2) - WALL / 2, z2: Math.max(p.z1, p.z2) + WALL / 2 }))];
  const free = (x, z) => inside(room, x, z) && !solid.some((r) => x > r.x1 - RADIUS && x < r.x2 + RADIUS && z > r.z1 - RADIUS && z < r.z2 + RADIUS);
  const hw = (f.x2 - f.x1) / 2, hd = (f.z2 - f.z1) / 2;
  for (const gap of [0.4, 0.65]) for (const turn of [0, 1, 3, 2]) { const b = a + turn * Math.PI / 2, dx = Math.round(Math.sin(b)), dz = Math.round(Math.cos(b));
    for (const slide of [0, 0.5, -0.5, 0.85, -0.85]) { const x = item[1] + dx * (hw + gap) + dz * slide * hw, z = item[2] + dz * (hd + gap) + dx * slide * hd; if (free(x, z)) return [x, z]; } }
  return null;
}
function placeThings(plan, room, base) {
  const [x0, z0] = corner(plan), place = room.place || {}, floors = plan.floors.map((f) => ({ ...f, items: [], stations: [...f.stations] })), moved = [];
  const put = (ref, item) => {
    const p = place[ref]; if (p === 0) return;
    if (!p || !floors[p[0]]) return void floors[item.f].items.push([...item.i.slice(0, 3), item.i[3] || 0, item.i[4] || null, 'own', ref]);
    const it = [item.i[0], x0 + p[1], z0 + p[2], p[3], item.i[4] || null, 'own', ref]; floors[p[0]].items.push(it); moved.push([p[0], it]);
  };
  plan.floors.forEach((f, fi) => f.items.forEach((i) => {
    const n = base.floors[fi].items.indexOf(i);
    if (typeof i[6] === 'string') put(i[6], { f: fi, i });
    else if (plan.house && !i[4] && i[5] !== 'own' && n >= 0 && LOOSE.has(i[0]) && isYours(f.rooms.find((r) => r.plot && inside(r.rect, i[1], i[2])))) put(`h${fi}-${n}`, { f: fi, i });
    else floors[fi].items.push(i);
  }));
  for (const [ref, id] of Object.entries(room.things || {})) { const p = place[ref]; if (p && floors[p[0]]) { const it = [`x:${id}`, x0 + p[1], z0 + p[2], p[3], thingById(id).use ? ref : null, 'own', ref]; floors[p[0]].items.push(it); if (it[4]) moved.push([p[0], it]); } }
  for (const [ref, p] of Object.entries(place)) if (ref.startsWith('g-') && p && floors[p[0]]) floors[p[0]].items.push([`g:${ref.slice(2)}`, x0 + p[1], z0 + p[2], p[3], null, 'own', ref]);
  // The spots where you sleep, read and use things follow the furniture.
  for (const [fi, it] of moved) {
    const at = standBy(floors[fi], it, fi ? null : plan.entrance); if (!at) continue;
    const thing = it[0].startsWith('x:') && thingById(it[0].slice(2));
    if (thing) { if (thing.use) floors[fi].stations.push({ id: it[6], label: thing.use, pattern: `on your ${thing.use}|with your ${thing.use}|from your ${thing.use}`, at, own: true, thing: true }); continue; }
    if (it[4] !== 'bed' && !(it[4] === 'read' && (it[6] === 'seat' || !room.equipped?.seat))) continue;
    const from = floors.find((f) => f.stations.some((s) => s.id === it[4])), old = from?.stations.find((s) => s.id === it[4]); if (!old) continue;
    from.stations = from.stations.filter((s) => s !== old); floors[fi].stations.push({ ...old, at });
  }
  return { ...plan, floors };
}
// Real players living together: a bed for each guest, and `bed` always means your own one.
function shareHouse(plan, { slot = 0, host, others = [], names = {} }, room) {
  const beds = GUEST_BEDS[plan.house], [ox, oz] = plan.shift || [0, 0], extra = EXTRA_BED[room.layout] || EXTRA_BED.cosy;
  const floors = plan.floors.map((f) => ({ ...f, items: [...f.items], stations: [...f.stations] })), home = floors.find((f) => f.rooms.some((r) => r.own)), [x1, z1] = home.rooms.find((r) => r.own).rect;
  for (const n of [...new Set([...others, slot])].filter((n) => n > 0 && beds[n - 1])) {
    const B = beds[n - 1], f = B.room ? home : floors[B.floor || 0], at = B.room ? [x1 + extra[0], z1 + extra[1]] : [B.at[0] + ox, B.at[1] + oz], stand = B.room ? [x1 + extra[3], z1 + extra[4]] : [B.stand[0] + ox, B.stand[1] + oz];
    if (B.room) f.items.push(['bed', ...at, 0, null, 'own']);
    if (n !== slot) continue;
    // The host's bed is not yours: move the bed station to this one.
    const old = home.stations.find((s) => s.id === 'bed');
    home.stations = home.stations.filter((s) => s !== old);
    home.items = home.items.map((i) => (i[4] === 'bed' ? [...i.slice(0, 4), null, ...i.slice(5)] : i));
    f.items = f.items.map((i) => (i[0] === 'bed' && Math.abs(i[1] - at[0]) < 0.01 && Math.abs(i[2] - at[1]) < 0.01 ? [i[0], i[1], i[2], i[3] || 0, 'bed', ...i.slice(5)] : i));
    f.stations.push({ ...old, at: stand });
  }
  if (slot) for (const f of floors) f.rooms = f.rooms.map((r) => (r.own ? { ...r, name: beds[slot - 1]?.room ? 'Your shared room' : `@${host}’s room` } : r));
  else if (others.some((n) => beds[n - 1]?.room)) for (const f of floors) f.rooms = f.rooms.map((r) => (r.own ? { ...r, name: 'Your shared room' } : r));
  return { ...plan, floors, household: names };
}

export function interiorStations(type, opts) {
  const plan = opts ? planFor(type, opts) : PLANS[type];
  if (!plan) return [];
  return plan.floors.flatMap((f, floor) => f.stations.map((s) => ({ ...s, floor, floorName: f.name, approach: { x: s.at[0], z: s.at[1] } })));
}
