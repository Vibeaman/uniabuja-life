// Decorating a home: what fits where, moving, storing, buying and selling. Pure rules, no DOM or 3D.
import { D, WALL, W, buildNav, corner, entryPoint, footprint, isYours, landing, planFor, wallPieces } from './interior-plans.js';
import { FURNITURE, ROOM_CATEGORIES, ensureRoom, furnitureById } from './rooms.js';
import { GEAR_SIZES, MAX_THINGS, THINGS, thingById } from './decor-catalog.js';
import { gearById, hasGear, offCampus } from './upkeep.js';

export const NO = { inside: 'Keep it inside your own rooms.', wall: 'It does not fit there. A wall is in the way.', door: 'That would block a door.', taken: 'Something is already there.', way: 'That would block the way to another part of your house.', hang: 'Hang it on a wall, away from the door.', low: 'That wall is too low. Try another one.', full: 'There is no space for it. Move or store something first.' };
const BACK = 0.5, cross = (a, b, by = 0.01) => a.x1 < b.x2 - by && b.x1 < a.x2 - by && a.z1 < b.z2 - by && b.z1 < a.z2 - by;
const isWall = (kind) => kind.startsWith('art:') || !!(kind.startsWith('x:') && thingById(kind.slice(2))?.wall);
const FLAT = (kind) => /^(rug|x:bigrug|x:roundrug)$/.test(kind) || furnitureById(kind.slice(4))?.kind === 'rug';
const HANGS = (kind) => isWall(kind) || kind === 'notice';
const known = new WeakMap();
const wallsOf = (plan, fi) => { const k = plan.floors[fi].walls; if (!known.has(k)) known.set(k, wallPieces(plan.floors[fi], fi ? null : plan.entrance)); return known.get(k); };
const wallBox = (p, by = 0) => ({ x1: Math.min(p.x1, p.x2) - WALL / 2 + by, x2: Math.max(p.x1, p.x2) + WALL / 2 - by, z1: Math.min(p.z1, p.z2) - WALL / 2 + by, z2: Math.max(p.z1, p.z2) + WALL / 2 - by });
const holds = ([x1, z1, x2, z2], x, z) => x >= x1 && x <= x2 && z >= z1 && z <= z2;
export const roomFor = (plan, fi, x, z) => plan.floors[fi].rooms.find((r) => isYours(r) && holds(r.rect, x, z)) || null;

