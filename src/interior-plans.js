// Stylized game floor plans, not surveyed university interiors.
// Units are metres. Every building is 18 m wide (x -9..9) and 12 m deep (z -6..6);
// the entrance is on the front wall (z = +6). Front rooms sit at z 0..6, a corridor
// at z -2..0 and back rooms at z -6..-2. Furniture is [kind, x, z, rotationDeg, stationId].
// Rotation 0 means the item faces +z (towards the entrance / camera).

export const W = 18, D = 12, WALL = 0.16, CELL = 0.5, RADIUS = 0.25;

// Footprint [width along x, depth along z] at rotation 0, and whether it blocks walking.
export const FOOTPRINTS = {
  bunk: [1.0, 2.0], bed: [1.0, 2.0], hbed: [1.0, 2.0], wardrobe: [1.0, 0.6], locker: [0.5, 0.5],
  readtable: [1.2, 0.7], chair: [0.5, 0.5, false], sofa: [2.0, 0.9], armchair: [0.9, 0.9], coffeetable: [1.2, 0.6],
  tv: [1.6, 0.5], rug: [2.4, 1.6, false], counter: [2.0, 0.7], kcounter: [3.0, 0.7], fridge: [0.8, 0.7],
  drinks: [0.8, 0.7], sink: [1.2, 0.5], wc: [1.1, 1.3], shower: [1.1, 1.1], basins: [2.0, 0.5],
  bucket: [0.4, 0.4, false], notice: [1.6, 0.1, false], bench: [1.6, 0.5], water: [0.4, 0.4], plant: [0.5, 0.5],
  shelf: [2.4, 0.5], shelf2: [2.4, 0.8], longtable: [3.0, 2.2], carrel: [1.0, 1.3], pcdesk: [1.2, 1.2],
  copier: [0.9, 0.7], deskrow: [4.0, 0.9], lectern: [0.6, 0.6], board: [3.0, 0.1, false], screen: [2.4, 0.1, false],
  odesk: [1.6, 1.3], filing: [0.6, 0.5], dtable: [1.2, 1.2], serve: [4.0, 0.8], stove: [1.6, 0.9], prep: [2.0, 0.8],
  tabletennis: [2.7, 1.5], conftable: [4.4, 2.0], ballot: [0.6, 0.6], couch: [0.7, 1.9], curtain: [0.1, 1.8, false],
  medshelf: [2.0, 0.5], seats: [2.4, 0.6], podium: [1.2, 0.8], flag: [0.4, 0.4], gametable: [1.0, 1.0],
  turnstile: [0.8, 0.4, false], cylinder: [0.4, 0.4], studio: [2.0, 1.2], banner: [2.4, 0.1, false],
  stairs: [1.8, 3.6], stairsdown: [1.8, 3.6],
};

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
  hostel: {
    name: 'Hostel', entrance: 0,
    floors: [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Common room', rect: [-9, 0, -3, 6], floor: 'checker' },
          { name: 'Lobby', rect: [-3, 0, 3, 6], floor: 'terrazzo' },
          { name: 'Kitchen', rect: [3, 0, 9, 6], floor: 'tile' },
          corridor(),
          { name: 'Toilets', rect: [-9, -6, -3, -2], floor: 'blue' },
          { name: 'Showers', rect: [-3, -6, 3, -2], floor: 'blue' },
          stairRoom(),
        ],
        walls: [[-9, 0, 9, 0, [[-4.5, 1.4], [0, 1.6]]], [-3, 0, -3, 6, [[3.2, 1.4]]], [3, 0, 3, 6, [[3.2, 1.4]]],
          [-9, -2, 3, -2, [[-6, 1.4], [0, 1.4]]], [-3, -6, -3, -2], [3, -6, 3, -2]],
        items: [
          ['tv', -7, 0.3, 0, 'gist'], ['sofa', -7, 3.1, 180, 'gist'], ['coffeetable', -7, 1.9], ['rug', -7, 2.2], ['armchair', -8.45, 1.9, 90, 'gist'],
          ['gametable', -4.3, 5.0], ['plant', -8.6, 5.6], ['notice', -5.5, 5.92, 180],
          ['counter', -1.9, 1.0, 0, 'shop'], ['notice', 1.6, 0.12], ['water', 2.6, 0.45], ['bench', -1.7, 5.55, 180], ['bench', 1.7, 5.55, 180],
          ['plant', 2.6, 4.6], ['plant', -2.6, 4.6],
          ['kcounter', 8.6, 2.6, 270, 'cook'], ['fridge', 8.55, 5.3, 270, 'cook'], ['sink', 5.5, 0.35], ['dtable', 5.2, 3.8], ['cylinder', 8.6, 0.5],
          ['plant', -8.6, -1.0], ['notice', -1.5, -0.12, 180],
          ...toiletRow([-8.35, -7.15, -5.95]).map((i) => [...i, 0, 'toilet']), ['basins', -3.35, -4.0, 270, 'toilet'],
          ...showerRow([-2.3, -1.1, 0.1]).map((i) => [...i, 0, 'shower']), ['bench', 2.25, -3.6, 270], ['bucket', 1.5, -5.4], ['bucket', 2.4, -5.4],
          stairsUp(),
        ],
        stations: [
          { id: 'gist', label: 'Common room', pattern: 'Gist', at: [-5.3, 3.1] },
          { id: 'shop', label: 'Hostel shop', pattern: 'Buy noodles', at: [-1.9, 1.9] },
          { id: 'cook', label: 'Kitchen', pattern: 'Cook', at: [7.5, 2.6] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [-5.0, -3.4] },
          { id: 'shower', label: 'Showers', pattern: 'bath', at: [-0.5, -3.6] },
        ],
        people: [[-7.4, 3.15, 180, 'sit'], [-6.5, 3.15, 180, 'sit'], [-1.9, 0.35, 0, 'stand'], [7.85, 2.2, 90, 'stand'], [-4.3, 4.35, 0, 'sit'], [1.4, -0.9, 90, 'walk']],
      },
      {
        name: 'First floor',
        rooms: [
          { name: 'Room 101 · yours', rect: [-9, 0, -3, 6], floor: 'wood' },
          { name: 'Room 102', rect: [-3, 0, 3, 6], floor: 'checker' },
          { name: 'Room 103', rect: [3, 0, 9, 6], floor: 'wood' },
          corridor(),
          { name: 'Room 104', rect: [-9, -6, -3, -2], floor: 'checker' },
          { name: 'Bathroom', rect: [-3, -6, 3, -2], floor: 'blue' },
          stairRoom(),
        ],
        walls: [[-9, 0, 9, 0, [[-6, 1.4], [0, 1.4], [6, 1.4]]], [-3, 0, -3, 6], [3, 0, 3, 6],
          [-9, -2, 3, -2, [[-6, 1.4], [0, 1.4]]], [-3, -6, -3, -2], [3, -6, 3, -2]],
        items: [
          ...frontBedroom(-9, -3, 'bed'), ...frontBedroom(-3, 3, 'roommates').map((i) => i[4] === 'read' ? [...i.slice(0, 4), 'roommates'] : i), ...frontBedroom(3, 9),
          ...backBedroom(-9, -3),
          ...toiletRow([-2.35, -1.15]).map((i) => [...i, 0, 'bath']), ...showerRow([0.55, 1.75]).map((i) => [...i, 0, 'bath']), ['basins', 2.65, -3.2, 270, 'bath'],
          ['plant', -8.6, -1.0], stairsDown(),
        ],
        stations: [
          { id: 'bed', label: 'Your bunk bed', pattern: 'Sleep|nap', at: [-7.8, 3.3] },
          { id: 'read', label: 'Reading table', pattern: 'Read', at: [-4.0, 4.5] },
          { id: 'roommates', label: 'Room 102 · roommates', pattern: 'Gist', at: [0, 2.5] },
          { id: 'bath', label: 'Upstairs bathroom', pattern: 'bath|toilet', at: [0, -3.6] },
        ],
        people: [[1.6, 4.2, 0, 'sit'], [-0.6, 3.0, 90, 'stand'], [5.0, 3.3, 180, 'sit'], [-8.0, -3.1, 0, 'stand']],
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
          { id: 'lecture', label: 'Lecture hall', pattern: 'Attend', at: [-6.6, 0] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [2.0, -3.6] },
        ],
        people: [[-7.7, 0.4, 90, 'stand'], [-4.5, -3.2, 270, 'sit'], [-3.2, 3.0, 270, 'sit'], [-5.8, 4.2, 270, 'sit'], [-1.9, -4.4, 270, 'sit'], [7.6, 5.1, 180, 'sit'], [2.3, 3.4, 0, 'stand']],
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
          { id: 'lecturer', label: "Lecturer's office", pattern: 'lecturer', at: [-6, 2.4] },
          { id: 'cbt', label: 'CBT lab', pattern: 'Write test', at: [-4.5, -3.3] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [2.0, -3.6] },
        ],
        people: [[-6, 4.95, 180, 'sit'], [0, 4.95, 180, 'sit'], [6, 4.95, 180, 'sit'], [-7.0, -4.75, 180, 'sit'], [-2.0, -4.75, 180, 'sit'], [-3.3, -4.75, 180, 'sit']],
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
          { id: 'reading', label: 'Reading hall', pattern: 'Group study', at: [-3.0, -0.8] },
          { id: 'copy', label: 'Photocopy centre', pattern: 'Photocopy', at: [7.0, 1.5] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [0.5, -3.4] },
        ],
        people: [[-5.6, -1.9, 180, 'sit'], [-4.4, -3.3, 0, 'sit'], [-5.6, 1.7, 180, 'sit'], [-4.4, 0.3, 0, 'sit'], [1.9, 0.35, 0, 'stand'], [7.0, 3.1, 180, 'stand'], [-8.0, 3.0, 270, 'stand']],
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
          { id: 'elib', label: 'E-library', pattern: 'Study', at: [6, 1.4] },
          { id: 'carrels', label: 'Quiet carrels', pattern: 'Study alone', at: [-3, -3.4] },
        ],
        people: [[-4.5, 2.6, 270, 'stand'], [5.2, 4.85, 0, 'sit'], [7.8, 2.35, 0, 'sit'], [-6.2, -4.75, 180, 'sit'], [0.2, -4.75, 180, 'sit'], [-2.0, -4.75, 180, 'sit']],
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
          { id: 'food', label: 'Food counter', pattern: 'rice|Amala', at: [-4.4, -0.3] },
          { id: 'snack', label: 'Snack bar', pattern: 'Puff', at: [3.6, -0.4] },
          { id: 'dine', label: 'Dining tables', pattern: 'Hang out', at: [-3.3, 2.8] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [6, -3.4] },
        ],
        people: [[-6.5, -2.1, 0, 'stand'], [-2.3, -2.1, 0, 'stand'], [-4.4, -3.0, 0, 'stand'], [-1.2, -4.6, 180, 'stand'],
          [-7.2, 0.75, 0, 'sit'], [-7.2, 2.05, 180, 'sit'], [2.0, 4.95, 180, 'sit'], [4.6, 0.75, 0, 'sit'], [4.6, 2.05, 180, 'sit'], [-2.0, 3.65, 0, 'sit'], [3.6, -2.05, 0, 'stand']],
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
        people: [[-8.25, 3.0, 90, 'sit'], [7.4, 3.0, 270, 'stand'], [-2.6, 4.9, 180, 'sit'], [1.6, 4.9, 180, 'sit'], [2.3, 0.55, 0, 'stand'], [-6.5, -4.9, 0, 'lie'], [0.0, -3.2, 180, 'stand']],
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
          { id: 'registry', label: 'Registry counter', pattern: 'registration', at: [-4.9, 3.0] },
          { id: 'results', label: 'Results office', pattern: 'results', at: [4.9, 3.0] },
          { id: 'archive', label: 'Records archive', pattern: 'Work-study', at: [-3, -3.0] },
        ],
        people: [[-1.6, 0.4, 0, 'stand'], [-6.75, 1.6, 90, 'stand'], [-6.75, 4.4, 90, 'stand'], [-5.2, 1.6, 270, 'stand'], [-4.6, 1.6, 270, 'stand'], [6.75, 1.6, 270, 'stand'], [0, -3.0, 180, 'sit']],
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
        people: [[-5.0, 5.15, 180, 'sit'], [2.6, 2.5, 0, 'sit'], [4.0, 4.3, 180, 'sit'], [5.4, 2.5, 0, 'sit'], [-7.8, -4.25, 180, 'sit'], [0, -4.0, 0, 'stand']],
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
          { id: 'meeting', label: 'Meeting hall', pattern: 'meeting', at: [-7.2, 0] },
          { id: 'vote', label: 'Ballot box', pattern: 'Vote', at: [-7.2, -4.8] },
          { id: 'tennis', label: 'Games room', pattern: 'tennis', at: [4.4, 4.0] },
          { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [0, -3.6] },
        ],
        people: [[-8.4, 0.6, 90, 'stand'], [-6.6, -2.8, 270, 'sit'], [-5.4, 3.6, 270, 'sit'], [-4.2, -3.8, 270, 'sit'], [6.2, 2.4, 0, 'stand'], [6.2, 5.6, 180, 'stand'], [8.2, 0.55, 0, 'sit']],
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
        people: [[-6, 4.0, 270, 'sit'], [-4, 2.6, 270, 'sit'], [-8.2, 3.2, 90, 'stand'], [4.5, 5.15, 180, 'sit'], [-6.5, -4.4, 180, 'sit'], [0, -4.0, 0, 'stand']],
      },
    ],
  },
};

