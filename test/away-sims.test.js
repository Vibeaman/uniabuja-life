import test from 'node:test';
import assert from 'node:assert/strict';
import { createAround, createAway, dayPlan, lastSeen, statusText } from '../src/away-sims.js';

const card = { home: 'hostel-ob', faculty: 'science', dept: 'CSC', look: { top: 'polo' } };
const at = (id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return { x: h % 180 - 90, z: (h >> 3) % 180 - 90 }; };
const ground = () => ({ door: (id) => (id === 'nowhere' ? null : at(id)), clear: () => true, route: (a, b) => [{ x: b.x, z: b.z }] });
const lagos = (day, h, m = 0) => Date.UTC(2026, 11, day, h - 1, m); // 28 December 2026 is a Monday
const dayOf = (day) => Math.floor((lagos(day, 12) + 3600000) / 86400000);

test('an ordinary day: home at night, class on weekdays, always something in order', () => {
  for (const name of ['ada', 'tunde', 'bola_x', 'ife99']) for (const home of ['hostel-ob', 'giri']) for (let day = 28; day < 35; day++) {
    const p = dayPlan({ name, card: { ...card, home } }, dayOf(day)), ids = p.map((b) => b.how);
    assert.equal(p[0].how, 'home'); assert.equal(p.at(-1).how, 'home'); assert.ok(p.at(-1).at < 1400);
    for (let i = 1; i < p.length; i++) assert.ok(p[i].at - p[i - 1].at >= 10, `${name} ${day} ${JSON.stringify(p)}`);
    const weekend = new Date(lagos(day, 12)).getUTCDay() % 6 === 0;
    if (weekend) assert.ok(!ids.includes('class')); else if (home !== 'giri') assert.ok(ids.includes('class'));
    if (home === 'giri') assert.equal(p.at(-1).id, 'keke');
  }
});
test('every phone sees the same student in the same place, and nobody jumps', () => {
  const a = createAway(ground()), b = createAway(ground()), p = { name: 'ada', card };
  a.set([p]); b.set([{ ...p, card: { ...card } }]);
  b.whereIs(b.people[0], lagos(28, 19));
  let last = null, outside = 0;
  for (let t = lagos(28, 5); t < lagos(28, 23); t += 1000) {
    const q = a.whereIs(a.people[0], t);
    if (t % 60000 === 0) assert.deepEqual(q, b.whereIs(b.people[0], t));
    if (!q.inside) { outside++; assert.ok(Number.isFinite(q.x + q.z + q.r)); if (last && !last.inside) assert.ok(Math.hypot(q.x - last.x, q.z - last.z) < 2.6, `jump at ${new Date(t).toISOString()}`); }
    last = q;
  }
  assert.ok(outside > 3 * 3600, 'seen outside for a good part of the day');
  assert.deepEqual(a.whereIs(a.people[0], lagos(29, 2)), { inside: 'hostel-ob', how: 'home', stop: 0 });
});
test('only people near you are drawn, never someone who is really here or blocked', () => {
  let ms = lagos(28, 5), found = 0;
  const a = createAway(ground(), () => ms); a.set([{ name: 'ada', card }, { name: 'bola', card }]);
  for (; ms < lagos(28, 21); ms += 300000) {
    const q = a.whereIs(a.people[0]); if (!q || q.inside) continue;
    a.whereIs(a.people[1]); a.clear(); a.update(q, (n) => n === 'bola', ms); found++;
    assert.deepEqual([...a.peers.keys()], ['ada']); assert.equal(a.peers.get('ada').away, true);
    a.clear(); a.update({ x: q.x + 500, z: q.z }, () => false, ms + 300); assert.equal(a.peers.size, 0);
  }
  assert.ok(found > 20);
});
test('indoors they stand on open floor, one to a spot, and never while asleep or in class', () => {
  let ms = lagos(28, 5), seen = 0; const people = Array.from({ length: 40 }, (_, i) => ({ name: 'student' + i, card })), open = Array.from({ length: 9 }, (_, i) => ({ x: i, z: 1 }));
  const a = createAway(ground(), () => ms); a.set(people);
  for (; ms < lagos(28, 21); ms += 900000) { for (let k = 0; k < 25; k++) a.inside('library', open, () => false, ms + k * 200); const xs = [...a.peers.values()].map((p) => p.trail.at(-1).x); seen += xs.length; assert.equal(new Set(xs).size, xs.length); assert.ok(xs.length <= 6); }
  assert.ok(seen > 0); a.inside('library', [], () => false, ms); assert.equal(a.peers.size, 0);
  ms = lagos(29, 2); a.inside('hostel-ob', open, () => false, ms); assert.equal(a.peers.size, 0);
});
test('a refreshed list keeps the same clothes, so nobody is dressed again', () => {
  const a = createAway(ground()); a.set([{ name: 'ada', card }]); const first = a.people[0].card;
  a.set([{ name: 'ada', ago: 9, card: structuredClone(card) }]); assert.equal(a.people[0].card, first); assert.equal(a.people[0].ago, 9);
  a.set([{ name: 'ada', card: { ...card, look: { top: 'tee' } } }]); assert.notEqual(a.people[0].card, first);
});
test('status words', () => {
  assert.equal(statusText({ on: true, ago: 5 }), 'Active now'); assert.equal(statusText(null), '');
  assert.equal(statusText({ on: false, ago: 7300 }), 'Last seen 2h ago'); assert.equal(lastSeen(20), '1 min ago'); assert.equal(lastSeen(90000), '1 day ago'); assert.equal(lastSeen(260000), '3 days ago');
});
test('checks in about once a minute, asks for the full list less often, and stops if the script is missing', async () => {
  let t = 1e6, reply = { away: [{ name: 'bola', ago: 60, card }], status: { bola: { on: false, ago: 60 } } }; const calls = [], away = createAway(ground());
  const make = () => createAround({ call: async (p) => { calls.push(p); if (reply instanceof Error) throw reply; return reply; }, self: () => ({ id: 'me', card, unseen: false }), names: () => ['bola'], away, now: () => t });
  let s = make(); await s.sync(); assert.equal(calls[0].want_away, true); assert.equal(away.people.length, 1);
  t += 10000; await s.sync(); assert.equal(calls.length, 1); assert.equal(s.of('bola').ago, 70); assert.equal(s.of('nobody'), null);
  t += 50000; await s.sync(); assert.equal(calls[1].want_away, false); assert.equal(away.people.length, 1);
  s.leave(); s.leave(); assert.equal(calls.filter((c) => c.operation === 'leave').length, 1);
  await s.sync(true); assert.equal(calls.at(-1).operation, 'here');
  reply = Object.assign(Error(), { missing: true }); const n = calls.length; s = make(); await s.sync(); await s.sync(true); assert.equal(calls.length, n + 1); assert.equal(s.off, true);
});
