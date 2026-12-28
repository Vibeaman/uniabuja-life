import test from 'node:test';
import assert from 'node:assert/strict';
import { cashOf, createBank, takeOff, thingsOf } from '../src/bank.js';
import { newState } from '../src/game.js';
import { buyACar, sellCar } from '../src/cars.js';
import { buyBusiness, sellBusiness } from '../src/economy.js';
import { takeHouse, takeHostel } from '../src/houses.js';
import { buyThing, homeOpts, sellThing } from '../src/decor.js';
import { buyGear } from '../src/upkeep.js';
import { startSend } from '../src/players.js';
import { ensureRoom, decorateRoom } from '../src/rooms.js';

const student = (o = {}) => ({ ...newState('Ada', { residence: 'hostel-og' }), gender: 'female', money: 6e7, sid: 'student-1234', ...o });
const wealth = (s) => cashOf(s) + Object.values(thingsOf(s)).reduce((a, b) => a + b, 0);
test('nothing you can buy or sell ever makes you richer in the bank’s eyes', () => {
  const s = student(); let w = wealth(s); const step = (name, f) => { const r = f(); assert.ok(r.ok, name + ': ' + r.msg); const n = wealth(s); assert.ok(n <= w + 1, `${name} ${w} → ${n}`); w = n; };
  step('car', () => buyACar(s, 'gwagon')); step('golf', () => buyACar(s, 'golf')); step('business', () => buyBusiness(s, 'food')); step('gear', () => buyGear(s, 'fridge'));
  step('rent', () => takeHouse(s, 'giri', 'mini')); step('sofa', () => buyThing(s, 'sofa', homeOpts(s))); step('shelf', () => decorateRoom(s, 'furniture', 'bookshelf', true)); step('duplex', () => takeHouse(s, 'gwagwalada', 'selfcon'));
  step('sell sofa', () => sellThing(s, 'x1')); step('sell fridge', () => sellThing(s, 'g-fridge')); step('sell shelf', () => { const r = sellThing(s, 'shelf'); return r; }); step('sell car', () => sellCar(s, 'gwagon')); step('sell business', () => sellBusiness(s, 'food')); step('hostel', () => takeHostel(s, 'hostel-og'));
  assert.ok(ensureRoom(s));
});
test('money on its way to a friend still counts until it arrives, and saving changes nothing', () => { const s = student({ money: 10000 }); assert.equal(startSend(s, 'bola', 4000, 't'), ''); assert.equal(s.money, 6000); assert.equal(cashOf(s), 10000); s.money -= 1000; s.savings += 1000; assert.equal(cashOf(s), 10000); });
test('what the server refuses comes off cash first, then savings, and never below zero', () => { const s = student({ money: 500, savings: 800 }); assert.equal(takeOff(s, 900), 900); assert.deepEqual([s.money, s.savings], [0, 400]); assert.equal(takeOff(s, 9999), 400); assert.deepEqual([s.money, s.savings], [0, 0]); });
test('the bank answers the student who asked, and is quiet when it is not set up', async () => {
  let s = student({ money: 1000 }), n = 0, reply = { cut: 0 }, told = 0; const b = createBank({ call: async () => { n++; return reply; }, current: () => s, changed: (t) => { told = t; } });
  assert.equal(await b.sync(), 'ok'); assert.equal(await b.sync(), 'same'); assert.equal(n, 1); s.money = 900000; reply = { cut: 600000 }; assert.equal(await b.sync(), 'cut'); assert.equal(s.money, 300000); assert.equal(told, 600000);
  const old = s; s.money = 5e6; reply = { cut: 4e6 }; const wait = b.sync(); s = student({ money: 7, sid: 'student-9999' }); await wait; assert.equal(s.money, 7, 'another student is left alone'); assert.equal(old.money, 5e6);
  let calls = 0; const none = createBank({ call: async () => { calls++; throw Object.assign(Error(), { missing: true }); }, current: () => s }); await none.sync(); await none.sync(); assert.equal(calls, 1); assert.ok(none.off);
});
