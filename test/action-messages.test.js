import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, newState, actionStatus, dynamicActions, fmtMoney } from '../src/game.js';

test('every action can say whether it is open, for any student, day and hour', () => {
  for (const [gender, residence] of [['male', 'hostel-ob'], ['female', 'giri'], ['male', 'iddo'], ['female', 'gwagwalada']]) {
    const s = newState('Ada', { gender, residence });
    for (const day of [1, 2, 5, 6, 7, 10, 20]) for (const hour of [1, 9, 14, 18, 21]) for (const money of [0, 500000]) {
      Object.assign(s, { day, minutes: hour * 60, money });
      for (const key of Object.keys(ACTIONS)) for (const a of [...ACTIONS[key], ...dynamicActions(s, key)]) {
        const r = actionStatus(s, a);
        if (!r.ok) assert.match(String(r.reason), /\S/, `${key}: ${a.label}`);
        assert.doesNotMatch(String(r.reason) + a.label, /NaN|\[object|₦-/, `${key}: ${a.label}`);
        // The reason must also be ready when only the condition fails.
        if (a.cond && !a.cond(s)) assert.doesNotThrow(() => a.condMsg(s), `${key}: ${a.label}`);
      }
    }
  }
});

test('money never reads as minus zero', () => {
  assert.equal(fmtMoney(-0), '₦0');
  assert.equal(fmtMoney(-0.2), '₦0');
  assert.equal(fmtMoney(-1500), '-₦1,500');
  assert.equal(fmtMoney(21200), '₦21,200');
});
