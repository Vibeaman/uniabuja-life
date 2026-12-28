// What people really do during an activity: friends round a Ludo board, a chess game that is played
// move by move, table tennis, snooker, FIFA on the sofa, football, gist, laundry and so on.
//   sceneFor(label)            which scene an action needs (null: the simpler poses in routines.js)
//   planScene(act, where)      finds the table or a clear spot, and who sits where
//   createScene(layout, host)  builds the props and friends; update(t, dt, player) moves everyone
// The same scenes run without the player, so a hostel has people playing before you join them.
import * as THREE from 'three';
import { poseSit, animateEmote } from './character.js';
import { ayoAI, ayoMoves, ayoNew, ayoPlay, drAI, drNew, drPlay, LUDO_PATH } from './hostel-games.js';
import { footprint } from './interior-plans.js';

const RULES = [
  [/\bchess\b/i, 'chess'], [/draughts/i, 'draughts'], [/\bwhot\b/i, 'whot'], [/\bayo\b/i, 'ayo'], [/\bludo\b/i, 'ludo'],
  [/table tennis/i, 'tennis'], [/frame of snooker/i, 'pool'], [/\bFIFA\b|Game console/i, 'console'],
  [/play (street )?football|train with the team|inter-faculty final|five-a-side/i, 'football'], [/\bjog\b/i, 'jog'],
  [/at the gym/i, 'gym'], [/^(?!.*(phone|bus stop)).*\b(watch (a match|a film|football|the saturday)|viewing centre|movie night)/i, 'watch'],
  [/group study|tutorial class/i, 'studygroup'],
  [/^(?!.*shawarma).*(\bgist\b|hang ?out|visit (a )?friends?)/i, 'gist'],
  [/jam session|jam \(bell|after-party|club night|room party|join the jam/i, 'dance'],
  [/laundry|wash (kekes|the pots|clothes|the keke)/i, 'wash'], [/clean the mosque|sweep/i, 'sweep'],
  [/arrange (goods|the stall)|shelve|sort parcels|carry water|work-study|block industry|roll up the prayer/i, 'carry'],
  [/practise for CBT|coding on|\bbrowse\b|type a document|computer class|design flyers|article for|write test/i, 'type'],
  [/take photos|photoshoot/i, 'photo'], [/tutor junior/i, 'teach'], [/^vote\b/i, 'vote'],
  [/POS business|POS traders|attend to gamers|wait tables|market trader|help out at|help in the/i, 'serve'],
  [/help the technician|mechanic/i, 'repair'], [/cold (drink|malt|water)/i, 'drink'], [/ablution/i, 'wudu'],
];
export const sceneFor = (label = '') => RULES.find(([re]) => re.test(label))?.[1] || null;
// What friends wear when the activity calls for it.
export const kitFor = (act) => (['football', 'jog', 'gym'].includes(act) ? { top: 'jersey', bottom: 'joggers', full: 'none', shoes: 'sneakers', bag: 'none', glasses: 'none' } : {});
export const TABLE_GAMES = { ludo: 4, whot: 4, chess: 2, draughts: 2, ayo: 2 };

// ---------- Finding a place ----------
const inRect = ([a, b, c, d], p) => p.x > a && p.x < c && p.z > b && p.z < d;
const roomAt = (floor, p) => floor.rooms.find((r) => inRect(r.rect, p));
const rad = Math.PI / 180;
const local = (item, x, z) => { const a = (item[3] || 0) * rad, c = Math.cos(a), s = Math.sin(a); return { x: item[1] + x * c + z * s, z: item[2] - x * s + z * c }; };
const facing = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
// The nearest clear rectangle (half sizes hw, hd) to a point, in the same room and reachable from it.
export function clearSpot(floor, nav, from, hw, hd, busy = () => false, far = 7) {
  const room = roomAt(floor, from), can = nav.reach(from);
  const [a, b, c, d] = room ? room.rect : [-(floor.w || 18) / 2, -(floor.d || 12) / 2, (floor.w || 18) / 2, (floor.d || 12) / 2];
  let best = null, score = far;
  for (let x = a + hw; x <= c - hw + 1e-6; x += .25) for (let z = b + hd; z <= d - hd + 1e-6; z += .25) {
    const away = Math.hypot(x - from.x, z - from.z); if (away >= score) continue;
    let ok = true;
    for (let i = -2; ok && i <= 2; i++) for (let j = -2; ok && j <= 2; j++) { const p = { x: x + hw * i / 2, z: z + hd * j / 2 }; if (!nav.walkable(p) || busy(p.x, p.z)) ok = false; }
    if (ok && can({ x, z })) { best = { x, z }; score = away; }
  }
  return best;
}
// Somewhere to stand beside a seat before sitting down on it.
function beside(nav, can, seat) {
  const f = { x: Math.sin(seat.rot), z: Math.cos(seat.rot) };
  for (const [ahead, side] of [[-.45, 0], [0, .55], [0, -.55], [-.45, .5], [-.45, -.5], [-.7, 0], [.55, 0], [0, 0]]) {
    const p = { x: seat.x + f.x * ahead + f.z * side, z: seat.z + f.z * ahead - f.x * side };
    if (nav.walkable(p) && can(p)) return p;
  }
  return null;
}
const ring = (c, n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + i * Math.PI * 2 / n, p = { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r }; return { ...p, rot: facing(p, c) }; });
const nearest = (items, from) => items.sort((p, q) => Math.hypot(p[1] - from.x, p[2] - from.z) - Math.hypot(q[1] - from.x, q[2] - from.z))[0];