// Pulls an item to where it belongs: wall things onto the nearest wall, facing the room; others flush when close to one.
export function snap(plan, fi, kind, x, z, r = 0) {
  const room = roomFor(plan, fi, x, z); if (!room) return { x, z, r };
  const [x1, z1, x2, z2] = room.rect, e = WALL / 2, f = footprint([kind, 0, 0, r]), hw = f.x2, hd = f.z2;
  if (isWall(kind)) {
    const w = footprint([kind, 0, 0, 0]), half = w.x2, deep = w.z2 + e + 0.01;
    const best = [[z - z1, 0], [x - x1, 90], [z2 - z, 180], [x2 - x, 270]].sort((a, b) => a[0] - b[0])[0][1], hold = (v, a, b) => Math.min(b - e - half - 0.02, Math.max(a + e + half + 0.02, v));
    return best === 0 ? { x: hold(x, x1, x2), z: z1 + deep, r: 0 } : best === 180 ? { x: hold(x, x1, x2), z: z2 - deep, r: 180 } : best === 90 ? { x: x1 + deep, z: hold(z, z1, z2), r: 90 } : { x: x2 - deep, z: hold(z, z1, z2), r: 270 };
  }
  const to = (v, a, b, h) => { const lo = a + e + h + 0.02, hi = b - e - h - 0.02; if (lo > hi) return v; return v < lo + 0.22 ? lo : v > hi - 0.22 ? hi : Math.round(v * 20) / 20; };
  return { x: to(x, x1, x2, hw), z: to(z, z1, z2, hd), r };
}
// The quick test while a finger is moving. `ref` is the item being moved, so it does not bump into itself.
export function clash(plan, fi, ref, kind, x, z, r) {
  const f = footprint([kind, x, z, r]), room = roomFor(plan, fi, x, z); if (!room) return 'inside';
  const [x1, z1, x2, z2] = room.rect; if (f.x1 < x1 || f.x2 > x2 || f.z1 < z1 || f.z2 > z2) return 'inside';
  const hung = isWall(kind), pieces = wallsOf(plan, fi);
  for (const p of pieces) if (!p.door && cross(f, wallBox(p, 0.01))) return 'wall';
  if (hung) {
    const a = r * Math.PI / 180, dx = Math.round(Math.sin(a)), dz = Math.round(Math.cos(a)), deep = footprint([kind, 0, 0, 0]).z2 + WALL / 2 + 0.05, at = { x: x - dx * deep, z: z - dz * deep }, half = footprint([kind, 0, 0, 0]).x2 - 0.02;
    // Both ends must have a full-height wall behind them.
    for (const k of [-half, 0, half]) { const q = { x: at.x + (dx ? 0 : k), z: at.z + (dz ? 0 : k) }; if (!pieces.some((p) => !p.door && !p.h && (!p.outer || !plan.outdoor) && holds([wallBox(p).x1, wallBox(p).z1, wallBox(p).x2, wallBox(p).z2], q.x, q.z))) return pieces.some((p) => !p.door && holds([wallBox(p).x1, wallBox(p).z1, wallBox(p).x2, wallBox(p).z2], q.x, q.z)) ? 'low' : 'hang'; }
    return plan.floors[fi].items.some((i) => i[6] !== ref && HANGS(i[0]) && cross(f, footprint(i))) ? 'taken' : null;
  }
  if (FLAT(kind)) return null;
  for (const p of pieces) if (p.door && !(p.outer && plan.outdoor)) { const flat = p.z1 === p.z2, b = { x1: Math.min(p.x1, p.x2) - (flat ? 0 : BACK), x2: Math.max(p.x1, p.x2) + (flat ? 0 : BACK), z1: Math.min(p.z1, p.z2) - (flat ? BACK : 0), z2: Math.max(p.z1, p.z2) + (flat ? BACK : 0) }; if (cross(f, b)) return 'door'; }
  // A chair may be pushed a little way under its table.
  const tuck = (a, b) => (/^(own:(plasticchair|armchair)|chair|x:stool)$/.test(a) && /^(own:.*desk|readtable|dtable|x:dining)$/.test(b) ? 0.25 : 0.01);
  for (const i of plan.floors[fi].items) if (i[6] !== ref && !FLAT(i[0]) && !HANGS(i[0]) && cross(f, footprint(i), Math.max(tuck(kind, i[0]), tuck(i[0], kind)))) return 'taken';
  return null;
}
// Can you still walk to your bed, desk, kitchen, toilet and every door?
export function openWay(plan) {
  return plan.floors.every((f, fi) => {
    if (fi && !plan.house) return true;
    const nav = buildNav(plan, fi), from = fi ? landing(plan) : plan.gate || entryPoint(plan), go = nav.reach(from), ok = (x, z) => nav.walkable({ x, z }) && go({ x, z });
    const mine = (x, z) => f.rooms.some((r) => (r.plot || r.own) && holds(r.rect, x, z));
    if (!f.stations.filter((s) => mine(...s.at)).every((s) => ok(...s.at))) return false;
    if (!plan.house) return true;
    if (fi === 0 && plan.floors.length > 1 && !ok(landing(plan).x, landing(plan).z)) return false;
    return wallsOf(plan, fi).filter((p) => p.door && !p.h && !p.outer).every((p) => { const x = (p.x1 + p.x2) / 2, z = (p.z1 + p.z2) / 2, flat = p.z1 === p.z2; return ![-0.4, 0.4].some((d) => isYours(f.rooms.find((r) => holds(r.rect, x + (flat ? 0 : d), z + (flat ? d : 0))))) || ok(x, z); });
  });
}
export const homeOpts = (s, household = null) => ({ type: offCampus(s) ? 'lodge' : 'hostel', area: offCampus(s) ? s.residence : null, house: offCampus(s) ? s.house?.type || 'selfcon' : null, household });
export const homePlan = (o, room) => planFor(o.type, { room, area: o.area, house: o.house, household: o.household });
const kindOf = (room, ref, plan) => (ref[0] === 'x' ? room.things[ref] && `x:${room.things[ref]}` : ref.startsWith('g-') ? `g:${ref.slice(2)}` : plan.floors.flatMap((f) => f.items).find((i) => i[6] === ref)?.[0] || (furnitureById(room.equipped[ref]) ? `${ref === 'decor' ? 'art' : 'own'}:${room.equipped[ref]}` : null));
// Things with a place where you use them must keep it.
const usable = (plan, room) => Object.entries(room.things).every(([ref, id]) => !room.place[ref] || !thingById(id).use || plan.floors.some((f) => f.stations.some((s) => s.id === ref)));

