// The yard behind the four hostels that fetch water: a big tank on its stand, a row of taps under it and
// plenty of room to line up. It is added to the ground floor of the plan. Pure data (no DOM or 3D).
export const YARD_Z = -23.5, BACK = -9.5;
export const TAPS = [-5, -3, -1, 1, 3, 5].map((x) => ({ x, z: -19.4, broken: x === 5 }));
const DOOR = [10.9, 1.9];
export function withYard(plan, { dry = false, empty = false } = {}) {
  const [hall, ...up] = plan.floors, lamp = (x, z) => ['streetlight', x, z];
  const yard = {
    ...hall, d: -YARD_Z * 2, edge: [-13, BACK, 13, 9.5], gaps: { front: [[plan.entrance, 1.6]], back: [DOOR] }, bounds: [-13, YARD_Z, 13, 9.9],
    rooms: [...hall.rooms, { name: 'Water yard', rect: [-13, YARD_Z, 13, BACK], floor: 'cement' }],
    walls: [...hall.walls, [-13, YARD_Z, 13, YARD_Z, [], 1.7], [-13, YARD_Z, -13, BACK, [], 1.7], [13, YARD_Z, 13, BACK, [], 1.7]],
    items: [...hall.items, ['watertank', -1, -21.7], ...TAPS.map((t) => [t.broken ? 'tapoff' : 'tap', t.x, t.z, 0, 'fetch']),
      ['drain', 0, -18.75], ['clothesline', -10.2, -14.2, 90], ['clothesline', -8.2, -14.2, 90], ['bench', 8.6, -10.2, 0], ['bench', -4.5, -10.2, 0], ['tree', 11.6, -21.8], ['tree', -11.6, -21.8],
      ['bucket', 7.2, -18.9], ['bucket', 7.7, -18.6], ['bucket', -7.4, -19], ['drum', 9.4, -22.6], ['drum', 8.6, -22.7], lamp(-12.4, -18), lamp(12.4, -18), ...(dry ? [['ruwacart', 10.2, -14.6, 270, 'fetch']] : [])],
    stations: [...hall.stations, { id: 'fetch', label: 'Water taps', pattern: 'Fetch a bucket|mai ruwa', at: [0, -14.4] }],
    people: [...hall.people, ...(dry ? [[11.6, -13.4, 270, 'stand', 'seller']] : [])],
    signs: [...(hall.signs || []), ...(empty ? [['TANK HAS FINISHED', 0, -20.1, 4, false, true]] : [])],
  };
  return { ...plan, yard: true, floors: [yard, ...up] };
}