// where: { floor, nav, from: {x, z}, station, match, busy, alone }. `alone` plans a scene without the player.
export function planScene(act, where) {
  const { floor, nav, from, station, alone = false } = where, busy = where.busy || (() => false);
  const room = roomAt(floor, from), can = nav.reach(from);
  const here = (kind) => floor.items.filter((i) => kind.test(i[0]) && (where.item ? i === where.item : room ? inRect(room.rect, { x: i[1], z: i[2] }) : Math.hypot(i[1] - from.x, i[2] - from.z) < 5));
  const L = { act, seats: [], mine: alone ? -1 : 0, sit: true };
  // Put the player on the first seat they can walk up to.
  const settle = () => {
    if (alone) return L;
    for (let i = 0; i < L.seats.length; i++) { const p = beside(nav, can, L.seats[i]); if (p) { L.mine = i; L.approach = p; return L; } }
    return null;
  };
  if (TABLE_GAMES[act]) {
    const n = TABLE_GAMES[act], table = nearest(here(/^gametable$/), from), spot = table ? { x: table[1], z: table[2] } : clearSpot(floor, nav, from, 1.05, 1.05, busy) || clearSpot(floor, nav, from, .8, .8, busy);
    if (!spot) return null;
    Object.assign(L, spot, { item: table, rot: table ? (table[3] || 0) * rad : 0, ownTable: !table, top: .765 });
    L.seats = ring(L, n, .66, L.rot).map((s) => ({ ...s, stool: true }));
    // A real table comes with two stools of its own, front and back.
    if (table) for (const s of L.seats) if (Math.abs(Math.cos(facing(L, s) - L.rot)) > .9) s.stool = false;
    // Against a wall there may be no room for everyone.
    if (n > 2) L.seats = L.seats.filter((s) => { const p = { x: s.x + Math.sin(s.rot) * -.12, z: s.z + Math.cos(s.rot) * -.12 }; return inRect(room ? [room.rect[0] + .3, room.rect[1] + .3, room.rect[2] - .3, room.rect[3] - .3] : [-99, -99, 99, 99], p) && !floor.items.some((i) => { if (i === table) return false; const f = footprint(i); return f.blocks && s.x > f.x1 - .15 && s.x < f.x2 + .15 && s.z > f.z1 - .15 && s.z < f.z2 + .15; }); });
    return L.seats.length > 1 ? settle() : null;
  }
  if (act === 'tennis' || act === 'pool') {
    const item = nearest(here(act === 'tennis' ? /^tabletennis$/ : /^snooker$/), from); if (!item) return null;
    Object.assign(L, { x: item[1], z: item[2], rot: (item[3] || 0) * rad, item, sit: false });
    if (act === 'tennis') L.seats = [-1.66, 1.66].map((x) => { const p = local(item, x, 0); return { ...p, rot: facing(p, L) }; });
    else {
      const side = [1, -1].find((s) => [-.62, .62].every((x) => nav.walkable(local(item, x, s * 1.2)))) || 1; L.side = side;
      L.seats = [-.62, .62].map((x) => { const p = local(item, x, side * 1.2); return { ...p, rot: facing(p, local(item, x, 0)) }; });
    }
    if (alone) return L;
    L.mine = L.seats.findIndex((s) => nav.walkable(s) && can(s)); if (L.mine < 0) { L.mine = 0; L.approach = beside(nav, can, L.seats[0]); } else L.approach = { x: L.seats[L.mine].x, z: L.seats[L.mine].z };
    return L.approach ? L : null;
  }
  if (act === 'console' || act === 'watch') {
    const set = nearest(here(/^(tv|screen|x:tv)$/), from), sofa = set && here(/^sofa$/).find((s) => { const p = local(set, 0, 2.2); return Math.hypot(s[1] - p.x, s[2] - p.z) < 2.1; });
    const stand = act === 'watch' && here(/^stands$/)[0];
    if (stand) { // on the terraces, beside the pitch
      const spot = clearSpot(floor, nav, from, .8, .3, busy, 5) || from; Object.assign(L, { x: spot.x, z: spot.z, sit: false, cheer: true });
      const at = -Math.PI / 2; L.seats = [0, .75].map((d) => ({ x: spot.x, z: spot.z + d - .35, rot: at })).filter((s) => nav.walkable(s)); if (!L.seats.length) L.seats = [{ ...from, rot: at }]; L.approach = { x: L.seats[0].x, z: L.seats[0].z }; return L;
    }
    if (set) L.set = { ...local(set, 0, set[0] === 'screen' ? .03 : .0), rot: (set[3] || 0) * rad, y: set[0] === 'screen' ? 1.55 : .95, w: set[0] === 'screen' ? 2.3 : 1.2, h: set[0] === 'screen' ? 1.4 : .65, item: set };
    const row = act === 'watch' && nearest(here(/^seats$/), set && L.set ? local(set, 0, 2.4) : from);
    if (!L.set && act === 'watch') { const a = here(/^(podium|stage|board)$/)[0]; if (a) L.set = { ...local(a, 0, .4), rot: (a[3] || 0) * rad, y: 1.5, w: 1.8, h: 1.05, own: true }; }
    if (row) { const free = [-.9, -.3, .3, .9].map((x) => ({ ...local(row, x, 0), rot: (row[3] || 0) * rad })).filter((p) => !busy(p.x, p.z, .3)); if (free.length) { Object.assign(L, { x: row[1], z: row[2] }); L.seats = free.slice(0, 2); if (settle()) return L; } }
    if (sofa) { Object.assign(L, { x: sofa[1], z: sofa[2], sofa: true }); L.seats = [-.45, .45].map((x) => { const p = local(sofa, x, .08); return { ...p, rot: (sofa[3] || 0) * rad }; }); if (alone) return L; L.seats.sort((p, q) => busy(p.x, p.z) - busy(q.x, q.z)); if (settle()) return L; }
    const front = set ? local(set, 0, 2.0) : from, spot = clearSpot(floor, nav, set && nav.walkable(front) ? front : from, .75, .45, busy) || clearSpot(floor, nav, from, .75, .45, busy);
    if (!spot) return null;
    Object.assign(L, spot, { sofa: false });
    if (!L.set || Math.hypot(L.set.x - spot.x, L.set.z - spot.z) > 6) {
      const at = [[0, -1.7], [0, 1.7], [-1.7, 0], [1.7, 0]].map(([x, z]) => ({ x: spot.x + x, z: spot.z + z })).find((p) => nav.walkable(p) && nav.clear(spot, p));
      L.set = at ? { ...at, rot: facing(at, spot), y: .95, w: 1.0, h: .58, own: true } : null;
    }
    const look = L.set ? facing(spot, L.set) : 0, sx = Math.cos(look), sz = -Math.sin(look);
    L.seats = [-.42, .42].map((d) => { const p = { x: spot.x + sx * d, z: spot.z + sz * d }; return { ...p, rot: look, stool: true }; });
    return settle();
  }
  if (act === 'gist' || act === 'studygroup') {
    // Across a dining table when there is one.
    const table = act === 'gist' && nearest(here(/^dtable$/).filter((i) => i[4] === 'dine' && [-1, 1].every((s) => !busy(i[1], i[2] + s * .75))), from);
    if (table && station?.id === 'dine') { Object.assign(L, { x: table[1], z: table[2], top: .8 }); L.seats = [-1, 1].map((s) => ({ x: table[1], z: table[2] + s * .75, rot: s < 0 ? 0 : Math.PI })); const got = settle(); if (got) return got; }
    const long = act === 'studygroup' && here(/^conftable$/)[0];
    if (long) { const chairs = [-1.6, -.8, 0, .8, 1.6].flatMap((x) => [-1, 1].map((s) => { const p = local(long, x, s * .85); return { ...p, rot: facing(p, local(long, x, 0)) }; })).filter((p) => !busy(p.x, p.z, .35)), first = chairs.find((p) => beside(nav, can, p));
      if (first) { const by = (p) => Math.hypot(p.x - first.x, p.z - first.z); Object.assign(L, { ...local(long, 0, 0), rot: first.rot, top: .8 }); L.seats = [first, ...chairs.filter((p) => p !== first).sort((p, q) => by(p) - by(q))].slice(0, 4); const m = { x: L.seats.reduce((s, p) => s + p.x, 0) / L.seats.length, z: L.seats.reduce((s, p) => s + p.z, 0) / L.seats.length }; Object.assign(L, m); if (settle()) return L; } }
    for (const [half, n, r] of [[1.15, act === 'gist' ? 3 : 4, act === 'gist' ? .78 : .74], [.85, 3, .7], [.65, 2, .5]]) {
      const spot = clearSpot(floor, nav, from, half, half, busy); if (!spot) continue;
      Object.assign(L, spot, { rot: 0, ownTable: act === 'studygroup', top: .765 }); L.seats = ring(spot, n, r).map((s) => ({ ...s, stool: true })); if (settle()) return L;
    }
    return null;
  }
  if (act === 'dance') {
    const spot = clearSpot(floor, nav, from, 1.1, 1.1, busy) || clearSpot(floor, nav, from, .7, .7, busy); if (!spot) return null;
    Object.assign(L, spot, { sit: false }); L.seats = ring(spot, 4, .85).filter((s) => nav.walkable(s)); L.approach = L.seats[0] && { x: L.seats[0].x, z: L.seats[0].z }; return L.approach ? L : null;
  }
  if (act === 'football') {
    if (where.match) return { ...L, sit: false, match: where.match, seats: [{ ...from, rot: 0 }], approach: { ...from } };
    const spot = clearSpot(floor, nav, from, 1.6, 1.2, busy, 9) || clearSpot(floor, nav, from, 1.0, 1.0, busy, 9); if (!spot) return null;
    Object.assign(L, spot, { sit: false }); L.seats = ring(spot, 3, Math.min(1.5, nav.walkable({ x: spot.x + 1.5, z: spot.z }) ? 1.5 : 1)); L.approach = beside(nav, can, L.seats[0]); return L.approach ? L : null;
  }
  if (act === 'jog') {
    const track = floor.rooms.find((r) => /track/i.test(r.name)), one = { ...from, rot: 0 };
    return { ...L, sit: false, seats: [one, ...(track ? [{ ...from, rot: 0 }] : [])], approach: { ...from }, track: track && { x: -2.5, z: -4.3, rx: 5.6, rz: 1.1 } };
  }
  if (act === 'type') {
    const free = here(/^pcdesk$/).filter((i) => { const p = local(i, 0, -.3); return !busy(p.x, p.z) && beside(nav, can, { ...p, rot: (i[3] || 0) * rad }); }), desk = nearest(free, from);
    if (!desk) return { ...L, sit: false, seats: [{ ...from, rot: null }], approach: { ...from }, laptop: true };
    const p = local(desk, 0, -.3); L.seats = [{ ...p, rot: (desk[3] || 0) * rad }]; Object.assign(L, p); return settle();
  }
  if (act === 'wudu') { // at a free tap, facing the wall
    for (const it of here(/^wudu$/)) for (const x of [0, -.6, .6]) for (const z of [.75, -.75]) { const p = local(it, x, z); if (nav.walkable(p) && can(p) && !busy(p.x, p.z)) return { ...L, sit: false, seats: [{ ...p, rot: facing(p, local(it, x, 0)) }], approach: p }; }
  }
  // On the spot, facing whatever the station is about.
  return { ...L, sit: false, seats: [{ ...from, rot: null }], approach: { ...from } };
}