// Puts `ref` at a spot. Returns null when it is done, or the reason why not; the room is only changed on success.
export function moveTo(room, o, ref, [f, x, z, r]) {
  const plan = homePlan(o, room), kind = kindOf(room, ref, plan); if (!kind) return 'full';
  const why = clash(plan, f, ref, kind, x, z, r); if (why) return why;
  const [x0, z0] = corner(plan), old = room.place[ref], cut = (n) => Math.round(n * 100) / 100;
  room.place[ref] = [f, cut(x - x0), cut(z - z0), r];
  const next = homePlan(o, room);
  if (!openWay(next) || !usable(next, room)) { if (old === undefined) delete room.place[ref]; else room.place[ref] = old; return 'way'; }
  return null;
}
// Finds a free spot, in the room you are looking at first, with its back to a wall when there is one.
export function autoPlace(room, o, ref, near = null) {
  const plan = homePlan(o, room), kind = kindOf(room, ref, plan); if (!kind) return 'full';
  const spots = [];
  plan.floors.forEach((f, fi) => { for (const q of f.rooms.filter(isYours)) {
    if (/bathroom|toilet|Balcony/.test(q.name) && kind !== 'x:washer') continue;
    const [x1, z1, x2, z2] = q.rect, here = near && near.floor === fi && holds(q.rect, near.x, near.z) ? 0 : q.own ? 1 : 2, seen = new Set();
    for (const [edge, r] of [[z1, 0], [x1, 90], [z2, 180], [x2, 270]]) for (let t = 0.4; t < (r % 180 ? z2 - z1 : x2 - x1) - 0.3; t += 0.4) {
      const at = snap(plan, fi, kind, r % 180 ? edge + (r === 90 ? 0.3 : -0.3) : x1 + t, r % 180 ? z1 + t : edge + (r === 0 ? 0.3 : -0.3), r), key = [at.x.toFixed(2), at.z.toFixed(2), at.r].join(); if (seen.has(key)) continue; seen.add(key);
      spots.push([here, FLAT(kind) ? 1 : 0, fi, at.x, at.z, at.r]);
    }
    if (!isWall(kind)) for (let x = x1 + 1; x < x2 - 0.6; x += 0.5) for (let z = z1 + 1; z < z2 - 0.6; z += 0.5) spots.push([here, FLAT(kind) ? 0 : 1, fi, x, z, 0]);
  } });
  let tries = 0;
  for (const [, , f, x, z, r] of spots.sort((a, b) => a[0] - b[0] || a[1] - b[1])) { if (clash(plan, f, ref, kind, x, z, r)) continue; if (!moveTo(room, o, ref, [f, x, z, r])) return null; if (++tries > 14) break; }
  return 'full';
}
// After a new layout, a new roommate or a move: anything that no longer fits goes to storage, and after a move
// everything is put down again where there is room. Returns how many things had to be stored.
export function tidy(room, o) {
  const want = { ...room.place }, unpack = room.unpack; delete room.unpack; room.place = {};
  for (const [ref, p] of Object.entries(want)) if (p === 0 && ref[0] !== 'x') room.place[ref] = 0;
  const order = (k) => (ROOM_CATEGORIES.some(([c]) => c === k) ? 0 : k[0] === 'h' ? 1 : 2), [x0, z0] = corner(homePlan(o, room)); let lost = 0;
  for (const [ref, p] of Object.entries(want).filter(([, p]) => p !== 0).sort((a, b) => order(a[0]) - order(b[0]))) if (moveTo(room, o, ref, [p[0], x0 + p[1], z0 + p[2], p[3]]) && order(ref) === 2) lost++;
  if (unpack) for (const ref of Object.keys(room.things)) if (!room.place[ref] && autoPlace(room, o, ref)) lost++;
  return lost;
}

