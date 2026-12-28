import test from 'node:test';
import assert from 'node:assert/strict';
import { CARS, CAR_SELL, PAINTS, RESPRAY, buyACar, carsApp, garage, garageWorth, myCar, readRide, respray, rideCode, sellCar, steer, tripDone, useCar } from '../src/cars.js';
import { makeCar } from '../src/car-models.js';
import { newState, ACTIONS } from '../src/game.js';
import { netWorth, rideQuote } from '../src/economy.js';
import { HOUSE_PLANS } from '../src/house-plans.js';
import { buildNav, entryPoint, footprint, planFor, wallPieces } from '../src/interior-plans.js';
import { ensureRoom } from '../src/rooms.js';
import { openWay } from '../src/decor.js';

const student = (o = {}) => ({ ...newState('Ada', { residence: 'hostel-og' }), gender: 'female', money: 1e8, ...o });
test('buying, choosing, painting and selling always add up', () => {
  const s = student(); let cash = s.money;
  for (const c of CARS) { const r = buyACar(s, c.id, 'red'); assert.ok(r.ok); cash -= c.price; assert.equal(s.money, cash); assert.equal(s.car, c.id); assert.equal(buyACar(s, c.id).ok, false); assert.equal(s.money, cash); }
  assert.equal(netWorth(s), Math.round(cash + garageWorth(s))); assert.ok(useCar(s, 'golf').ok); assert.equal(myCar(s).name, 'Tokunbo Golf');
  assert.equal(respray(s, 'golf', 'red').ok, false); assert.ok(respray(s, 'golf', 'gold').ok); cash -= RESPRAY; assert.equal(s.money, cash); assert.equal(myCar(s).paint, 'gold'); assert.equal(respray(s, 'golf', 'pink').ok, false);
  assert.equal(sellCar(s, 'golf').earn, Math.round(CARS[0].price * CAR_SELL)); assert.equal(s.car, 'corolla'); assert.equal(sellCar(s, 'golf').ok, false);
  const poor = student({ money: 5 }); assert.equal(buyACar(poor, 'golf').ok, false); assert.equal(poor.money, 5); assert.equal(myCar(poor), null);
});
test('old saves keep their car, and Daddy’s car is not yours to sell or paint', () => {
  const s = student({ car: 'corolla' }); assert.deepEqual(garage(s), [{ id: 'corolla', paint: 'silver' }]);
  const d = student({ car: 'camry' }); assert.equal(myCar(d).name, "Daddy's Camry"); assert.equal(sellCar(d, 'camry').ok, false); assert.equal(respray(d, 'camry', 'red').ok, false); assert.equal(garageWorth(d), 0); assert.ok(buyACar(d, 'muscle').ok); assert.equal(garage(d).length, 2);
  const bad = student({ car: 'spaceship', garage: [{ id: 'x' }, null, { id: 'golf', paint: 'zebra' }, { id: 'golf' }] }); assert.deepEqual(garage(bad), [{ id: 'golf', paint: 'silver' }]); assert.equal(bad.car, 'golf');
});
test('better cars are faster and thirstier, and trouble costs only what you have', () => {
  const base = { fare: 600, mins: 35, offCampus: true }, q = CARS.map((c) => rideQuote(student({ car: c.id, minutes: 720 }), 'car', base)); q.slice(1).forEach((x, i) => { assert.ok(x.mins <= q[i].mins); assert.ok(x.fare >= q[i].fare); });
  assert.ok(ACTIONS.keke.some((a) => /^Drive to/.test(a.label))); const s = student({ car: 'golf', money: 500 }); assert.match(tripDone(s, () => 0), /mechanic/); assert.equal(s.money, 0); assert.equal(tripDone(s, () => 0.99), null);
});
test('other players can tell every car and colour from one small number', () => { const seen = new Set(); for (const id of [...CARS.map((c) => c.id), 'camry']) for (const [paint] of PAINTS) { const n = rideCode({ id, paint }); assert.ok(n >= 2 && n < 100); seen.add(n); assert.deepEqual(readRide(n), { id, paint }); assert.ok(makeCar(id, paint).children.length > 4); } assert.equal(seen.size, 48); assert.equal(rideCode(null), 1); assert.equal(readRide(1), null); assert.equal(readRide(99), null); });
test('steering: forward, turning, braking, reversing, and never through a wall', () => {
  const w = { x: 0, z: 0, r: 0, v: 0 }, go = (x, z, t, o) => { for (let i = 0; i < t * 30; i++) steer(w, { x, z }, 1 / 30, { top: 14, ...o }); };
  go(0, 1, 3); assert.ok(w.z > 20 && Math.abs(w.x) < 0.01); assert.ok(w.v <= 14.01); go(1, 0, 3); assert.ok(Math.abs(w.r - Math.PI / 2) < 0.1); go(0, 0, 2); assert.equal(w.v, 0);
  const x = w.x; go(-1, 0, 1); assert.ok(w.x < x, 'pulling back reverses'); assert.ok(Math.abs(w.r - Math.PI / 2) < 0.3, 'and the car does not spin round');
  Object.assign(w, { x: 0, z: 0, r: 0, v: 0 }); go(0, 1, 5, { free: (p) => p.z < 10 }); assert.ok(w.z < 10 && w.z > 7); assert.equal(w.v, 0); go(0, -1, 1, { free: (p) => p.z < 10 }); assert.ok(w.z < 8.5, 'you can back out again'); go(0, 0, 1); const z = w.z; go(0, 1, 2, { wait: true }); assert.ok(Math.abs(w.z - z) < 0.01, 'waits for people');
});
for (const house of Object.keys(HOUSE_PLANS)) test(`${house}: the car fits in the compound and blocks nothing`, () => {
  const area = house === 'duplex' ? 'gwagwalada' : 'giri', plan = planFor('lodge', { area, house, room: ensureRoom(student()), car: { id: 'gwagon', paint: 'black' } }), f = plan.floors[0], car = f.items.find((i) => i[4] === 'mycar'), b = footprint(car), hit = (r) => b.x1 < r.x2 && r.x1 < b.x2 && b.z1 < r.z2 && r.z1 < b.z2;
  assert.ok(openWay(plan)); for (const i of f.items) if (i !== car && footprint(i).blocks) assert.ok(!hit(footprint(i)), String(i)); for (const w of wallPieces(f, plan.entrance)) if (!w.door) assert.ok(!hit({ x1: Math.min(w.x1, w.x2) - 0.08, x2: Math.max(w.x1, w.x2) + 0.08, z1: Math.min(w.z1, w.z2) - 0.08, z2: Math.max(w.z1, w.z2) + 0.08 }));
  const s = f.stations.find((x) => x.id === 'mycar'), nav = buildNav(plan, 0); assert.ok(nav.walkable({ x: s.at[0], z: s.at[1] })); assert.ok(nav.path(entryPoint(plan), { x: s.at[0], z: s.at[1] })); assert.ok(ACTIONS['area-' + area].some((a) => new RegExp(s.pattern).test(a.label)));
});
test('the Cars app offers the right buttons', () => { const s = student({ money: 700000 }), head = (t) => t, esc = String; assert.match(carsApp(s, esc, head, { pick: 'golf' }), /buy:golf" >/); assert.match(carsApp(s, esc, head, { pick: 'gwagon' }), /buy:gwagon" disabled/); buyACar(s, 'golf'); const h = carsApp(s, esc, head, { pick: 'golf', paint: 'red', drive: true }); assert.match(h, /sell:golf/); assert.match(h, /spray:golf/); assert.match(h, /data-car-do="here"/); });
test('nobody drives without a car of their own', () => {
  const base = { fare: 600, mins: 35, offCampus: true }, drives = Object.entries(ACTIONS).flatMap(([, l]) => l).filter((a) => a.mode === 'car'); assert.ok(drives.length >= 4);
  for (const car of [null, undefined, true, 'spaceship']) { const s = student({ car, minutes: 720 }); assert.equal(rideQuote(s, 'car', base).ok, false); for (const a of drives) { assert.ok(!a.show(s), a.label); assert.ok(!a.cond(s)); } }
  const s = student({ car: 'golf', minutes: 720 }); assert.ok(rideQuote(s, 'car', base).ok); assert.ok(drives.every((a) => a.show(s) && a.cond(s)));
  const sold = student({ car: 'golf', minutes: 720 }); assert.ok(sellCar(sold, 'golf').ok); assert.equal(rideQuote(sold, 'car', base).ok, false);
});
test('the campus server, the database and the game agree on every car', async () => {
  const { CAR_IDS, CAR_PAINTS, carIn } = await import('../server/campus/server.mjs'), sql = (await import('node:fs')).readFileSync(new URL('../supabase/migrations/202612280011_cars.sql', import.meta.url), 'utf8');
  assert.equal(CAR_PAINTS, PAINTS.length); for (const id of [...CARS.map((c) => c.id), 'camry']) { assert.ok(CAR_IDS.includes(id)); for (const [paint] of PAINTS) assert.equal(carIn(rideCode({ id, paint })), id); }
  for (const c of CARS) assert.ok(sql.includes(`when '${c.id}' then ${c.price} `), c.id); assert.equal(carIn(0), null); assert.equal(carIn(1), null); assert.equal(carIn(99), 'none');
});
