import test from 'node:test';
import assert from 'node:assert/strict';
import { beside, pose, touchActions, touchMenu, touchable } from '../src/touch.js';
import { PLANS, buildNav, entryPoint, footprint, planFor } from '../src/interior-plans.js';
import { ACTIONS, newState, perform, actionStatus } from '../src/game.js';
import { THINGS } from '../src/decor-catalog.js';
import { FURNITURE } from '../src/rooms.js';

const state = () => { const s = newState('A', { gender: 'male', residence: 'hostel-ob' }); s.minutes = 600; s.fun = 50; s.energy = 50; return s; };
test('almost everything you can buy for your room does something when touched', () => {
  const plain = new Set(['bigrug', 'roundrug']);
  for (const x of THINGS) { const m = touchMenu([`x:${x.id}`, 0, 0, 0], { own: true }); assert.equal(!!m, !plain.has(x.id), x.id); if (m) { assert.equal(m.name, x.name); assert.ok(m.real || m.acts.length, x.id); } }
  for (const f of FURNITURE.filter((f) => f.kind !== 'rug')) { const m = touchMenu([`own:${f.id}`, 0, 0, 0], { own: true }); assert.ok(m && (m.real || m.acts.length), f.id); assert.equal(m.name, f.name); }
});
test('the actions a thing points to really exist', () => {
  const labels = [...ACTIONS.hostel, ...ACTIONS['area-giri'], ...ACTIONS.tozy, ...ACTIONS.sug].map((a) => a.label);
  for (const k of ['sofa', 'mattress', 'starterdesk', 'tv', 'console', 'theatre', 'treadmill', 'washer', 'microwave', 'dispenser', 'fridge', 'kcounter', 'dining', 'bookcase', 'gametable']) for (const part of touchMenu([k, 0, 0, 0], { own: true }).real.split('|')) assert.ok(labels.some((l) => new RegExp(part, 'i').test(l)), `${k}: ${part}`);
});
test('you can sleep only in your own bed', () => {
  const other = touchMenu(['bunk', 0, 0, 0]); assert.equal(other.real, null); assert.deepEqual(other.acts.map((a) => a.pose), ['sit']);
  assert.match(touchMenu(['own:mattress', 0, 0, 0], { own: true }).real, /Sleep/);
});
test('a thing helps once an hour, and things that need light say so', () => {
  const s = state(), acts = () => touchActions(s, touchMenu(['x:sofa', 0, 0, 0]).acts, () => true), before = s.energy;
  perform(s, acts()[0], () => {}, { clock: false }); assert.equal(s.energy, before + 4); perform(s, acts()[0], () => {}, { clock: false }); assert.equal(s.energy, before + 4);
  s.minutes += 61; perform(s, acts()[0], () => {}, { clock: false }); assert.equal(s.energy, before + 8);
  const [cold] = touchActions(s, touchMenu(['x:standfan', 0, 0, 0]).acts, () => false); assert.equal(actionStatus(s, cold).ok, false); assert.match(actionStatus(s, cold).reason, /NEPA/);
  const [clock] = touchActions(s, touchMenu(['x:clock', 0, 0, 0]).acts, () => true); assert.match(perform(s, clock, () => {}, { clock: false }).msg, /11:01 AM/);
  assert.ok(Object.keys(s.touched).length <= 3);
});
test('seats face the right way and never share a place with somebody', () => {
  const sit = { pose: 'sit' }; assert.deepEqual(pose(['x:sofa', 0, 0, 0], sit, { x: 0, z: 1 }).map((v) => (typeof v === 'number' ? +v.toFixed(2) : v)), ['seat', 0, .06, 0, .55]);
  assert.equal(pose(['own:plasticchair', 0, 0, 180], sit, { x: 0, z: 1 })[3], 0); assert.equal(pose(['chair', 0, 0, 0], sit, { x: 0, z: 1 }, () => true), undefined);
  const moved = pose(['sofa', 0, 0, 90], sit, { x: 1, z: 0 }, (x, z) => Math.abs(z) < .3); assert.ok(Math.abs(moved[2]) > .4); assert.equal(moved[3], 90);
  assert.equal(pose(['own:mattress', 0, 0, 0], sit, { x: 2, z: 0 })[3], 90); assert.deepEqual(pose(['own:mattress', 1, 2, 0], { pose: 'lie' }, { x: 2, z: 0 })[0], 'own:mattress');
});
test('in every building, nearly everything you can touch can be reached, and you stand beside it', () => {
  let all = 0, ok = 0; const missed = {};
  for (const type of Object.keys(PLANS)) { const plan = planFor(type, {}); plan.floors.forEach((f, fi) => { const nav = buildNav(plan, fi), me = fi ? { x: f.stations[0]?.at[0] ?? 0, z: f.stations[0]?.at[1] ?? 0 } : entryPoint(plan);
    for (const it of f.items.filter((i) => touchable(i[0]))) { all++; const p = beside(nav, it, me); if (!p) { (missed[type] ??= []).push(it[0]); continue; } ok++; const b = footprint(it); assert.ok(Math.hypot(Math.max(b.x1 - p.x, 0, p.x - b.x2), Math.max(b.z1 - p.z, 0, p.z - b.z2)) < 1.5, `${type} ${it}`); } }); }
  assert.ok(ok / all > .9, `${ok} of ${all}: ${JSON.stringify(missed)}`);
});
