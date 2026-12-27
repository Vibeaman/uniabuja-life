import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { nowDoing } from '../src/returning.js';
import { campusDay } from '../src/campus-day.js';
import { signOut, signedIn } from '../src/player-wallet.js';

const HOSTEL = { id: 'hostel-ob', key: 'hostel' };
const at = (day, h, o = {}) => Object.assign(newState('T'), { day, minutes: h * 60, energy: 80, residence: 'hostel-ob', gender: 'male' }, o);

test('there is always something sensible to come back to, and setting the scene changes nothing', () => {
  const seen = new Set();
  for (let day = 1; day <= 14; day++) for (let h = 0; h < 24; h += .5) {
    const s = at(day, h), before = JSON.stringify(s), d = nowDoing(s, HOSTEL);
    assert.ok(d?.action && d.text && d.id, `day ${day} ${h}`); assert.equal(JSON.stringify(s), before); seen.add(d.text);
    if (h < 7 || h >= 23) assert.equal(d.text, 'sleeping'); else assert.ok(!d.sleep || s.energy < 25);
  }
  assert.ok(seen.size >= 6, [...seen].join());
});
test('they sleep only where they live, and nobody is moved across town', () => {
  assert.equal(nowDoing(at(2, 2), null), null);
  assert.equal(nowDoing(at(2, 2, { away: 'giri', residence: 'giri' }), { id: 'giri', key: 'area-giri' }).id, 'giri');
  assert.equal(nowDoing(at(2, 12, { away: 'iddo', residence: 'giri' }), null), null);
});
test('a lecture they attended for you is still going on', () => {
  for (let day = 1; day <= 5; day++) for (let h = 8; h < 17; h += .5) {
    const s = at(day, h), L = campusDay(s).session; if (!L) continue;
    s.attended = `${day}-${L.start}`; const d = nowDoing(s, HOSTEL); assert.match(d.text, new RegExp(L.code)); assert.equal(d.id, L.venue); return;
  }
  assert.fail('no lecture found');
});
test('signing out clears this browser first, even offline, and drops the renewal token', async () => {
  const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  m.set('uniabuja:session', '{"id":"a","refresh":"r1"}'); m.set('uniabuja-life-v1', 'SAVE'); assert.ok(signedIn());
  const calls = []; await signOut(async (path, body, token) => { assert.equal(signedIn(), false); calls.push([path.split('?')[0], token]); return { access_token: 't' }; });
  assert.deepEqual(calls, [['/auth/v1/token', undefined], ['/auth/v1/logout', 't']]); assert.equal(m.get('uniabuja-life-v1'), 'SAVE');
  m.set('uniabuja:session', '{"id":"a","refresh":"r1"}'); await signOut(async () => { throw Error('offline'); }); assert.equal(signedIn(), false);
});
