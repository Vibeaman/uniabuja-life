import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, actionStatus, newState, perform } from '../src/game.js';
import { CLUBS, CLUB_IDS, SHOWS, clubIn, clubOpen, doorFee, isShow, isVip, nightOf, payDoor, showInfo, spentTonight, tipsy } from '../src/clubs.js';
import { PARADE, partyLook } from '../src/club-stage.js';
import { normaliseAppearance } from '../src/wardrobe.js';
import { planFor, buildNav, entryPoint } from '../src/interior-plans.js';

const out = (id, more = {}) => Object.assign(newState('A', { gender: 'male', residence: 'giri' }), { away: CLUBS[id].area, here: id, venue: id, day: 9, minutes: 21 * 60, money: 2e7, energy: 90, hunger: 90, ...more });
const does = (id, re) => ACTIONS[id].find((a) => re.test(a.label));

test('each town has one club, open from 8 PM to 4 AM', () => {
  assert.deepEqual(['iddo', 'gwagwalada', 'giri'].map((a) => clubIn(a).name), ['Kayzees Lounge', 'Tozy Hotel', 'Club Harmattan']);
  for (const [h, open] of [[19.9, false], [20, true], [23.9, true], [0, true], [3.9, true], [4, false], [12, false]]) assert.equal(clubOpen(h * 60), open, h);
  for (const area of ['iddo', 'gwagwalada', 'giri']) { const a = ACTIONS['area-' + area].find((x) => x.venue); assert.equal(actionStatus(out(clubIn(area).id, { minutes: 600 }), a).ok, false); assert.equal(actionStatus(out(clubIn(area).id), a).ok, true); }
});
test('entry is paid once a night, and midnight is the same night', () => {
  const s = out('kayzees'), m = s.money; assert.equal(payDoor(s, 'kayzees').ok, true); assert.equal(m - s.money, 10000);
  s.day++; s.minutes = 60; assert.equal(doorFee(s, 'kayzees'), 0); assert.ok(doorFee(s, 'tozy') > 0); assert.equal(nightOf(s), 9);
  s.minutes = 21 * 60; assert.equal(doorFee(s, 'kayzees'), 10000); assert.equal(spentTonight(s), 0);
  const poor = out('tozy', { money: 100 }); assert.equal(payDoor(poor, 'tozy').ok, false); assert.equal(poor.money, 100);
});
test('VIP actions show only with a pass, and the rope stands in the doorway without one', () => {
  const s = out('kayzees'), sofa = does('kayzees', /^VIP lounge: relax/), pass = does('kayzees', /^VIP rope/);
  assert.equal(sofa.show(s), false); perform(s, pass, () => {}, { clock: false }); assert.equal(isVip(s, 'kayzees'), true); assert.equal(sofa.show(s), true); assert.equal(pass.show(s), false);
  for (const id of CLUB_IDS) for (const vip of [true, false]) { const p = planFor(id, { vip }), nav = buildNav(p, 0); assert.equal(!!nav.path(entryPoint(p), { x: 9.4, z: -5 }), vip, id); }
});
test('spending takes exactly the price shown and counts for the night', () => {
  for (const id of CLUB_IDS) for (const a of ACTIONS[id].filter((x) => x.stage && x.cost)) {
    const s = out(id), m = s.money, [kind, n] = a.stage; assert.equal(isShow(kind, n), true); perform(s, a, () => {}, { clock: false });
    assert.equal(m - s.money, a.cost, a.label); assert.equal(spentTonight(s), a.cost); if (['bottle', 'dorime', 'spray'].includes(kind)) assert.equal(showInfo(id, kind, n).cost, a.cost, a.label);
  }
  assert.ok(does('kayzees', /Odogwu/).cost >= 5e6); assert.equal(isShow('dorime', 9), false); assert.equal(isShow('toString', 0), false); assert.equal(isShow('spray', 1.5), false);
});
test('three strong drinks mean no driving, water helps, and the bar stops serving', () => {
  const s = out('kayzees', { car: { id: 'corolla', paint: 'red' } }), drink = does('kayzees', /cocktail/), water = does('kayzees', /water/); let last;
  for (let i = 0; i < 3; i++) last = perform(s, drink, () => {}, { clock: false }); assert.match(last.msg, /No driving/); assert.equal(tipsy(s), true);
  perform(s, water, () => {}, { clock: false }); assert.equal(tipsy(s), false);
  for (let i = 0; i < 3; i++) perform(s, drink, () => {}, { clock: false }); assert.equal(actionStatus(s, drink).ok, false); assert.equal(actionStatus(s, does('kayzees', /Chapman/)).ok, true);
});
test('everyone in the club wears clothes the game really has', () => {
  const looks = [...PARADE, ...['bouncer', 'dj', 'hostess', 'bartender', 'clubber'].flatMap((r) => ['male', 'female'].flatMap((g) => [0, 1, 2, 3].map((i) => partyLook(r, g, i))))];
  for (const l of looks) { const n = normaliseAppearance(l); for (const [k, v] of Object.entries(l)) assert.equal(n[k], v, `${k}: ${v}`); }
});
test('the server lets through the same shows as the game', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../server/campus/server.mjs', import.meta.url), 'utf8'), m = /SHOWS = (\{[^}]+\})/.exec(src)[1];
  assert.deepEqual(Function(`return ${m}`)(), SHOWS);
});