// ---------- Moving bodies ----------
const joints = (ch) => { const { armL, armR, legL, legR } = ch.userData.limbs, j = ch.userData.joints; return { armL, armR, legL, legR, ...j, head: ch.userData.appearanceParts.head, rig: ch.userData.body.rig, rest: ch.userData.body.restAngle || .08 }; };
const UPPER = .33, LOWER = .375, V = new THREE.Vector3(), M4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0);
export function neutral(ch) {
  const J = joints(ch);
  for (const k of ['armL', 'armR', 'legL', 'legR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'head', 'rig']) J[k].rotation.set(0, 0, 0);
  J.armL.rotation.z = -J.rest; J.armR.rotation.z = J.rest; J.elbowL.rotation.x = J.elbowR.rotation.x = -.18; J.rig.position.set(0, 0, 0);
  return J;
}
// Lean the body from the hips, keeping the hips and legs where they are.
export function lean(ch, a) { const J = joints(ch), h = J.rig.scale.y; J.rig.rotation.x = a; J.rig.position.z = -Math.sin(a) * h; J.rig.position.y += h * (1 - Math.cos(a)); J.legL.rotation.x -= a; J.legR.rotation.x -= a; }
// Put a hand on a point in the room, bending the elbow. `k` (0 to 1) blends from where the arm was.
export function reach(ch, side, x, y, z, k = 1) {
  if (k <= 0) return;
  const J = joints(ch), arm = J['arm' + side], elbow = J['elbow' + side];
  J.rig.updateWorldMatrix(true, false); V.set(x, y, z); J.rig.worldToLocal(V).sub(arm.position);
  const d = Math.max(.12, Math.min(UPPER + LOWER - .004, V.length())); Y.copy(V).normalize().negate();
  X.crossVectors(UP, V); if (X.lengthSq() < 1e-6) X.copy(RIGHT); X.normalize(); Z.crossVectors(X, Y); M4.makeBasis(X, Y, Z);
  const shoulder = Math.acos((UPPER * UPPER + d * d - LOWER * LOWER) / (2 * UPPER * d)), bend = Math.PI - Math.acos(Math.max(-1, (UPPER * UPPER + LOWER * LOWER - d * d) / (2 * UPPER * LOWER)));
  Q.setFromRotationMatrix(M4).multiply(new THREE.Quaternion().setFromAxisAngle(RIGHT, shoulder));
  arm.quaternion.slerp(Q, k); elbow.rotation.set(elbow.rotation.x + (-bend - elbow.rotation.x) * k, 0, 0);
}
const run = (ch, phase, amount) => { const J = joints(ch), s = Math.sin(phase); J.legL.rotation.x = s * .75 * amount; J.legR.rotation.x = -s * .75 * amount; J.kneeL.rotation.x = Math.max(0, Math.sin(phase + 1.9)) * 1.25 * amount; J.kneeR.rotation.x = Math.max(0, -Math.sin(phase + 1.9)) * 1.25 * amount; J.armL.rotation.x = -s * .7 * amount; J.armR.rotation.x = s * .7 * amount; J.elbowL.rotation.x = J.elbowR.rotation.x = -.2 - 1.15 * amount; J.rig.position.y = Math.abs(s) * .05 * amount; J.rig.rotation.x = .1 * amount; };
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// A hand going out and coming back: 0 → 1 between a and b, held, 1 → 0 between c and d.
const outBack = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

// ---------- Props ----------
const GEO = new Map(), geo = (key, make) => { if (!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); };
const lathe = (key, pts, n = 12) => geo(key, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n));
const CHESSMEN = { p: [[0, 0], [.019, 0], [.019, .006], [.009, .014], [.008, .03], [.012, .034], [.012, .046], [0, .052]], r: [[0, 0], [.022, 0], [.02, .01], [.013, .018], [.013, .044], [.018, .048], [.018, .062], [0, .062]], n: [[0, 0], [.022, 0], [.02, .01], [.012, .018], [.017, .042], [.012, .066], [0, .07]], b: [[0, 0], [.022, 0], [.02, .01], [.01, .02], [.009, .05], [.015, .058], [.01, .074], [0, .084]], q: [[0, 0], [.024, 0], [.022, .012], [.011, .024], [.01, .066], [.019, .086], [.006, .092], [0, .1]], k: [[0, 0], [.024, 0], [.022, .012], [.012, .024], [.011, .072], [.019, .092], [.004, .098], [.004, .118], [0, .118]] };
const LUDO_COLOURS = ['#dc2626', '#16a34a', '#2563eb', '#eab308'], LUDO_BASE = [[2.5, 2.5], [11.5, 2.5], [11.5, 11.5], [2.5, 11.5]];
const LUDO_LANE = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]];
// Well-known opening moves, all legal, played out and then set up again.
const CHESS_GAME = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 c2c3 d7d6 e1g1+h1f1 e8g8+h8f8 b1d2 a7a6 c4b3 c5a7 h2h3 h7h6 f1e1 c6e7 d2f1 e7g6 f1g3 c7c6 d3d4 e5d4 c3d4 d6d5 e4d5 f6d5'.split(' ');
export const chessMoves = () => CHESS_GAME.map((m) => m.split('+').map((x) => [x.slice(0, 2), x.slice(2)]));
export function chessStart() { const at = {}; 'rnbqkbnr'.split('').forEach((k, i) => { const f = 'abcdefgh'[i]; at[f + 1] = [k, 0]; at[f + 2] = ['p', 0]; at[f + 7] = ['p', 1]; at[f + 8] = [k, 1]; }); return at; }

