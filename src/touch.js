// Touching the furniture: what each thing in a room is called, what it lets you do, and where you sit,
// lie or stand to do it. No DOM or 3D. Things that already did something (your bed, the cooker, the TV)
// keep those actions: `real` finds them by name. `acts` are the small everyday ones.
import { furnitureById } from './rooms.js';
import { thingById } from './decor-catalog.js';
import { footprint } from './interior-plans.js';

export const bare = (kind) => kind.replace(/^(own|art|x|g):/, '');
const t = (label, pose, fx, msg, more = {}) => ({ label, pose, fx, msg, mins: 5, seconds: 12, ...more });
const light = { light: true }, DARK_MSG = 'NEPA has taken light';
const SIT = (name) => [t(`Sit on the ${name}`, 'sit', { energy: 4, fun: 2 }, 'You sat down and breathed. Small rest is still rest.', { seconds: 30, mins: 10 }), t(`Scroll your phone on the ${name}`, 'phone', { fun: 6 }, 'Ten minutes became forty.', { seconds: 30, mins: 15, seat: true })];
const SEATS = { sofa: ['sofa', .55, 2], greysofa: ['sofa', .55, 2], loveseat: ['two-seater', .55, 1.4], vipsofa: ['sofa', .55, 2.6], armchair: ['armchair', .52, 0], beanbag: ['bean bag', .42, 0], stool: ['stool', .48, 0], plasticchair: ['chair', .475, 0], chair: ['chair', .475, 0], bench: ['bench', .48, 1.6], barstool: ['bar stool', .78, 0], seats: ['chairs', .475, 2.4] };
const BEDS = { mattress: ['mattress', .34], bedframe: ['bed', .55], bed: ['bed', .58], bunk: ['bunk bed', .53] };

