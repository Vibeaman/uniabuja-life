// The houses you can live in off campus. Each is written on the same 18 m by 12 m plot as the old lodge
// (x -9..9, z -6..6, gate on the front edge at `entrance`) and set down at the end of the street by
// towns.js. The room marked `own` is always 6 m by 6 m with its door in the middle of its back wall.
// `yard` says where the generator, bench and neighbour go, so they never stand in the gateway.
const own = (rect = [-9, 0, -3, 6], floor = 'cement') => ({ name: 'Your room', rect, floor, own: true });
const bed = { id: 'bed', label: 'Your bed', pattern: 'Sleep at your lodge', at: [0, 0], own: true };
const read = { id: 'read', label: 'Reading table', pattern: '\\bRead|Plug in', at: [0, 0], own: true };
const home = (toilet, bath, cook, shared) => [bed, read,
  { id: 'toilet', label: shared ? 'Shared toilet' : 'Your toilet', pattern: 'toilet at your lodge', at: toilet },
  { id: 'bath', label: shared ? 'Shared bathroom' : 'Your bathroom', pattern: 'Bath at your lodge', at: bath },
  { id: 'cook', label: shared ? 'Shared kitchen' : 'Your kitchen', pattern: 'Cook|Soak garri|Eat from your pot', at: cook }];

