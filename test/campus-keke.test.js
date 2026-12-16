import test from 'node:test';
import assert from 'node:assert/strict';
import { campusKekeQuote, tripMins, WALK_SPEED, KEKE_SPEED } from '../src/economy.js';

const s = (o = {}) => ({ day: 3, minutes: 10 * 60, money: 5000, ...o });

test('campus keke fares go up with distance and run only in the day', () => {
  assert.equal(campusKekeQuote(s(), 30).ok, false);
  assert.equal(campusKekeQuote(s(), 80).fare, 100);
  assert.equal(campusKekeQuote(s(), 150).fare, 150);
  assert.equal(campusKekeQuote(s(), 260).fare, 200);
  assert.equal(campusKekeQuote(s({ minutes: 22 * 60 }), 150).ok, false);
  assert.equal(campusKekeQuote(s({ minutes: 6 * 60 }), 150).ok, false);
});

test('keke is faster than walking, costs more in fuel scarcity, and needs money', () => {
  const q = campusKekeQuote(s(), 200);
  assert.ok(q.mins < tripMins(200, WALK_SPEED));
  assert.ok(KEKE_SPEED > WALK_SPEED);
  assert.ok(campusKekeQuote(s({ fuelScarce: 3 }), 200).fare > q.fare);
  const broke = campusKekeQuote(s({ money: 50 }), 200);
  assert.equal(broke.ok, false); assert.match(broke.reason, /₦/);
});