// Every building type with an interior. Kept for main.js and older callers.
export const INTERIORS = Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p]));

export function footprint([kind, x, z, rot = 0]) {
  const [w, d, blocks = true] = FOOTPRINTS[kind];
  const turned = Math.round(rot / 90) % 2 !== 0;
  const hw = (turned ? d : w) / 2, hd = (turned ? w : d) / 2;
  return { x1: x - hw, x2: x + hw, z1: z - hd, z2: z + hd, blocks };
}

// Wall segments split around their door openings.
export function wallPieces(floor, entrance = null) {
  const segs = [[-W / 2, -D / 2, W / 2, -D / 2, [], true], [-W / 2, -D / 2, -W / 2, D / 2, [], true], [W / 2, -D / 2, W / 2, D / 2, [], true],
    [-W / 2, D / 2, W / 2, D / 2, entrance === null ? [] : [[entrance, 1.6]], true], ...floor.walls.map((w) => [...w.slice(0, 4), w[4] || [], false])];
  const pieces = [];
  for (const [x1, z1, x2, z2, doors, outer] of segs) {
    const horiz = z1 === z2, a = horiz ? x1 : z1, b = horiz ? x2 : z2;
    let cur = a;
    const cuts = doors.map(([c, w]) => [c - w / 2, c + w / 2]).sort((p, q) => p[0] - q[0]);
    for (const [s, e] of [...cuts, [b, b]]) {
      if (s > cur) pieces.push(horiz ? { x1: cur, z1, x2: s, z2, outer } : { x1, z1: cur, x2, z2: s, outer });
      cur = Math.max(cur, e);
    }
    for (const [s, e] of cuts) pieces.push(horiz ? { x1: s, z1, x2: e, z2, door: true, outer } : { x1, z1: s, x2, z2: e, door: true, outer });
  }
  return pieces;
}