// [which things, icon, name, existing actions, everyday actions]
const FAMILY = [
  [/^(sofa|greysofa|loveseat|armchair)$/, '🛋️', null, '^Gist with roommates|Watch Nollywood', (k) => SIT(SEATS[k][0])],
  [/^(beanbag|stool|plasticchair|chair|bench|barstool|seats|vipsofa)$/, '🪑', null, null, (k) => SIT(SEATS[k][0])],
  [/^(mattress|bedframe|bed|bunk)$/, '🛏️', null, '^Sleep( at your lodge)?$|^Take a nap|^Hotel suite', (k, { own }) => [
    t('Sit on the bed', 'sit', { energy: 3, fun: 1 }, 'You sat on the bed and thought about life.', { seconds: 25, mins: 10 }), ...(own ? [t('Lie down and look at the ceiling', 'lie', { energy: 5, fun: 1 }, 'The ceiling had no answers, but your back is happy.', { seconds: 30, mins: 15 }), t('Lay your bed', 'interact', { hygiene: 2, fun: 1 }, 'Bedsheet straight, pillow in place. Fine room.')] : [])]],
  [/^(starterdesk|studydesk|readtable)$/, '📖', 'Reading table', 'reading table|business book|^Read ', () => [t('Arrange your books', 'interact', { fun: 1, hygiene: 1 }, 'You found a biro you lost in September.')]],
  [/^(wardrobe|drawers|locker)$/, '🚪', null, null, (k, { own }) => (own ? [t('Change your clothes', 'interact', {}, '', { open: 'wardrobe', seconds: 0 }), t('Fold and arrange your clothes', 'interact', { hygiene: 3, fun: 1 }, 'Everything folded. Your mother would not believe it.')] : [])],
  [/^mirror$/, '🪞', 'Mirror', null, () => [t('Check yourself in the mirror', 'look', { fun: 4 }, 'Fine person. No filter needed.'), t('Fix your hair and face', 'interact', {}, '', { open: 'style', seconds: 0 })]],
  [/^tv$/, '📺', 'TV', '^Watch a film on your TV|on your Game console|^Watch Nollywood', () => [t('Flip through the channels', 'look', { fun: 4 }, 'News, football, Zee World. You settled on nothing.', light)]],
  [/^console$/, '🎮', 'Game console', 'on your Game console', () => []],
  [/^(theatre|speaker)$/, '🔊', 'Speaker', 'Blast Afrobeats', (k) => (k === 'theatre' ? [t('Play soft music', 'interact', { fun: 4, energy: 2 }, 'Low volume, cool head.', light)] : [])],
  [/^treadmill$/, '🏃', 'Treadmill', 'on your Treadmill', () => []], [/^washer$/, '🧺', 'Washing machine', 'Washing machine', () => []],
  [/^microwave$/, '🍲', 'Microwave', 'your Microwave', () => []],
  [/^dispenser$/, '🚰', 'Water dispenser', 'Water dispenser', () => [t('Wash your cup', 'interact', { hygiene: 1 }, 'Clean cup, clean conscience.')]],
  [/^fridge$/, '🧊', 'Fridge', '^Eat from your pot', () => [t('Drink cold water from the fridge', 'drink', { energy: 3, bladder: -5 }, 'So cold it touched your brain.', light), t('Open the fridge and look inside', 'look', { fun: 1 }, 'Still one egg and half an onion.')]],
  [/^(kcounter|kerosene|gas|hotplate|cylinder)$/, '🍳', 'Cooker', '\\bcook\\b|^Eat from your pot|Refill your gas', () => [t('Clean the cooker', 'interact', { hygiene: 2 }, 'The oil stains fought back, but you won.')]],
  [/^sink$/, '🧼', 'Sink', null, () => [t('Wash the plates', 'interact', { hygiene: 3, fun: -1 }, 'Three plates and one stubborn pot. Done.'), t('Wash your hands', 'interact', { hygiene: 4 }, 'Clean hands.')]],
  [/^basins$/, '🚰', 'Wash basin', null, () => [t('Wash your face', 'interact', { hygiene: 6, energy: 2 }, 'Cold water. You are awake now.'), t('Check yourself in the mirror', 'look', { fun: 3 }, 'Fine person. No filter needed.')]],
  [/^(bucket|drum)$/, '🪣', 'Water', null, () => [t('Wash your face', 'interact', { hygiene: 5, energy: 2 }, 'Cold water. You are awake now.')]],
  [/^water$/, '🚰', 'Water dispenser', null, () => [t('Drink some water', 'drink', { energy: 3, bladder: -5 }, 'Pure water, pure joy.')]],
  [/^dining$/, '🍽️', 'Dining table', '^Eat from your pot|^Soak garri', () => [t('Wipe the table', 'interact', { hygiene: 2 }, 'You can see your face in it.')]],
  [/^(coffeetable|centretable|sidetable)$/, '🪵', 'Table', '^Soak garri', () => [t('Wipe the table', 'interact', { hygiene: 2 }, 'You can see your face in it.')]],
  [/^(fan|standfan|solarfan)$/, '🌀', 'Fan', null, (k) => [t('Stand in front of the fan', 'look', { energy: 4, fun: 2 }, 'Abuja heat has left the chat.', k === 'solarfan' ? {} : light)]],
  [/^ac$/, '❄️', 'Air conditioner', null, () => [t('Turn the AC to 16 degrees', 'interact', { energy: 5, fun: 3 }, 'London weather inside your room.', light)]],
  [/^inverter$/, '🔋', 'Inverter', null, () => [t('Check the battery', 'look', { fun: 1 }, 'Green light. NEPA cannot touch you.')]],
  [/^(lamp|floorlamp)$/, '💡', 'Lamp', '^Read at your reading table', () => [t('Clean the lamp', 'interact', { hygiene: 1 }, 'Brighter already.')]],
  [/^(bookcase|bookshelf|shelf)$/, '📚', 'Bookshelf', 'business book|^Read at your reading table', () => [t('Read a few pages of a novel', 'study', { fun: 6 }, 'One more chapter. Just one more.', { seconds: 25, mins: 15 })]],
  [/^(plant|palm|flower|pottedplant)$/, '🪴', 'Plant', null, () => [t('Water the plant', 'interact', { fun: 3 }, 'It stood up a little straighter.')]],
  [/^(painting|campusposter|ankaratapestry)$/, '🖼️', 'Wall art', null, () => [t('Admire the art', 'look', { fun: 3 }, 'You nodded like an art critic.')]],
  [/^clock$/, '🕰️', 'Clock', null, () => [t('Check the time', 'look', {}, '', { time: true, seconds: 6 })]],
  [/^curtains$/, '🪟', 'Curtains', null, () => [t('Look out of the window', 'look', { fun: 3 }, 'Somebody is chasing a goat. Normal day.')]],
  [/^fairy$/, '✨', 'Fairy lights', null, () => [t('Enjoy the fairy lights', 'look', { fun: 4 }, 'The whole room is a mood.', light)]],
  [/^notice$/, '📌', 'Notice board', null, () => [t('Read the notice board', 'look', { fun: 1, social: 1 }, 'Lost ID card, room for rent, and a fellowship on Friday.')]],
  [/^gametable$/, '🎲', 'Game table', 'Ludo|\\bchess\\b|\\bWhot\\b', () => []],
];
const NAMES = { armchair: 'Armchair', beanbag: 'Bean bag', stool: 'Stool', chair: 'Chair', bench: 'Bench', seats: 'Waiting chairs', barstool: 'Bar stool', vipsofa: 'VIP sofa', sofa: 'Sofa', bed: 'Bed', bunk: 'Bunk bed', wardrobe: 'Wardrobe', locker: 'Locker' };
const find = (kind) => FAMILY.find(([re]) => re.test(bare(kind)));
export const touchable = (kind) => !!find(kind);

