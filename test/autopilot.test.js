import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, ACTIONS } from '../src/game.js';
import { pickPlan, urgentNeeds } from '../src/autopilot.js';

const campus = (s) => Object.keys(ACTIONS).filter((k) => !k.startsWith('area')).map((k, i) => ({ id: k === 'hostel' ? 'hostel-ob' : k, key: k, dist: 10 + i * 5 }));
const at = (o) => Object.assign(newState('T'), { money: 10000, minutes: 12 * 60, residence: 'hostel-ob' }, o);

test('nothing to do when every need is fine', () => {
  const s = at({});
  assert.equal(urgentNeeds(s).length, 0);
  assert.equal(pickPlan(s, campus(s)), null);
});

test('the most urgent need wins and each picks a sensible action', () => {
  const s = at({ bladder: 8, hunger: 25 });
  assert.equal(urgentNeeds(s)[0].need, 'bladder');
  const cases = { bladder: /toilet/i, hunger: /.+/, hygiene: /bath/i, fun: /.+/ };
  for (const [need, re] of Object.entries(cases)) {
    const t = at({ [need]: 5 });
    const p = pickPlan(t, campus(t));
    assert.ok(p, need); assert.equal(p.need, need); assert.match(p.action.label, re);
    assert.ok(p.action.fx[need] > 0);
  }
});

test('sleeps a full night at night but only naps in the day', () => {
  const night = at({ energy: 40, minutes: 23 * 60 });
  assert.ok(pickPlan(night, campus(night)).action.mins >= 300);
  const day = at({ energy: 15 });
  const p = pickPlan(day, campus(day));
  assert.ok(p.action.sleep && p.action.mins < 300);
});

test('home actions only at home, and an off-campus student rides home to sleep', () => {
  const s = at({ hygiene: 5, residence: 'giri' });
  const p = pickPlan(s, campus(s), { homeArea: 'giri' });
  assert.ok(!p || !p.action.home);
  const t = at({ energy: 30, minutes: 23 * 60, residence: 'giri' });
  assert.ok(pickPlan(t, campus(t), { homeArea: 'giri' }).rideHome);
});

test('a broke student does not spend half their money on comfort', () => {
  const s = at({ fun: 5, money: 1500 });
  const p = pickPlan(s, campus(s));
  assert.ok(!p || (p.action.cost || 0) <= 750);
});