// ---------- Buying, storing and selling ----------
export const SELL = 0.5;
export function describe(s, ref, plan = null) {
  const room = ensureRoom(s);
  if (ref[0] === 'x') { const t = thingById(room.things[ref]); return t && { name: t.name, icon: t.icon, sell: Math.round(t.price * SELL) }; }
  if (ref.startsWith('g-')) { const g = gearById(ref.slice(2)); return g && { name: g.name, icon: g.icon, sell: Math.round(g.price * SELL) }; }
  if (/^h\d/.test(ref)) return { name: 'Came with the house', icon: '🏠', sell: 0, kind: plan?.floors.flatMap((f) => f.items).find((i) => i[6] === ref)?.[0] };
  const f = furnitureById(room.equipped[ref]); return f && { name: f.name, icon: { bed: '🛏️', desk: '🪵', seat: '🪑', rug: '🟧', light: '💡', plant: '🪴', shelf: '📚', decor: '🖼️' }[ref], sell: Math.round(f.price * SELL) };
}
// Everything put away: things without a place, spare furniture, and gear that is not standing anywhere.
export function stored(s) {
  const room = ensureRoom(s);
  return [...Object.keys(room.things).filter((k) => !room.place[k]).map((ref) => ({ ref, ...describe(s, ref) })),
    ...Object.keys(GEAR_SIZES).filter((id) => hasGear(s, id) && !room.place['g-' + id]).map((id) => ({ ref: 'g-' + id, ...describe(s, 'g-' + id) })),
    ...room.owned.map(furnitureById).filter((f) => room.equipped[f.kind] !== f.id).map((f) => ({ ref: 'own:' + f.id, name: f.name, icon: '🛏️', sell: Math.round(f.price * SELL) })),
    ...Object.entries(room.place).filter(([k, p]) => p === 0 && /^h\d/.test(k)).map(([ref]) => ({ ref, name: 'House furniture', icon: '🏠', sell: 0 }))];
}
export function buyThing(s, id, o, near) {
  const t = thingById(id), room = ensureRoom(s); if (!t) return { ok: false, msg: 'That is not available.' };
  if (t.off && !offCampus(s)) return { ok: false, msg: 'The porter will not allow that in a hostel. You need a house off campus.' };
  if (Object.keys(room.things).length >= MAX_THINGS) return { ok: false, msg: 'Your home is full. Sell something first.' };
  if (!(s.money >= t.price)) return { ok: false, msg: `You need ₦${t.price.toLocaleString('en-NG')} for this.` };
  let n = 1; while (room.things['x' + n]) n++;
  const ref = 'x' + n; s.money -= t.price; room.things[ref] = id;
  const why = autoPlace(room, o, ref, near);
  return { ok: true, cost: t.price, ref: why ? null : ref, label: t.name, msg: why ? `${t.name} bought. ${NO.full.replace('There is', 'It is in storage because there is')}` : `${t.name} bought. Drag it where you want it.` };
}
export function takeOut(s, ref, o, near) {
  const room = ensureRoom(s);
  if (ref.startsWith('own:')) { const f = furnitureById(ref.slice(4)); if (!f || !room.owned.includes(f.id)) return { ok: false, msg: 'You do not have that.' }; room.equipped[f.kind] = f.id; tidy(room, o); return { ok: true, ref: f.kind, msg: `${f.name} placed.` }; }
  if (/^h\d/.test(ref)) { if (room.place[ref] !== 0) return { ok: false, msg: 'That is already in the house.' }; delete room.place[ref]; tidy(room, o); return { ok: true, ref, msg: 'Put back where it was.' }; }
  if (ref.startsWith('g-') && !hasGear(s, ref.slice(2))) return { ok: false, msg: 'You do not have that.' };
  const why = autoPlace(room, o, ref, near); return why ? { ok: false, msg: NO.full } : { ok: true, ref, msg: 'Placed. Drag it where you want it.' };
}
export function putAway(s, ref) {
  const room = ensureRoom(s);
  if (ref === 'bed') return { ok: false, msg: 'You need somewhere to sleep. Swap the bed instead.' };
  if (/^h\d/.test(ref)) room.place[ref] = 0; else if (ref[0] === 'x' || ref.startsWith('g-')) delete room.place[ref]; else { room.equipped[ref] = null; delete room.place[ref]; }
  return { ok: true, msg: 'In storage. It is still yours.' };
}
export function sellThing(s, ref) {
  const spare = ref.startsWith('own:') && furnitureById(ref.slice(4)), d = spare ? { name: spare.name, sell: Math.round(spare.price * SELL) } : describe(s, ref), room = ensureRoom(s); // read last: each call makes a clean copy
  if (!d?.sell) return { ok: false, msg: 'Nobody will buy that.' };
  if (ref[0] === 'x') { if (!room.things[ref]) return { ok: false, msg: 'You do not have that.' }; delete room.things[ref]; delete room.place[ref]; }
  else if (ref.startsWith('g-')) { if (!hasGear(s, ref.slice(2))) return { ok: false, msg: 'You do not have that.' }; delete s.gear[ref.slice(2)]; delete room.place[ref]; }
  else { const f = spare || furnitureById(room.equipped[ref]); if (!f || !room.owned.includes(f.id)) return { ok: false, msg: 'You do not have that.' }; room.owned = room.owned.filter((x) => x !== f.id); if (room.equipped[f.kind] === f.id) { room.equipped[f.kind] = f.kind === 'bed' ? 'mattress' : null; delete room.place[f.kind]; } }
  s.money += d.sell; return { ok: true, earn: d.sell, label: d.name, msg: `Sold for ₦${d.sell.toLocaleString('en-NG')}.` };
}
export const shopList = (s, group) => THINGS.filter((t) => t.group === group && (!t.off || offCampus(s)));

// ---------- Sharing the look of the house with roommates ----------
export const packSpots = (room) => Object.entries(room.place).map(([ref, p]) => (p === 0 ? `${ref}~0` : [ref, room.things[ref] || '', ...p.map((n) => Math.round(n * 100))].join('~'))).join('.').slice(0, 2400);
export function readSpots(text) {
  const things = {}, place = {};
  for (const part of String(text || '').split('.')) { const [ref, id, ...n] = part.split('~'); if (!ref) continue; if (id === '0' && !n.length) { place[ref] = 0; continue; } if (n.length !== 4) continue; if (id) things[ref] = id; place[ref] = n.map((v) => Number(v) / 100); }
  return { things, place };
}
export { FURNITURE, W, D };