function board(w, h, colour) {
  const data = new Uint8Array(w * h * 4), c = new THREE.Color();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { c.set(colour(x, y)); const o = (y * w + x) * 4; data[o] = c.r ** (1 / 2.2) * 255; data[o + 1] = c.g ** (1 / 2.2) * 255; data[o + 2] = c.b ** (1 / 2.2) * 255; data[o + 3] = 255; }
  const t = new THREE.DataTexture(data, w, h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}

// host: { parent, scale, makePerson(i) → character, floorY }. Returns { update, dispose, people, layout }.
export function createScene(L, host) {
  const { parent, scale, makePerson, floorY = .04 } = host, g = new THREE.Group(), mats = [], texs = [], own = []; parent.add(g);
  const mat = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .7, ...extra }); mats.push(m); return m; };
  const put = (geometry, m, x = 0, y = 0, z = 0, to = g) => { const o = new THREE.Mesh(geometry, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), cyl = (r, h, n = 14, r2 = r) => geo(`c${r},${h},${n},${r2}`, () => new THREE.CylinderGeometry(r, r2, h, n)), ball = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 14, 10));
  const cast = L.seats.map((seat, i) => ({ seat, i, ch: i === L.mine ? null : makePerson(i) }));
  for (const c of cast) if (c.ch) { g.add(c.ch); c.ch.scale.setScalar(scale); own.push(c.ch); }
  const wood = mat('#8a5a34'), dark = mat('#3f2a1a');
  const stool = (s) => { put(cyl(.17, .05), wood, s.x, floorY + .43, s.z); put(cyl(.05, .42, 10, .13), dark, s.x, floorY + .2, s.z); };
  for (const s of L.seats) if (s.stool) stool(s);
  if (L.ownTable) { put(box(.84, .05, .84), wood, L.x, floorY + .7, L.z); put(cyl(.05, .68), dark, L.x, floorY + .34, L.z); put(cyl(.24, .04), dark, L.x, floorY + .03, L.z); }
  // Where a point of the board (−1 to 1 each way) is in the room.
  const top = (L.top || .765) + floorY - .04, at = (u, v, y = 0) => { const c = Math.cos(L.rot || 0), s = Math.sin(L.rot || 0); return new THREE.Vector3(L.x + u * c + v * s, top + y, L.z - u * s + v * c); };
  const flat = (texture, size) => { texs.push(texture); put(box(size + .04, .02, size + .04), dark, L.x, top + .002, L.z).rotation.y = L.rot || 0; const o = put(geo('flat' + size, () => new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2)), mat('#ffffff', { map: texture, roughness: .85 }), L.x, top + .0135, L.z); o.rotation.y = L.rot || 0; return o; };
  const hold = (ch, side, o, pos = [0, -.36, .03], rot = [0, 0, 0]) => { ch.userData.joints['elbow' + side].add(o); o.position.set(...pos); o.rotation.set(...rot); own.push(o); return o; };

  // ----- sitting and standing -----
  function place(c, dt) {
    const s = c.seat, ch = c.ch, J = neutral(ch); void dt;
    ch.position.set(s.x, floorY + (L.sit ? poseSit(ch) * scale : 0), s.z); if (s.rot !== null) ch.rotation.set(0, s.rot, 0);
    if (L.sit) { J.armL.rotation.set(-.55, 0, .06); J.armR.rotation.set(-.55, 0, -.06); J.elbowL.rotation.x = J.elbowR.rotation.x = -.95; J.legL.rotation.z = -.1; J.legR.rotation.z = .1; }
    return J;
  }
  const eyes = (c, x, y, z, k = 1) => { const J = joints(c.ch), dx = x - c.ch.position.x, dz = z - c.ch.position.z, a = Math.atan2(dx, dz) - c.ch.rotation.y; J.head.rotation.y = Math.max(-.9, Math.min(.9, Math.atan2(Math.sin(a), Math.cos(a)))) * k; J.head.rotation.x = Math.max(-.35, Math.min(.6, Math.atan2(floorY + 1.02 * (L.sit ? 1 : 1.3) - y, Math.hypot(dx, dz)))) * k; };

  // ----- table games: each has step(t) → { who, p, target } for the hand that is moving -----
  function tableGame() {
    const n = cast.length;
    if (L.act === 'chess') {
      flat(board(8, 8, (x, y) => ((x + y) % 2 ? '#f0dcb8' : '#6d4327')), .54); const cell = .54 / 8, ivory = mat('#f3e6cf'), ebony = mat('#2a1b14'), sq = (n) => at(('abcdefgh'.indexOf(n[0]) - 3.5) * cell, (4.5 - n[1]) * cell, .0135);
      const moves = chessMoves(); let men, off, ply = 0, began = 0;
      // Seat 0 is on the +v side and plays white.
      const setUp = () => { men && Object.values(men).concat(off).forEach((o) => g.remove(o)); men = {}; off = []; for (const [n, [k, side]] of Object.entries(chessStart())) { const o = put(lathe('chess' + k, CHESSMEN[k]), side ? ebony : ivory); o.castShadow = false; o.position.copy(sq(n)); o.rotation.y = side ? Math.PI : 0; men[n] = o; } ply = 0; };
      setUp();
      return (t) => {
        const T = 4.4; let k = (t - began) / T; if (k >= 1) { const m = moves[ply]; for (const [a, b] of m) { if (men[b]) { const o = men[b], side = ply % 2; o.position.copy(at((side ? -1 : 1) * .32, (.2 - off.length * .06) * (side ? -1 : 1), 0)); off.push(o); } men[b] = men[a]; delete men[a]; men[b].position.copy(sq(b)); } began = t; k = 0; if (++ply >= moves.length) setUp(); }
        const [a, b] = moves[ply][0], from = sq(a), to = sq(b), go = ease((k - .52) / .22), hand = k < .52 ? from : from.clone().lerp(to, go); hand.y += .05;
        const lift = k > .48 && k < .8 ? Math.sin(Math.PI * Math.max(0, Math.min(1, (k - .48) / .3))) * .07 : 0; men[a].position.copy(from).lerp(to, go); men[a].position.y += lift; hand.y += lift;
        return { who: ply % 2 ? 1 : 0, p: outBack(k, .28, .46, .8, .96), target: hand, think: k < .3 };
      };
    }
    if (L.act === 'draughts') {
      flat(board(8, 8, (x, y) => ((x + y) % 2 ? '#f0dcb8' : '#4d3020')), .54); const cell = .54 / 8, white = mat('#f5ead6'), black = mat('#b91c1c'), sq = (i) => at((i % 8 - 3.5) * cell, (Math.floor(i / 8) - 3.5) * cell, .02);
      let G, disc, move, plies = 0, began = 0;
      const setUp = () => { disc && Object.values(disc).forEach((o) => g.remove(o)); G = drNew(); disc = {}; plies = 0; G.b.forEach((v, i) => { if (!v) return; const o = put(cyl(.027, .014, 18), v > 0 ? white : black); o.castShadow = false; o.position.copy(sq(i)); disc[i] = o; }); };
      const next = () => { if (G.over || plies++ > 60) setUp(); const turn = G.turn; if (turn === 0) { const b = G.b.map((v, i) => -G.b[63 - i]); const m = drAI({ ...G, b, turn: 1, chain: G.chain == null ? null : 63 - G.chain }); move = m && { from: 63 - m.from, to: 63 - m.to, cap: m.cap == null ? null : 63 - m.cap }; } else move = drAI(G); if (!move) { setUp(); return next(); } move.who = turn; };
      setUp(); next();
      return (t) => {
        const T = 3.4; let k = (t - began) / T; if (k >= 1) { const { from, to, cap } = move; if (drPlay(G, move).ok) { disc[to] = disc[from]; delete disc[from]; disc[to].position.copy(sq(to)); if (cap != null && disc[cap]) { g.remove(disc[cap]); delete disc[cap]; } if (Math.abs(G.b[to]) === 2) disc[to].scale.y = 2; } next(); began = t; k = 0; }
        const from = sq(move.from), to = sq(move.to), go = ease((k - .5) / .24), hand = from.clone().lerp(to, go), lift = Math.sin(Math.PI * go) * .05; if (disc[move.from]) { disc[move.from].position.copy(hand); disc[move.from].position.y += lift; } hand.y += .045 + lift;
        return { who: move.who, p: outBack(k, .26, .44, .8, .96), target: hand, think: k < .28 };
      };
    }
    if (L.act === 'ayo' || L.act === 'whot') put(box(.74, .008, .74), mat('#14532d', { roughness: .95 }), L.x, top + .002, L.z).rotation.y = L.rot || 0;
    if (L.act === 'ayo') {
      const pits = (i) => (i < 6 ? [(i - 2.5) * .098, .055] : [(8.5 - i) * .098, -.055]); put(box(.66, .055, .26), mat('#7a4a26'), L.x, top + .028, L.z).rotation.y = L.rot || 0;
      for (let i = 0; i < 12; i++) { const o = put(cyl(.038, .004, 16), dark); o.position.copy(at(...pits(i), .057)); }
      const seeds = new THREE.InstancedMesh(ball(.0085), mat('#c9d3b0'), 48); g.add(seeds); own.push(seeds); const m = new THREE.Matrix4(); let G = ayoNew(), move = null, before, began = 0;
      const show = (P, store) => { let n = 0; P.forEach((c, i) => { for (let s = 0; s < c && n < 48; s++) { const a = s * 2.4, r = Math.min(.026, .006 + s * .003), [u, v] = pits(i); m.setPosition(at(u + Math.cos(a) * r, v + Math.sin(a) * r, .063 + (s > 6 ? .012 : 0))); seeds.setMatrixAt(n++, m); } }); for (const side of [0, 1]) for (let s = 0; s < store[side] && n < 48; s++) { m.setPosition(at((side ? -1 : 1) * (.4 + (s % 3) * .018), (Math.floor(s / 3) * .018 - .06), .01)); seeds.setMatrixAt(n++, m); } while (n < 48) { m.makeScale(0, 0, 0); seeds.setMatrixAt(n++, m); m.identity(); } seeds.instanceMatrix.needsUpdate = true; seeds.computeBoundingSphere(); };
      const next = () => { if (G.over) G = ayoNew(); before = { pits: [...G.pits], store: [...G.store] }; const all = ayoMoves(G); move = { who: G.turn, from: G.turn ? ayoAI(G) : all[Math.floor(Math.random() * all.length)] }; move.n = G.pits[move.from]; }; next(); show(G.pits, G.store); let shown = -1;
      return (t) => {
        const T = 1.7 + move.n * .28; let k = t - began; if (k >= T) { ayoPlay(G, move.from); show(G.pits, G.store); next(); began = t; k = 0; shown = -1; }
        const sown = Math.max(0, Math.min(move.n, Math.floor((k - .9) / .28))), spot = (move.from + sown) % 12;
        if (sown !== shown) { shown = sown; if (k > .9) { const P = [...before.pits]; P[move.from] = 0; let i = move.from; for (let s = 0; s < sown; s++) { i = (i + 1) % 12; if (i === move.from) i = (i + 1) % 12; P[i]++; } show(P, before.store); } }
        const hand = at(...pits(spot), .1 - (((k - .9) / .28) % 1 < .4 ? .02 : 0)); return { who: move.who, p: outBack(k, .35, .75, T - .5, T - .1), target: hand, think: k < .3 };
      };
    }
    if (L.act === 'whot') {
      const face = mat('#fff7ed'), backs = mat('#9f1239'), card = box(.062, .003, .09), red = mat('#be123c'), fans = cast.map(() => []), pile = []; for (let i = 0; i < 8; i++) put(card, backs, ...at(-.09, 0, .004 + i * .003).toArray());
      let who = 0, began = 0, fly = null;
      const deal = (c) => { while (fans[c.i].length < 4) { const o = new THREE.Group(); put(card, face, 0, 0, 0, o); put(cyl(.013, .001, 3 + (fans[c.i].length % 3)), red, 0, .003, 0, o); const f = fans[c.i].length; hold(c.ch, 'L', o, [.012 * (f - 1.5), -.39 - Math.abs(f - 1.5) * .004, .085], [1.25, 0, (1.5 - f) * .22]); fans[c.i].push(o); } };
      return (t) => {
        cast.forEach((c) => c.ch && deal(c)); const T = 2.7; let k = (t - began) / T; if (k >= 1) { if (fly) { pile.push(fly); if (pile.length > 14) { const o = pile.shift(); g.remove(o); } fly = null; } who = (who + 1) % n; began = t; k = 0; }
        const to = at(.09 + ((pile.length * 7) % 5 - 2) * .006, ((pile.length * 3) % 5 - 2) * .006, .006 + pile.length * .003), c = cast[who], edge = at(0, 0, .1).lerp(new THREE.Vector3(c.seat.x, top + .16, c.seat.z), .62);
        if (k > .4 && !fly) { const o = fans[who].pop(); if (o) { o.removeFromParent(); g.add(o); o.rotation.set(0, pile.length * .7, 0); fly = o; } }
        const go = ease((k - .42) / .25), hand = edge.clone().lerp(to, go); if (fly) { fly.position.copy(hand); } hand.y += .04; return { who, p: outBack(k, .18, .38, .72, .92), target: hand, think: k < .2, fan: true };
      };
    }
    // Ludo: every player has four tokens; two of them race.
    const onPath = new Map(LUDO_PATH.map(([x, y], i) => [x + ',' + y, i])), cell = .56 / 15;
    flat(board(15, 15, (x, yUp) => { const y = yUp; for (let p = 0; p < 4; p++) { const [a, b, dx, dy] = LUDO_LANE[p]; for (let i = 0; i < 5; i++) if (x === a + dx * i && y === b + dy * i) return LUDO_COLOURS[p]; } const i = onPath.get(x + ',' + y); if (i !== undefined) return i % 13 === 0 ? LUDO_COLOURS[i / 13] : (x + y) % 2 ? '#fffdf7' : '#e9e4d6'; if (x > 5 && x < 9 && y > 5 && y < 9) return '#374151'; const p = y < 6 ? (x < 6 ? 0 : 1) : x > 8 ? 2 : 3, inner = Math.abs(x - LUDO_BASE[p][0]) < 2 && Math.abs(y - LUDO_BASE[p][1]) < 2; return inner ? '#fffaf0' : LUDO_COLOURS[p]; }), .56);
    const spot = ([x, y], h = .014) => at((x - 7) * cell, (7 - y) * -cell, h), paint = LUDO_COLOURS.map((c) => mat(c, { roughness: .35 })), token = lathe('token', [[0, 0], [.015, 0], [.014, .008], [.006, .02], [.01, .03], [.008, .04], [0, .043]]);
    // Which colour each seat plays: the corner to its left as it faces the board.
    const colourOf = cast.map(({ seat }) => Math.round((((Math.atan2(seat.x - L.x, seat.z - L.z) - (L.rot || 0)) / (Math.PI / 2)) % 4 + 4) % 4)).map((q) => [2, 1, 0, 3][q]);
    const tok = [0, 1, 2, 3].map((p) => [0, 1, 2, 3].map((i) => { const o = put(token, paint[p]); o.castShadow = false; return { pos: colourOf.includes(p) && i === 0 ? 3 + p * 5 : -1, o, p, i }; }));
    const home = (T) => [LUDO_BASE[T.p][0] + (T.i % 2 ? .9 : -.9), LUDO_BASE[T.p][1] + (T.i > 1 ? .9 : -.9)], cellOf = (T, pos = T.pos) => { if (pos < 0) return home(T); if (pos <= 50) return LUDO_PATH[(pos + T.p * 13) % 52]; const [a, b, dx, dy] = LUDO_LANE[T.p], i = Math.min(5, pos - 51); return [a + dx * i, b + dy * i]; };
    for (const row of tok) for (const T of row) T.o.position.copy(spot(cellOf(T)));
    const die = put(box(.034, .034, .034), mat('#ffffff', { roughness: .3 })), pip = mat('#111827'); for (const [x, y, z] of [[0, 1, 0], [1, .4, .4], [1, -.4, -.4], [-1, 0, 0], [.4, .4, 1], [-.4, -.4, 1], [0, 0, 1], [.4, 0, -1], [-.4, 0, -1]]) put(ball(.0038), pip, x * .0165, y * .0165, z * .0165, die);
    let who = 0, began = 0, turn = null;
    const roll = () => { const p = colourOf[who], live = tok[p].filter((T) => T.pos >= 0 && T.pos < 56); let d = 1 + Math.floor(Math.random() * 6); if (!live.length && Math.random() < .5) d = 6; const T = d === 6 && tok[p].some((x) => x.pos < 0) && live.length < 2 ? tok[p].find((x) => x.pos < 0) : live.sort((a, b) => b.pos - a.pos).find((x) => x.pos + d <= 56) || null; turn = { d, T, from: T?.pos, to: T ? (T.pos < 0 ? 0 : T.pos + d) : 0 }; };
    roll();
    return (t) => {
      const T = turn.T, steps = T ? Math.max(1, turn.to - Math.max(0, turn.from)) : 0, len = 1.9 + (T ? .5 + steps * .24 : .3); let k = t - began;
      if (k >= len) {
        if (T) { T.pos = turn.to; T.o.position.copy(spot(cellOf(T))); if (T.pos <= 50) { const [x, y] = cellOf(T), i = (T.pos + T.p * 13) % 52; if (i % 13) for (const row of tok) for (const O of row) if (O.p !== T.p && O.pos >= 0 && O.pos <= 50 && cellOf(O)[0] === x && cellOf(O)[1] === y) { O.pos = -1; O.o.position.copy(spot(cellOf(O))); } } if (tok[T.p].filter((x) => x.pos >= 56).length > 1) for (const x of tok[T.p]) { x.pos = -1; x.o.position.copy(spot(cellOf(x))); } }
        if (turn.d !== 6) who = (who + 1) % n; roll(); began = t; k = 0;
      }
      const c = cast[who], near = at(0, 0, .02).lerp(new THREE.Vector3(c.seat.x, top + .02, c.seat.z), .3), hold0 = near.clone(); hold0.y += .12;
      if (k < .75) { die.position.copy(hold0); die.position.x += Math.sin(t * 34) * .012; die.position.y += Math.sin(t * 41) * .012 - .03; die.rotation.set(t * 19, t * 13, 0); }
      else { const f = Math.min(1, (k - .75) / .55), rest = at(0, 0, .031); die.position.copy(hold0).lerp(rest, f); die.position.y = rest.y + Math.abs(Math.cos(f * Math.PI * 1.5)) * .1 * (1 - f); if (f < 1) die.rotation.set(t * 15, t * 11, t * 9); else die.rotation.set(0, turn.d * .6, 0); }
      if (k < 1.35 || !T) return { who, p: outBack(k, 0, .22, .95, 1.3), target: hold0, shake: k < .75, think: k > 1.3 };
      const m = (k - 1.75) / .24, step = Math.max(0, Math.min(steps, m)), i = Math.floor(step), f = step - i, start = turn.from < 0 ? -1 : turn.from, a = turn.from < 0 ? (i ? 0 : -1) : start + i, b = Math.min(turn.to, turn.from < 0 ? 0 : a + 1);
      const p0 = spot(cellOf(T, a)), hop = p0.clone().lerp(spot(cellOf(T, b)), f); hop.y += Math.sin(f * Math.PI) * .03; T.o.position.copy(hop); hop.y += .055; return { who, p: outBack(k, 1.35, 1.7, len - .35, len - .05), target: hop };
    };
  }

  let step = null, state = {};
  const cheer = (J, k) => { J.armL.rotation.set(-2.7 * k, 0, -.3 * k); J.armR.rotation.set(-2.7 * k, 0, .3 * k); J.elbowL.rotation.x = J.elbowR.rotation.x = -.25; J.head.rotation.x = -.15 * k; };
  const talk = (c, J, t, on) => { const w = Math.sin(t * 5 + c.i), e = L.sit ? -.55 : -.25; if (on) { J.armR.rotation.set(e - .45 - .3 * w, 0, .12 + .1 * w); J.elbowR.rotation.x = -1.15 + .3 * Math.sin(t * 3.3); J.armL.rotation.x = e - .2 * Math.max(0, Math.sin(t * 2.1)); J.head.rotation.x = .06 * Math.sin(t * 6); } else { J.head.rotation.x = .05 + .07 * Math.max(0, Math.sin(t * 2.4 + c.i * 2)); } };

  const ACTS = {
    table(t) {
      step ||= tableGame(); const s = step(t);
      for (const c of cast) {
        const J = place(c), on = c.i === s.who, breath = Math.sin(t * 1.5 + c.i * 2);
        lean(c.ch, on ? .16 + .24 * s.p : .14 + .015 * breath);
        if (s.fan) { reach(c.ch, 'L', c.seat.x + (L.x - c.seat.x) * .5 - Math.cos(c.seat.rot) * -.1, top + .2, c.seat.z + (L.z - c.seat.z) * .5 + Math.sin(c.seat.rot) * -.1); }
        else if (on && s.think) { J.armL.rotation.set(-1.15, 0, .25); J.elbowL.rotation.x = -2.1; } // hand on the chin
        if (on) reach(c.ch, 'R', s.target.x, s.target.y + (s.shake ? Math.sin(t * 38) * .014 : 0), s.target.z, s.p);
        const look = s.p > .1 ? s.target : at(0, 0, 0), glance = !on && Math.sin(t * .7 + c.i * 2.3) > .86, F = cast[s.who].seat; eyes(c, glance ? F.x : look.x, glance ? top + .3 : look.y, glance ? F.z : look.z);
      }
    },
    tennis(t) {
      if (!state.ball) { const face = cyl(.075, .014, 20), handle = box(.026, .1, .02); state.ball = put(ball(.026), mat('#fb923c', { emissive: '#7c2d12' })); cast.forEach((c) => { const o = new THREE.Group(); put(face, mat(c.i ? '#1d4ed8' : '#dc2626'), 0, -.1, 0, o).rotation.x = Math.PI / 2; put(handle, wood, 0, 0, 0, o); state['bat' + c.i] = o; }); }
      cast.forEach((c) => { const o = state['bat' + c.i]; if (c.ch && !o.parent) hold(c.ch, 'R', o, [0, -.35, .04], [-.9, 0, 0]); });
      // The ball crosses once every half beat, bounces on the far side, and is hit back.
      const beat = .82, n = Math.floor(t / beat), f = t / beat - n, from = n % 2, wide = (k) => Math.sin(k * 12.9898) * .43, a = cast[from].seat, b = cast[1 - from].seat, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, reachOf = .32;
      const off = wide(n) + (wide(n + 1) - wide(n)) * f, along = reachOf + (d - 2 * reachOf) * f, y = floorY + (f < .72 ? .95 + Math.sin(f / .72 * Math.PI) * .22 - f / .72 * .15 : .8 + Math.sin((f - .72) / .28 * Math.PI * .5) * .16);
      state.ball.position.set(a.x + ux * along - uz * off, y, a.z + uz * along + ux * off);
      for (const c of cast) {
        const J = place(c), hits = c.i !== from, side = c.i ? -1 : 1, mine = wide(c.i === from ? n : n + 1), last = wide(c.i === from ? n + 2 : n - 1), slide = c.i === from ? mine + (last - mine) * ease(f) * .5 : last + (mine - last) * (.5 + .5 * ease(f)), sx = -uz * slide, sz = ux * slide;
        c.ch.position.x += sx * .8; c.ch.position.z += sz * .8; void side;
        J.legL.rotation.set(-.35, 0, -.2); J.legR.rotation.set(-.35, 0, .2); J.kneeL.rotation.x = J.kneeR.rotation.x = .6; J.rig.position.y = -.07 + Math.abs(Math.sin(t * 7)) * .025; lean(c.ch, .3); J.armL.rotation.set(-.7, 0, -.35); J.elbowL.rotation.x = -1.1;
        const fx = Math.sin(c.seat.rot), fz = Math.cos(c.seat.rot), hit = hits ? ease((f - .55) / .45) : 1 - ease(f / .45), rx = c.ch.position.x + fx * .2 - fz * .2, rz = c.ch.position.z + fz * .2 + fx * .2, follow = c.i === from ? (1 - f) * .14 : 0;
        reach(c.ch, 'R', rx + (state.ball.position.x - rx) * hit * .8 + fx * follow, floorY + .84 + .08 * hit + follow, rz + (state.ball.position.z - rz) * hit * .8 + fz * follow); eyes(c, state.ball.position.x, y, state.ball.position.z);
      }
    },
    pool(t) {
      const T = 6.4, s = L.side || 1, W = (x, z, y = .885) => { const c = Math.cos(L.rot), q = Math.sin(L.rot); return new THREE.Vector3(L.x + x * c + z * q, floorY + y, L.z - x * q + z * c); };
      if (!state.balls) { state.balls = [['#fffef5', 0, 0], ['#111827', .95, .1], ['#2563eb', .1, -.1], ['#ec4899', .5, .12], ['#eab308', -1.0, .3], ['#16a34a', -1.0, -.3], ...[0, 1, 2, 3, 4, 5].map((i) => ['#dc2626', .72 + Math.floor((Math.sqrt(8 * i + 1) - 1) / 2) * .075, ([0, -.5, .5, -1, 0, 1][i]) * .078])].map(([c, x, z]) => { const o = put(ball(.034), mat(c, { roughness: .15 })); o.position.copy(W(x, z * s)); return o; }); state.red = put(ball(.034), mat('#dc2626', { roughness: .15 })); cast.forEach((c) => { state['cue' + c.i] = put(cyl(.007, 1.2, 8, .013), mat('#d6b88a')); state['cue' + c.i].rotation.order = 'YXZ'; }); }
      if (!cast.length) { state.red.visible = false; return; }
      const n = Math.floor(t / T), k = t - n * T, who = n % 2, sx = cast[who].seat, px = who ? .62 : -.62, white = [px, .34 * s], target = [px + (who ? .2 : -.2), -.22 * s], pocket = [px + (who ? .7 : -.7), -.66 * s], hit = 3.1;
      const w = state.balls[0], cue = ease((k - hit) / .35), pot = ease((k - hit - .3) / .75);
      w.position.copy(W(white[0] + (target[0] - white[0]) * .86 * cue, white[1] + (target[1] - white[1]) * .86 * cue)); state.red.visible = pot < 1; state.red.position.copy(W(target[0] + (pocket[0] - target[0]) * pot, target[1] + (pocket[1] - target[1]) * pot)); void sx;
      for (const c of cast) {
        const J = place(c), stick = state['cue' + c.i];
        if (c.i === who && k > .7 && k < 4.6) {
          const down = outBack(k, .7, 1.5, 3.7, 4.6), aim = W(...white, .9), tip = aim.clone(), dir = W(target[0], target[1], .9).sub(aim).normalize(), pull = k < hit ? .1 + .05 * Math.sin((k - 1.5) * 5) + (k > hit - .35 ? (k - hit + .35) * .3 : 0) : -.06;
          c.ch.rotation.y = Math.atan2(dir.x, dir.z); J.legL.rotation.x = .15 * down; J.legR.rotation.x = -.2 * down; lean(c.ch, .95 * down); J.head.rotation.x = -.62 * down;
          const bridge = aim.clone().addScaledVector(dir, -.17), grip = aim.clone().addScaledVector(dir, -.62 - pull); grip.y += .07; reach(c.ch, 'L', bridge.x, bridge.y, bridge.z, down); reach(c.ch, 'R', grip.x, grip.y, grip.z, down);
          tip.addScaledVector(dir, -.05 - pull); const mid = tip.clone().add(grip).multiplyScalar(.5), far = grip.clone().sub(tip).normalize(); mid.copy(tip).addScaledVector(far, .6); stick.position.copy(mid); stick.quaternion.setFromUnitVectors(UP, far.negate());
        } else { // standing by, cue upright beside them
          const fx = Math.sin(c.ch.rotation.y), fz = Math.cos(c.ch.rotation.y), x = c.ch.position.x + fx * .2 - fz * .17, z = c.ch.position.z + fz * .2 + fx * .17; stick.position.set(x, floorY + .6, z); stick.quaternion.identity(); reach(c.ch, 'R', x, floorY + .82, z); eyes(c, w.position.x, .9, w.position.z); if (c.i !== who && k > hit + 1 && k < hit + 1.8) J.head.rotation.x = .3;
        }
      }
    },
    screen(t) {
      if (!state.tex && L.set) {
        const S = L.set, m = 24, h = 14; state.data = new Uint8Array(m * h * 4); state.tex = new THREE.DataTexture(state.data, m, h); state.tex.colorSpace = THREE.SRGBColorSpace; state.tex.magFilter = THREE.NearestFilter; texs.push(state.tex);
        const glow = new THREE.MeshBasicMaterial({ map: state.tex }); mats.push(glow); const o = put(geo(`p${S.w},${S.h}`, () => new THREE.PlaneGeometry(S.w, S.h)), glow, S.x + Math.sin(S.rot) * (S.own ? .035 : .02), floorY + S.y, S.z + Math.cos(S.rot) * (S.own ? .035 : .02)); o.rotation.y = S.rot; o.castShadow = false;
        if (S.own) { const b = mat('#111827'); put(box(S.w + .08, S.h + .08, .05), b, S.x, floorY + S.y, S.z).rotation.y = S.rot; put(box(S.w, .5, .3), dark, S.x, floorY + .27, S.z).rotation.y = S.rot; }
        if (L.act === 'console') cast.forEach((c) => { const o = new THREE.Group(), b = mat('#1f2937'); put(box(.15, .03, .07), b, 0, 0, 0, o); put(ball(.03), b, -.07, 0, .03, o); put(ball(.03), b, .07, 0, .03, o); put(ball(.012), mat('#22d3ee'), .03, .02, 0, o); g.add(o); state['pad' + c.i] = o; });
      }
      const goal = (t % 17) > 15, tickNow = Math.floor(t * 8);
      if (state.tex && state.shown !== tickNow) { // a football match in 24 by 14 dots
        state.shown = tickNow; const px = (x, y, r, v, b) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x > 23 || y > 13) return; state.data.set([r, v, b, 255], (y * 24 + x) * 4); };
        for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) { const s = Math.floor(x / 3) % 2 ? 128 : 150; px(x, y, 30, s, 50); } for (let y = 0; y < 14; y++) px(12, y, 220, 240, 220);
        const bx = 12 + Math.sin(t * .9) * 10, by = 7 + Math.sin(t * 1.7) * 5; for (let i = 0; i < 5; i++) { px(4 + i * 3.4 + Math.sin(t + i) * 2 + (bx - 12) * .3, 3 + (i * 5) % 9 + Math.cos(t * 1.3 + i), 240, 60, 50); px(7 + i * 3.4 + Math.cos(t * 1.1 + i) * 2 + (bx - 12) * .3, 2 + (i * 7) % 10 + Math.sin(t * 1.2 + i * 2), 240, 240, 255); } px(bx, by, 255, 255, 80); if (goal && tickNow % 2) for (let x = 5; x < 19; x++) px(x, 7, 255, 230, 40); state.tex.needsUpdate = true;
      }
      for (const c of cast) {
        const J = place(c), S = L.set, up = goal && (L.act !== 'console' || c.i === Math.floor(t / 17) % cast.length) ? Math.abs(Math.sin(t * 6)) * .3 + .7 : 0; if (L.sofa) c.ch.position.y += .05;
        const fx = Math.sin(c.ch.rotation.y), fz = Math.cos(c.ch.rotation.y);
        if (L.act === 'console') { lean(c.ch, .1 + .06 * Math.sin(t * 1.3 + c.i)); const x = c.ch.position.x + fx * .3, z = c.ch.position.z + fz * .3, y = floorY + .74 + .012 * Math.sin(t * 9 + c.i), pad = state['pad' + c.i]; if (pad) { pad.position.set(x + Math.sin(t * 3 + c.i) * .01, y, z); pad.rotation.set(0, c.ch.rotation.y, Math.sin(t * 2.2 + c.i) * .15); } const q = .075 + .006 * Math.sin(t * 15 + c.i); reach(c.ch, 'R', x - fz * q, y, z + fx * q); reach(c.ch, 'L', x + fz * q, y, z - fx * q); if (up) J.head.rotation.x = -.2; }
        else if (up) cheer(J, up); else if (L.cheer) { const p = Math.max(0, Math.sin(t * 7 + c.i)); reach(c.ch, 'R', c.ch.position.x + fx * .3 - fz * .05 * p, floorY + 1, c.ch.position.z + fz * .3 + fx * .05 * p, .95); reach(c.ch, 'L', c.ch.position.x + fx * .3 + fz * .05 * p, floorY + 1, c.ch.position.z + fz * .3 - fx * .05 * p, .95); }
        if (S && !up) { const chat = Math.sin(t * .5 + c.i * 3) > .9, o = cast[1 - c.i]?.seat; if (chat && o) eyes(c, o.x, .9, o.z); else eyes(c, S.x, S.y, S.z); }
      }
    },
    gist(t) {
      const who = Math.floor(t / 3.6) % cast.length, laugh = (t % 14.4) > 12.6, S = cast[who].seat;
      if (L.act === 'studygroup' && !state.books) { state.books = 1; for (const c of cast) { const p = new THREE.Vector3(c.seat.x, top, c.seat.z).lerp(new THREE.Vector3(L.x, top, L.z), .52), o = new THREE.Group(); put(box(.2, .012, .14), mat(LUDO_COLOURS[c.i % 4]), 0, 0, 0, o); put(box(.185, .014, .13), mat('#fffaf0'), 0, .004, 0, o); g.add(o); o.position.copy(p); o.position.y += .012; o.rotation.y = c.seat.rot; } cast.forEach((c) => { state['pen' + c.i] = put(cyl(.005, .1, 6), mat('#1d4ed8')); }); }
      for (const c of cast) {
        const J = place(c), on = c.i === who; talk(c, J, t, on);
        if (L.act === 'studygroup') { lean(c.ch, .2); if (!on) { const x = c.seat.x + (L.x - c.seat.x) * .5 + Math.sin(t * 2 + c.i) * .03, z = c.seat.z + (L.z - c.seat.z) * .5 + Math.sin(t * 7) * .008; reach(c.ch, 'R', x, top + .06, z); state['pen' + c.i].position.set(x, top + .06, z); state['pen' + c.i].rotation.set(.5, 0, .3); eyes(c, x, top, z); continue; } state['pen' + c.i].position.y = -9; }
        if (on) { const o = cast[(who + 1 + Math.floor(t / 1.8)) % cast.length].seat, y = L.sit ? .98 : 1.3; eyes(c, o.x, y, o.z, .8); } else eyes(c, S.x, L.sit ? .98 : 1.3, S.z, .9);
        if (laugh && !on) { J.head.rotation.x = -.18 + .08 * Math.sin(t * 16); J.rig.position.y += Math.abs(Math.sin(t * 14)) * .012; if (c.i % 2) { J.armR.rotation.x = -.9; J.elbowR.rotation.x = -1.4 + .25 * Math.sin(t * 14); } }
      }
    },
    dance(t) { for (const c of cast) { place(c); const k = t + c.i * .37; animateEmote(c.ch, 'dance', k + 1); const J = joints(c.ch); if ((Math.floor(k / 4) + c.i) % 3 === 1) { J.armL.rotation.set(-.9 + .4 * Math.sin(k * 9), 0, -.5); J.armR.rotation.set(-.9 - .4 * Math.sin(k * 9), 0, .5); J.elbowL.rotation.x = J.elbowR.rotation.x = -1.5; } c.ch.rotation.y = c.seat.rot + Math.sin(k * 2.2) * .5 + ((Math.floor(k / 6) + c.i) % 4 === 3 ? ease((k % 6) / 1.2) * Math.PI * 2 : 0); } },
    football(t, dt, player) {
      if (L.match) { // join the five-a-side that is already on
        if (!state.p) { state.p = { ch: { position: new THREE.Vector3(L.seats[0].x, .04, L.seats[0].z), rotation: new THREE.Euler(), userData: { limbs: player.userData.limbs } }, team: 0, home: { x: -3.6, z: 2.4 }, last: new THREE.Vector3(-3, 0, 1) }; L.match.join(state.p); }
        const p = state.p.ch.position, v = Math.hypot(p.x - state.p.last.x, p.z - state.p.last.z) / Math.max(.001, dt); state.p.last.copy(p); state.v = (state.v ?? 0) + (Math.min(2.6, v) - (state.v ?? 0)) * Math.min(1, dt * 6); state.f = (state.f || 0) + dt * (5 + state.v * 3.2);
        neutral(player); player.position.set(p.x, floorY, p.z); player.rotation.set(0, state.p.ch.rotation.y, 0); run(player, state.f, Math.min(1, state.v / 1.6)); const B = L.match.ball.position; if (Math.hypot(B.x - p.x, B.z - p.z) < .55) player.userData.limbs.legR.rotation.x = -.9 * Math.abs(Math.sin(t * 6)); return;
      }
      state.ball ||= put(ball(.1), mat('#ffffff')); const T = 1.5, n = Math.floor(t / T), f = t / T - n, m = cast.length, order = (k) => (k * (1 + (Math.floor(k / m) % Math.max(1, m - 1)))) % m, a = order(n), b0 = order(n + 1), b = b0 === a ? (a + 1) % m : b0, A = cast[a].seat, B = cast[b].seat, go = ease(Math.min(1, Math.max(0, (f - .18) / .7)));
      state.last ??= 0; const x = A.x + (B.x - A.x) * (.14 + .72 * go), z = A.z + (B.z - A.z) * (.14 + .72 * go), high = n % 4 === 3 ? Math.sin(go * Math.PI) * .5 : 0; state.ball.position.set(x, floorY + .1 + high, z); state.ball.rotation.x += dt * 8 * (go > 0 && go < 1 ? 1 : 0);
      for (const c of cast) { const J = place(c), dx = x - c.seat.x, dz = z - c.seat.z; c.ch.rotation.y = Math.atan2(dx, dz); run(c.ch, t * 9 + c.i, .28); if (c.i === a && f < .4) { const k = Math.sin(Math.min(1, f / .4) * Math.PI); J.legR.rotation.x = -1.1 * k; J.kneeR.rotation.x = .4 * (1 - k); J.armL.rotation.x = -.8 * k; J.armR.rotation.x = .5 * k; } eyes(c, x, .1, z, .6); }
    },
    jog(t, dt) {
      for (const c of cast) {
        const J = neutral(c.ch), T = L.track; void J; c.ch.position.set(c.seat.x, floorY, c.seat.z);
        if (T) { const u = t * .27 + (c.i ? -.14 : 0) - Math.PI / 2, k = c.i ? .93 : 1, at = (u) => [T.x + Math.cos(u) * T.rx * k, T.z + Math.sin(u) * T.rz * k], [x, z] = at(u), [x2, z2] = at(u + .02), join = c.i ? 1 : ease(t / 1.5); c.ch.position.set(c.seat.x + (x - c.seat.x) * join, floorY, c.seat.z + (z - c.seat.z) * join); c.ch.rotation.y = Math.atan2(x2 - x, z2 - z); }
        run(c.ch, t * 9.5 + c.i, .9);
      } void dt;
    },
    solo(t, dt) {
      const c = cast[0], ch = c.ch, J = place(c), w = Math.sin(t * 3), P = ch.position, fx = Math.sin(ch.rotation.y), fz = Math.cos(ch.rotation.y), ahead = (d, side = 0, y = 0) => [P.x + fx * d - fz * side, floorY + y, P.z + fz * d + fx * side], prop = (key, make) => (state[key] ||= make()); void dt;
      const both = (d, gap, y, yL = y) => { reach(ch, 'R', ...ahead(d, gap, y)); reach(ch, 'L', ...ahead(d, -gap, yL)); };
      switch (L.act) {
        case 'gym': {
          for (const s of ['L', 'R']) prop('db' + s, () => { const o = new THREE.Group(), iron = mat('#1f2937', { roughness: .4 }); put(cyl(.014, .2, 8), iron, 0, 0, 0, o).rotation.z = Math.PI / 2; for (const x of [-.09, .09]) put(cyl(.055, .05, 16), iron, x, 0, 0, o).rotation.z = Math.PI / 2; return hold(ch, s, o, [0, -.37, .02]); });
          const set = Math.floor(t / 9) % 3; if (set === 0) { const k = (1 - Math.cos(t * 2.6)) / 2, q = (1 + Math.cos(t * 2.6)) / 2; J.armL.rotation.x = J.armR.rotation.x = -.12; J.elbowR.rotation.x = -.15 - 2.1 * k; J.elbowL.rotation.x = -.15 - 2.1 * q; }
          else if (set === 1) { const k = (1 - Math.cos(t * 2.4)) / 2, a = 1.35 * k, h = J.rig.scale.y; J.legL.rotation.set(-a, 0, -.16); J.legR.rotation.set(-a, 0, .16); J.kneeL.rotation.x = J.kneeR.rotation.x = 1.75 * k; J.rig.position.y = -h * .29 * k; J.rig.rotation.x = .16 * k; both(.24, .16, .95 - .2 * k); }
          else { const k = (1 - Math.cos(t * 2.4)) / 2; J.armL.rotation.set(0, 0, -.6 - 2.0 * k); J.armR.rotation.set(0, 0, .6 + 2.0 * k); J.elbowL.rotation.set(0, 0, -1.5 + 1.3 * k); J.elbowR.rotation.set(0, 0, 1.5 - 1.3 * k); } break; }
        case 'wash': {
          prop('basin', () => { const o = new THREE.Group(); put(cyl(.25, .16, 22, .19), mat('#2563eb', { side: THREE.DoubleSide }), 0, .09, 0, o); put(cyl(.235, .01, 22), mat('#dbeafe', { roughness: .2 }), 0, .165, 0, o); for (let i = 0; i < 9; i++) put(ball(.035), mat('#ffffff', { roughness: .3 }), Math.cos(i * 2.4) * .05 * (i % 4 + .6), .175, Math.sin(i * 2.4) * .05 * (i % 4 + .6), o); g.add(o); return o; }); const at0 = ahead(.42, 0, 0); state.basin.position.set(...at0); state.basin.children.slice(2).forEach((b, i) => { b.position.y = .172 + .012 * Math.sin(t * 6 + i); });
          prop('cloth', () => put(ball(.07), mat('#f59e0b'))); const k = Math.sin(t * 8) * .06; J.legL.rotation.x = J.legR.rotation.x = -1.0; J.kneeL.rotation.x = J.kneeR.rotation.x = 1.65; J.rig.position.y = -J.rig.scale.y * .26; lean(ch, .75); reach(ch, 'R', ...ahead(.42, .06, .24 + k * .5)); reach(ch, 'L', ...ahead(.42 + k, -.06, .24 - k * .5)); state.cloth.position.set(...ahead(.42, 0, .21)); state.cloth.scale.set(1.2, .7 + k * 3, 1); J.head.rotation.x = .2; break; }
        case 'sweep': {
          prop('broom', () => { const o = new THREE.Group(); put(cyl(.012, 1.0, 8), wood, 0, .5, 0, o); put(cyl(.03, .26, 10, .09), mat('#c9a25a'), 0, .05, 0, o); g.add(o); return o; }); const s = Math.sin(t * 2.8) * .22; ch.rotation.y = (state.face ??= ch.rotation.y) + Math.sin(t * .4) * .5; lean(ch, .24); const foot = ahead(.52, s, .03), hand = ahead(.2, .05, .82); state.broom.position.set(...foot); state.broom.quaternion.setFromUnitVectors(UP, new THREE.Vector3(hand[0] - foot[0], hand[1] - foot[1], hand[2] - foot[2]).normalize()); reach(ch, 'R', ...hand); reach(ch, 'L', hand[0] + (foot[0] - hand[0]) * .3, hand[1] + (foot[1] - hand[1]) * .3, hand[2] + (foot[2] - hand[2]) * .3); J.head.rotation.x = .4; break; }
        case 'carry': {
          prop('crate', () => { const o = new THREE.Group(); put(box(.3, .22, .24), mat('#b98b5a'), 0, 0, 0, o); put(box(.31, .03, .06), mat('#e7d3a8'), 0, .03, 0, o); g.add(o); return o; }); state.stack ||= [0, 1, 2].map((i) => { const o = put(box(.3, .22, .24), mat(['#a97b4b', '#b98b5a', '#9c6d3f'][i])); o.position.set(...ahead(.5, .42 - (i > 1 ? .15 : 0) + (i === 1 ? -.32 : 0), .11 + (i > 1 ? .22 : 0))); return o; });
          state.face ??= ch.rotation.y; const T = 4.2, k = (t % T) / T, side = k < .5 ? 1 : -1, low = k < .5 ? outBack(k, 0, .16, .2, .4) : outBack(k, .55, .72, .76, .95), has = k > .16 && k < .76; ch.rotation.y = state.face - .7 * (1 - 2 * ease((k - .36) / .26)) * 1; void side; const f2 = Math.sin(ch.rotation.y), g2 = Math.cos(ch.rotation.y), y = .82 - .5 * low; J.legL.rotation.x = J.legR.rotation.x = -.5 * low; J.kneeL.rotation.x = J.kneeR.rotation.x = .9 * low; J.rig.position.y = -.1 * low; lean(ch, .7 * low); const cx = P.x + f2 * .34, cz = P.z + g2 * .34; state.crate.visible = has || low > .5; state.crate.position.set(cx, floorY + y, cz); state.crate.rotation.y = ch.rotation.y; reach(ch, 'R', cx - g2 * .16, floorY + y, cz + f2 * .16); reach(ch, 'L', cx + g2 * .16, floorY + y, cz - f2 * .16); break; }
        case 'type': {
          if (L.laptop) { prop('lap', () => { const o = new THREE.Group(), b = mat('#94a3b8', { roughness: .35 }); put(box(.28, .015, .2), b, 0, 0, 0, o); const s = put(box(.28, .19, .012), b, 0, .09, .11, o); s.rotation.x = .25; put(box(.25, .16, .004), mat('#38bdf8', { emissive: '#0284c7' }), 0, .09, .1, o).rotation.x = .25; g.add(o); return o; }); state.lap.position.set(...ahead(.32, 0, .86)); state.lap.rotation.y = ch.rotation.y; }
          const y = L.laptop ? .89 : .83, d = L.laptop ? .3 : .42; lean(ch, .12); reach(ch, 'R', ...ahead(d, .07 + .03 * Math.sin(t * 5), y + .015 * Math.max(0, Math.sin(t * 17)))); reach(ch, 'L', ...ahead(d, -.07 + .03 * Math.sin(t * 4), y + .015 * Math.max(0, Math.sin(t * 19 + 2)))); J.head.rotation.x = Math.sin(t * .8) > .5 ? .35 : .12; J.head.rotation.y = .1 * Math.sin(t * .9); break; }
        case 'photo': {
          prop('cam', () => { const o = new THREE.Group(); put(box(.11, .075, .05), mat('#111827'), 0, 0, 0, o); put(cyl(.028, .06, 16), mat('#374151'), 0, 0, .05, o).rotation.x = Math.PI / 2; put(box(.03, .02, .03), mat('#fef9c3', { emissive: '#fde047', emissiveIntensity: 0 }), 0, .048, 0, o); g.add(o); return o; }); state.face ??= ch.rotation.y; ch.rotation.y = state.face + (Math.floor(t / 4) % 3 - 1) * .7 * ease((t % 4) / .7); const f2 = Math.sin(ch.rotation.y), g2 = Math.cos(ch.rotation.y), crouch = Math.floor(t / 4) % 3 === 2 ? outBack(t % 4, .3, 1, 3.2, 3.9) : 0; J.legL.rotation.x = J.legR.rotation.x = -.9 * crouch; J.kneeL.rotation.x = J.kneeR.rotation.x = 1.5 * crouch; J.rig.position.y = -.22 * crouch; const y = 1.27 - .16 * crouch; state.cam.position.set(P.x + f2 * .22, floorY + y, P.z + g2 * .22); state.cam.rotation.y = ch.rotation.y; reach(ch, 'R', P.x + f2 * .2 - g2 * .07, floorY + y - .02, P.z + g2 * .2 + f2 * .07); reach(ch, 'L', P.x + f2 * .2 + g2 * .07, floorY + y - .03, P.z + g2 * .2 - f2 * .07); state.cam.children[2].material.emissiveIntensity = Math.abs((t % 4) - 2.2) < .07 ? 14 : 0; break; }
        case 'teach': { const point = (t % 7) < 3; if (point) { J.armR.rotation.set(-1.75 + .1 * w, 0, .45); J.elbowR.rotation.x = -.15; J.head.rotation.y = -.35; } else talk(c, J, t, true); ch.rotation.y = (state.face ??= ch.rotation.y) + Math.PI + .3 * Math.sin(t * .6); break; }
        case 'vote': { prop('paper', () => put(box(.1, .002, .14), mat('#ffffff'))); const k = outBack(t % 5, .6, 1.8, 3, 4), p = ahead(.28 + .14 * k, .06, .92 - .1 * k); reach(ch, 'R', ...p); state.paper.position.set(p[0], p[1] - (t % 5 > 2.2 && t % 5 < 4 ? (t % 5 - 2.2) * .5 : 0), p[2]); state.paper.visible = !(t % 5 > 2.9 && t % 5 < 4.4); J.head.rotation.x = .3; break; }
        case 'serve': { prop('note', () => put(box(.14, .003, .065), mat('#86c08a'))); const k = t % 4.4, give = outBack(k, 1.9, 2.5, 3.1, 3.7), count = k < 1.9, p = ahead(.27 + .2 * give, .03, .94 + .06 * give); reach(ch, 'R', p[0], p[1] + (count ? .02 * Math.sin(t * 14) : 0), p[2]); reach(ch, 'L', ...ahead(.25, -.05, .92)); state.note.position.set(...p); state.note.rotation.set(count ? .3 * Math.sin(t * 14) : 0, ch.rotation.y, 0); state.note.visible = k < 3.0; J.head.rotation.x = count ? .35 : 0; break; }
        case 'repair': { prop('kit', () => { const o = new THREE.Group(); put(box(.1, .02, .17), mat('#0f172a'), 0, 0, 0, o); put(cyl(.006, .1, 8), mat('#cbd5e1', { metalness: .6, roughness: .3 }), .02, .06, .03, o); put(cyl(.013, .07, 8), mat('#dc2626'), .02, .13, .03, o); g.add(o); return o; }); const p = ahead(.3, 0, .9); state.kit.position.set(...p); state.kit.rotation.y = ch.rotation.y; state.kit.children[1].rotation.y = state.kit.children[2].rotation.y = t * 4; lean(ch, .16); reach(ch, 'L', ...ahead(.3, -.04, .9)); reach(ch, 'R', p[0], p[1] + .13, p[2]); J.armR.rotation.z += .05 * Math.sin(t * 8); J.head.rotation.x = .42; break; }
        case 'drink': { prop('cup', () => { const o = new THREE.Group(); put(cyl(.026, .11, 14), mat('#0ea5e9', { transparent: true, opacity: .75 }), 0, 0, 0, o); put(cyl(.012, .03, 10), mat('#ffffff'), 0, .07, 0, o); g.add(o); return o; }); const k = outBack(t % 5, .8, 1.6, 3, 3.8), h = 1.3 * J.rig.scale.y, p = ahead(.27 - .1 * k, .12 - .1 * k, .88 + (h - .88) * k); reach(ch, 'R', ...p); state.cup.position.set(...p); state.cup.rotation.set(0, ch.rotation.y, 0); state.cup.rotateX(-1.5 * k); J.head.rotation.x = -.28 * k; break; }
        case 'wudu': { const k = t % 9; J.legL.rotation.x = J.legR.rotation.x = -.35; J.kneeL.rotation.x = J.kneeR.rotation.x = .6; J.rig.position.y = -.06; lean(ch, .45); if (k < 3) both(.38, .04 + .02 * Math.sin(t * 9), .78); else if (k < 5.5) { both(.26, .05, 1.02 + .05 * Math.sin(t * 6)); J.head.rotation.x = .35; } else { reach(ch, 'L', ...ahead(.42, -.08, .84)); reach(ch, 'R', ...ahead(.3 + .1 * Math.sin(t * 5), -.05, .9)); } if (k < 5.5 && k > 3) break; J.head.rotation.x = .3; break; }
        default: talk(c, J, t, true);
      }
    },
  };
  const kind = TABLE_GAMES[L.act] ? 'table' : ['console', 'watch'].includes(L.act) ? 'screen' : L.act === 'studygroup' ? 'gist' : ACTS[L.act] ? L.act : 'solo';
  return {
    layout: L, stool, people: own.filter((o) => o.userData.limbs), group: g,
    update(t, dt, player) {
      if (L.mine >= 0 && !L.match) { if (!player) return; cast[L.mine].ch = player; if (cast[L.mine].seat.rot === null) cast[L.mine].seat = { ...cast[L.mine].seat, rot: player.rotation.y }; }
      ACTS[kind](t, dt, player);
    },
    dispose() {
      if (state.p) L.match.leave(state.p);
      for (const o of own) { o.removeFromParent(); if (o.userData.limbs) o.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) x.dispose(); }); if (o.isInstancedMesh) o.dispose(); }
      parent.remove(g); mats.forEach((m) => m.dispose()); texs.forEach((x) => x.dispose());
    },
  };
}