export function entryPoint(plan) { return { x: plan.entrance, z: D / 2 - 0.75 }; }
export const landing = () => ({ x: LANDING[0], z: LANDING[1] });

export function buildNav(plan, floorIndex) {
  const floor = plan.floors[floorIndex];
  const cols = W / CELL, rows = D / CELL;
  const blocked = new Uint8Array(cols * rows);
  const rects = [];
  for (const p of wallPieces(floor, floorIndex === 0 ? plan.entrance : null)) if (!p.door) rects.push({ x1: Math.min(p.x1, p.x2) - WALL / 2, x2: Math.max(p.x1, p.x2) + WALL / 2, z1: Math.min(p.z1, p.z2) - WALL / 2, z2: Math.max(p.z1, p.z2) + WALL / 2 });
  for (const it of floor.items) { const f = footprint(it); if (f.blocks) rects.push(f); }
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
  function path(from, to) {
    const s = nearestFree(from), t = nearestFree(to);
    if (!s || !t) return null;
    const prev = new Int32Array(cols * rows).fill(-1), start = s[1] * cols + s[0], goal = t[1] * cols + t[0];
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
    if (prev[goal] === -1) return null;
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
  return { walkable, path, clear, cols, rows, blocked };
}

export function interiorStations(type) {
  const plan = PLANS[type];
  if (!plan) return [];
  return plan.floors.flatMap((f, floor) => f.stations.map((s) => ({ ...s, floor, floorName: f.name, approach: { x: s.at[0], z: s.at[1] } })));
}