export const HOUSE_PLANS = {
  // One long passage, rooms facing rooms, and one toilet for everybody.
  faceme: {
    entrance: 3, sign: 'Face-me-I-face-you',
    floors: [{
      rooms: [own(), { name: 'Room 2', rect: [-3, 0, 1, 6], floor: 'cement' }, { name: 'Compound yard', rect: [1, 0, 9, 6], floor: 'dirt' },
        { name: 'Passage', rect: [-9, -2, 9, 0], floor: 'cement', small: true },
        { name: 'Room 3', rect: [-9, -6, -5, -2], floor: 'cement' }, { name: 'Room 4', rect: [-5, -6, -1, -2], floor: 'cement' },
        { name: 'Shared toilet', rect: [-1, -6, 1.5, -2], floor: 'blue' }, { name: 'Shared bathroom', rect: [1.5, -6, 4.5, -2], floor: 'blue' }, { name: 'Shared kitchen', rect: [4.5, -6, 9, -2], floor: 'cement' }],
      walls: [[-9, 0, 1, 0, [[-6, 1.4], [-1, 1.4]]], [1, 0, 9, 0, [[3, 1.8]]], [-3, 0, -3, 6], [1, 0, 1, 6],
        [-9, -2, 9, -2, [[-7, 1.4], [-3, 1.4], [0.25, 1.4], [3, 1.4], [6.75, 1.4]]], [-5, -6, -5, -2], [-1, -6, -1, -2], [1.5, -6, 1.5, -2], [4.5, -6, 4.5, -2]],
      items: [['bed', -2.4, 4.9], ['wardrobe', 0.4, 5.6, 180], ['bucket', -2.6, 0.5], ['fan', 0.6, 3.4],
        ['bed', -8.4, -4.9], ['chair', -6.4, -5.5], ['bucket', -5.4, -5.5], ['bed', -4.4, -4.9], ['tv', -2.2, -5.65], ['bucket', -1.4, -2.6],
        ['wc', 0.25, -5.27, 0, 'toilet'], ['bucket', 1.1, -5.5], ['shower', 2.2, -5.37, 0, 'bath'], ['drum', 4.05, -5.5, 0, 'bath'], ['bucket', 3.3, -5.6],
        ['kerosene', 5.4, -5.55, 0, 'cook'], ['kerosene', 7.1, -5.55, 0, 'cook'], ['drum', 8.5, -5.5], ['bucket', 4.9, -2.6], ['bucket', 8.6, -2.6],
        ['drum', 1.6, 5.5], ['bucket', 2.4, 5.6], ['clothesrail', 8.6, 3.0, 90]],
      stations: home([0.25, -3.7], [3, -3.8], [6.2, -4.4], true),
      people: [[0.35, -1.1, 180, 'stand', 'neighbour', 'phone'], [1.35, -0.8, 250, 'stand', 'neighbour', 'chat'], [-6.3, -3.6, 0, 'stand', 'neighbour'], [6.3, -4.75, 180, 'stand', 'cook'], [-1, 3.6, 200, 'stand', 'student', 'phone']],
    }],
    yard: { gen: [7.9, 4.9], pay: [7.0, 3.8], bench: [6.4, 0.9], person: [5.6, 4.9], car: [6.1, 2.3, 90] },
  },
  // One room, and nobody else in your toilet.
  selfcon: {
    entrance: 3, sign: 'Self-contain',
    floors: [{
      rooms: [own(undefined, 'tile'), { name: 'Your corridor', rect: [-9, -2, -3, 0], floor: 'tile', small: true },
        { name: 'Your bathroom', rect: [-9, -6, -6, -2], floor: 'blue' }, { name: 'Your kitchenette', rect: [-6, -6, -3, -2], floor: 'tile' },
        { name: 'Compound yard', rect: [-3, -2, 9, 6], floor: 'pavers' }, { name: 'Next self-contain', rect: [-3, -6, 3, -2], floor: 'tile' }, { name: 'Corner self-contain', rect: [3, -6, 9, -2], floor: 'tile' }],
      walls: [[-9, 0, -3, 0, [[-6, 1.4]]], [-3, -6, -3, 6, [[-1, 1.4]]], [-9, -2, 9, -2, [[-7.5, 1.4], [-4.5, 1.4], [0, 1.4], [6, 1.4]]], [-6, -6, -6, -2], [3, -6, 3, -2]],
      items: [['wc', -8.35, -5.27, 0, 'toilet'], ['shower', -6.7, -5.37, 0, 'bath'], ['bucket', -8.6, -2.6], ['prep', -4.85, -5.5, 0, 'cook'], ['sink', -3.4, -3.6, 270], ['cylinder', -3.4, -5.6],
        ['bed', -2.4, -4.9], ['tv', 0.6, -5.65], ['armchair', 2.4, -3.2, 270], ['bed', 8.4, -4.9], ['wardrobe', 6.2, -5.6], ['plant', 3.5, -5.6],
        ['tree', -2.3, 5.2], ['plant', 8.5, -1.4], ['plant', -2.5, 0.7]],
      stations: home([-8.2, -3.6], [-6.7, -3.6], [-4.85, -4.4]),
      people: [[0.4, -3.7, 0, 'stand', 'neighbour'], [6.4, -3.7, 270, 'stand', 'student', 'phone'], [1.2, 3.2, 90, 'stand', 'student', 'chat']],
    }],
    yard: { gen: [7.9, 4.9], pay: [7.0, 3.8], bench: [7.0, 0.9], person: [5.6, 4.9], car: [6.7, 2.5, 90] },
  },
  // A bedroom and your own parlour.
  mini: {
    entrance: 6, sign: 'Mini flat',
    floors: [{
      rooms: [own(undefined, 'tile'), { name: 'Your corridor', rect: [-9, -2, -3, 0], floor: 'tile', small: true }, { name: 'Your parlour', rect: [-3, -2, 3, 6], floor: 'checker' },
        { name: 'Your bathroom', rect: [-9, -6, -5, -2], floor: 'blue' }, { name: 'Your kitchen', rect: [-5, -6, -1, -2], floor: 'tile' }, { name: 'Your store', rect: [-1, -6, 3, -2], floor: 'cement' },
        { name: 'Compound yard', rect: [3, -6, 9, 6], floor: 'pavers' }],
      walls: [[-9, 0, -3, 0, [[-6, 1.4]]], [-3, -2, -3, 6, [[-1, 1.4]]], [3, -6, 3, 6, [[1.2, 1.5]]], [-9, -2, 3, -2, [[-7, 1.4], [-2, 1.3], [1, 1.4]]], [-5, -6, -5, -2], [-1, -6, -1, -2]],
      items: [['sofa', -2.4, 3.2, 90], ['coffeetable', -0.8, 3.2, 90], ['rug', -0.6, 3.2, 90], ['tv', 2.65, 3.4, 270], ['armchair', 0, 5.45, 180], ['plant', 2.6, 5.6], ['fan', -2.6, 5.6],
        ['wc', -8.35, -5.27, 0, 'toilet'], ['shower', -6.6, -5.37, 0, 'bath'], ['basins', -5.4, -3.6, 270], ['kcounter', -3.1, -5.55, 0, 'cook'], ['fridge', -4.55, -3.3, 90],
        ['filing', 0.2, -5.6], ['cylinder', 2.6, -5.5], ['drum', 1.4, -5.5], ['tree', 8.3, -5.0], ['plant', 3.5, 5.5], ['drum', 3.6, -5.4]],
      stations: home([-8.2, -3.6], [-6.6, -3.6], [-3.1, -4.4]),
      people: [[4.6, -3.0, 0, 'stand', 'neighbour']],
    }],
    yard: { gen: [8.3, 2.6], pay: [7.2, 2.2], bench: [8.6, -1.6, 270], person: [7.9, 4.6], car: [7.1, -2.1, 0] },
  },
  flat: {
    entrance: 6.5, sign: '2-bedroom flat',
    floors: [{
      rooms: [own(undefined, 'wood'), { name: 'Your parlour', rect: [-3, 0, 4, 6], floor: 'checker' }, { name: 'Your corridor', rect: [-9, -2, 4, 0], floor: 'terrazzo', small: true },
        { name: 'Second bedroom', rect: [-9, -6, -4.5, -2], floor: 'wood' }, { name: 'Your bathroom', rect: [-4.5, -6, -1.5, -2], floor: 'blue' }, { name: 'Your kitchen', rect: [-1.5, -6, 4, -2], floor: 'tile' },
        { name: 'Compound yard', rect: [4, -6, 9, 6], floor: 'pavers' }],
      walls: [[-9, 0, 4, 0, [[-6, 1.4], [0.4, 1.8]]], [-3, 0, -3, 6], [4, -6, 4, 6, [[3, 1.5]]], [-9, -2, 4, -2, [[-6.75, 1.4], [-3, 1.4], [1.2, 1.4]]], [-4.5, -6, -4.5, -2], [-1.5, -6, -1.5, -2]],
      items: [['sofa', 0.4, 5.4, 180], ['coffeetable', 0.4, 4.1], ['rug', 0.4, 3.9], ['armchair', -2.4, 3.6, 90], ['tv', 2.6, 0.4], ['plant', 3.55, 5.55], ['shelf', -2.65, 1.6, 90],
        ['bed', -8.4, -4.9], ['wardrobe', -6.2, -5.6], ['readtable', -5.0, -4.2, 270], ['wc', -3.85, -5.27, 0, 'toilet'], ['shower', -2.2, -5.37, 0, 'bath'],
        ['kcounter', 0.1, -5.55, 0, 'cook'], ['fridge', 2.4, -5.55], ['dtable', 3.0, -3.3], ['tree', 8.2, -5.0], ['plant', 4.5, 5.5]],
      stations: home([-3.7, -3.6], [-2.3, -3.6], [0.1, -4.4]),
      people: [[5.6, -3.4, 0, 'stand', 'neighbour']],
    }],
    yard: { gen: [8.4, 1.6], pay: [7.4, 1.2], bench: [8.6, -1.8, 270], person: [8.4, 4.4], car: [6.9, -2.1, 0] },
  },
  // Upstairs and downstairs.
  duplex: {
    entrance: 6.5, sign: 'Duplex', landing: [3, -1],
    floors: [{
      rooms: [{ name: 'Your parlour', rect: [-9, 0, 0, 6], floor: 'wood' }, { name: 'Your dining room', rect: [0, 0, 4, 6], floor: 'wood' }, { name: 'Your hall', rect: [-9, -2, 4, 0], floor: 'terrazzo', small: true },
        { name: 'Your kitchen', rect: [-9, -6, -4, -2], floor: 'checker' }, { name: 'Guest toilet', rect: [-4, -6, -1.5, -2], floor: 'blue' }, { name: 'Stairs', rect: [-1.5, -6, 4, -2], floor: 'terrazzo', small: true },
        { name: 'Compound yard', rect: [4, -6, 9, 6], floor: 'pavers' }],
      walls: [[-9, 0, 4, 0, [[-4.5, 2], [2, 1.6]]], [0, 0, 0, 6, [[2.6, 2]]], [4, -6, 4, 6, [[-1, 1.5]]], [-9, -2, -1.5, -2, [[-6.5, 1.4], [-2.75, 1.2]]], [-4, -6, -4, -2], [-1.5, -6, -1.5, -2]],
      items: [['sofa', -4.6, 5.4, 180], ['sofa', -8.4, 3.0, 90], ['coffeetable', -4.8, 3.4], ['rug', -4.8, 3.3], ['tv', -1.2, 5.6, 180], ['armchair', -1.0, 3.9, 270], ['plant', -8.5, 5.5], ['shelf', -7.6, 0.4],
        ['dtable', 2.2, 3.9], ['plant', 3.5, 5.5], ['filing', 0.5, 5.6],
        ['kcounter', -7.2, -5.55, 0, 'cook'], ['fridge', -5.0, -5.55], ['prep', -4.5, -3.6, 270], ['wc', -3.3, -5.27, 0, 'guest'], ['plant', -0.9, -5.5], ['stairs', 3.0, -4.0, 0, 'stairs'],
        ['tree', 8.2, -5.0], ['plant', 4.5, 5.5], ['plant', 4.5, 0.6]],
      stations: [{ id: 'cook', label: 'Your kitchen', pattern: 'Cook|Soak garri|Eat from your pot', at: [-7.2, -4.4] }, { id: 'guest', label: 'Guest toilet', pattern: 'toilet at your lodge', at: [-3.2, -3.6] }],
      people: [[5.8, -4.0, 0, 'stand', 'security']],
    }, {
      name: 'Upstairs',
      rooms: [own(undefined, 'wood'), { name: 'Second bedroom', rect: [-3, 0, 4, 6], floor: 'wood' }, { name: 'Landing', rect: [-9, -2, 4, 0], floor: 'terrazzo', small: true },
        { name: 'Your bathroom', rect: [-9, -6, -5, -2], floor: 'blue' }, { name: 'Your study', rect: [-5, -6, -1.5, -2], floor: 'wood' }, { name: 'Stairs', rect: [-1.5, -6, 4, -2], floor: 'terrazzo', small: true },
        { name: 'Balcony', rect: [4, -2, 9, 6], floor: 'pavers' }],
      walls: [[-9, -6, -9, 6], [-9, -6, 4, -6], [-9, 6, 4, 6], [-9, 0, 4, 0, [[-6, 1.4], [0, 1.4]]], [-3, 0, -3, 6], [4, -6, 4, 6, [[-1, 1.5]]], [-9, -2, -1.5, -2, [[-7, 1.4], [-3.2, 1.4]]], [-5, -6, -5, -2], [-1.5, -6, -1.5, -2],
        [4, -2, 9, -2, [], 0.9], [9, -2, 9, 6, [], 0.9], [4, 6, 9, 6, [], 0.9]],
      items: [['bed', -2.3, 4.8], ['bed', 3.35, 4.8], ['wardrobe', 0.5, 5.6, 180], ['rug', 0.5, 3.4], ['tv', 2.6, 0.4],
        ['wc', -8.35, -5.27, 0, 'toilet'], ['shower', -6.6, -5.37, 0, 'bath'], ['basins', -5.4, -3.6, 270], ['readtable', -3.2, -5.55], ['chair', -3.2, -4.8, 180], ['filing', -4.6, -5.6], ['plant', -0.9, -5.5], ['stairsdown', 3.0, -4.0, 0, 'stairs'],
        ['seats', 8.4, 2.0, 270], ['plant', 8.5, 5.5], ['plant', 4.6, 5.5]],
      stations: [bed, read, { id: 'toilet', label: 'Your toilet', pattern: 'toilet at your lodge', at: [-8.2, -3.6] }, { id: 'bath', label: 'Your bathroom', pattern: 'Bath at your lodge', at: [-6.6, -3.6] }],
      people: [],
    }],
    yard: { gen: [8.4, 1.6], pay: [7.4, 1.2], bench: [8.6, -1.8, 270], person: [8.4, 4.4], car: [7.1, -2.1, 0] },
  },
};
// Where furniture goes when nobody shares your room: the bed takes the corner the roommate's bunk has in a hostel.
// Wall art is drawn 2.45 m behind its own centre, so `decor` at x 2.55 facing right hangs on the left wall.
export const SOLO_LAYOUTS = {
  cosy: { bed: [0.76, 4.76, 0], desk: [5.0, 5.55, 180], seat: [5.0, 4.8, 180], rug: [3.0, 2.8, 0], light: [1.75, 5.65, 0], plant: [0.4, 1.4, 0], shelf: [5.72, 3.3, 270], decor: [2.55, 2.4, 90], bedAt: [0.95, 3.1], readAt: [4.25, 4.8] },
  study: { bed: [0.76, 4.76, 0], desk: [5.6, 3.6, 270], seat: [4.95, 3.6, 270], rug: [3.0, 2.6, 0], light: [5.6, 5.5, 0], plant: [0.4, 1.4, 0], shelf: [4.3, 5.72, 180], decor: [2.55, 2.4, 90], bedAt: [0.95, 3.1], readAt: [4.95, 2.85] },
  open: { bed: [1.25, 5.24, 90], desk: [5.0, 5.55, 180], seat: [5.0, 4.8, 180], rug: [3.0, 2.4, 0], light: [2.64, 5.7, 0], plant: [0.4, 0.5, 0], shelf: [5.72, 3.3, 270], decor: [2.55, 2.6, 90], bedAt: [1.25, 4.1], readAt: [4.25, 4.8] },
};

// Where each guest sleeps: [floor, x, z, rotation, where you stand]. `room` beds are extra ones put in the
// host's own bedroom; the others are already there. Every bed is for one person.
const inRoom = { room: true };
export const GUEST_BEDS = {
  faceme: [inRoom], selfcon: [inRoom], mini: [inRoom],
  flat: [{ at: [-8.4, -4.9], stand: [-7.4, -3.4], name: 'Second bedroom' }, inRoom],
  duplex: [{ floor: 1, at: [-2.3, 4.8], stand: [-1.2, 3.4], name: 'Second bedroom' }, { floor: 1, at: [3.35, 4.8], stand: [2.3, 3.4], name: 'Second bedroom' }, { floor: 1, room: true }],
};
export const EXTRA_BED = { cosy: [2.78, 4.92, 0, 2.78, 3.45], study: [2.78, 4.92, 0, 2.78, 3.45], open: [3.42, 4.92, 0, 3.42, 3.45] };
