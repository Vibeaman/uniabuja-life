import test from 'node:test';
import assert from 'node:assert/strict';
import { climateOn, climateNow, CLIMATES } from '../src/climate.js';
import { campusDay } from '../src/campus-day.js';
import { newState } from '../src/game.js';
const d = (x) => Date.parse(x + 'T00:00:00Z') / 864e5;
test('the date decides the season', () => {
  for (const [x, k] of [['2026-12-29', 'harmattan'], ['2026-11-01', 'harmattan'], ['2027-02-28', 'harmattan'], ['2027-03-01', 'heat'], ['2027-04-30', 'heat'], ['2027-05-01', 'rains'], ['2027-10-31', 'rains']]) assert.equal(climateOn(d(x)), k, x);
  assert.equal(climateNow({ day: 3 }), 'rains'); assert.equal(climateNow({ epochDay: d('2027-02-27'), day: 3 }), 'heat');
});
test('no rain in harmattan, some in the heat, most in the rains', () => {
  const wet = (from) => { let n = 0; for (let day = 1; day <= 30; day++) { const s = newState('Ada'); Object.assign(s, { epochDay: d(from), day }); let w = false; for (let m = 700; m < 1100; m += 10) { s.minutes = m; w ||= campusDay(s).rain; } n += w; } return n; };
  assert.equal(wet('2026-12-01'), 0); const heat = wet('2027-04-01'), rains = wet('2027-07-01'); assert.ok(heat > 0 && heat < rains, `${heat} ${rains}`);
  assert.equal(Object.keys(CLIMATES).length, 3);
});