// The menu for one thing: its name, the existing actions it opens, and the everyday ones.
export function touchMenu(it, { own = false } = {}) {
  const f = find(it[0]); if (!f) return null; const k = bare(it[0]);
  const mine = /^(own|art):/.test(it[0]) ? furnitureById(k)?.name : /^x:/.test(it[0]) ? thingById(k)?.name : null;
  return { icon: f[1], name: mine || f[2] || NAMES[k] || 'Furniture', real: BEDS[k] && !own ? null : f[3], acts: f[4](k, { own }).map((a) => ({ ...a, touch: true })) };
}

// The same thing helps you once an hour; after that it is only for show.
const HOUR = 60, stamp = (s) => s.day * 1440 + s.minutes;
export function touchActions(s, acts, lit) {
  return acts.map((a) => {
    const again = s.touched?.[a.label] > stamp(s) - HOUR && s.touched[a.label] <= stamp(s);
    return { ...a, fx: again ? {} : a.fx, cond: () => !a.light || lit(), condMsg: () => DARK_MSG,
      run: (st) => { const now = stamp(st), old = st.touched || {}; st.touched = Object.fromEntries([...Object.entries(old).filter(([, m]) => m > now - HOUR && m <= now), [a.label, again ? old[a.label] : now]]);
        if (a.time) { const h = Math.floor(st.minutes / 60), m = String(Math.floor(st.minutes % 60)).padStart(2, '0'); return { msg: `It is ${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}.${h < 5 ? ' Go and sleep.' : ''}` }; } } };
  });
}

// ---------- Where you go ----------
const turn = (x, z, deg) => { const r = deg * Math.PI / 180; return { x: x * Math.cos(r) + z * Math.sin(r), z: -x * Math.sin(r) + z * Math.cos(r) }; };
// The nearest free spot beside a thing that you can really walk to, its front first.
export function beside(nav, it, me) {
  const [, x, z, rot = 0] = it, f = footprint(it), w = (f.x2 - f.x1) / 2, d = (f.z2 - f.z1) / 2, front = turn(0, 1, rot), spots = [];
  for (const gap of [.42, .7, 1]) for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const slide of sx && sz ? [0] : [0, .35, -.35, .7, -.7]) {
    const p = { x: x + sx * (w + gap) + (sx ? 0 : slide), z: z + sz * (d + gap) + (sz ? 0 : slide) };
    if (nav.walkable(p)) spots.push({ p, cost: gap * 2 + Math.abs(slide) + (sx * front.x + sz * front.z > .5 ? 0 : 1.2) + Math.hypot(p.x - me.x, p.z - me.z) * .15 });
  }
  spots.sort((a, b) => a.cost - b.cost);
  for (const { p } of spots.slice(0, 14)) { const route = nav.path(me, p); if (route && (!route.length ? Math.hypot(me.x - p.x, me.z - p.z) < .6 : Math.hypot(route.at(-1).x - p.x, route.at(-1).z - p.z) < .4)) return p; }
  return null;
}
// How the body meets the thing: ['seat', x, z, degrees, height], the bed itself for lying down, or null to stand.
// Returns undefined when every place on it is taken.
export function pose(it, act, from, taken = () => false) {
  const [kind, x, z, rot = 0] = it, k = bare(kind), sits = act.pose === 'sit' || act.seat;
  if (act.pose === 'lie') return BEDS[k] ? it : null;
  if (!sits) return null;
  if (BEDS[k]) { // on the edge, feet towards where you came from
    const f = footprint(it), px = Math.max(f.x1, Math.min(from.x, f.x2)), pz = Math.max(f.z1, Math.min(from.z, f.z2)), side = Math.abs(from.x - px) >= Math.abs(from.z - pz), s = side ? Math.sign(from.x - x) || 1 : Math.sign(from.z - z) || 1;
    return side ? ['seat', s > 0 ? f.x2 - .24 : f.x1 + .24, Math.max(f.z1 + .4, Math.min(from.z, f.z2 - .4)), s > 0 ? 90 : 270, BEDS[k][1]] : ['seat', Math.max(f.x1 + .3, Math.min(from.x, f.x2 - .3)), s > 0 ? f.z2 - .24 : f.z1 + .24, s > 0 ? 0 : 180, BEDS[k][1]];
  }
  const S = SEATS[k]; if (!S) return null;
  // The chair in your room is drawn facing the other way.
  const yaw = kind.startsWith('own:') ? rot + 180 : rot, half = Math.max(0, S[2] / 2 - .45), near = turn(from.x - x, from.z - z, -yaw).x;
  const slots = k === 'seats' ? [-.9, -.3, .3, .9] : half ? [-half, 0, half].concat(half > .8 ? [-half / 2, half / 2] : []) : [0];
  for (const at of slots.sort((a, b) => Math.abs(a - near) - Math.abs(b - near))) { const p = turn(at, .06, yaw), spot = { x: x + p.x, z: z + p.z }; if (!taken(spot.x, spot.z)) return ['seat', spot.x, spot.z, ((yaw % 360) + 360) % 360, S[1]]; }
  return undefined;
}
