import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { activity, following, toggleFollow, toggleFavourite, wallpaper, recordAlert, readAlerts, unreadAlerts } from '../src/pocket.js';
import { campusDay } from '../src/campus-day.js';
import { ensureDay, swapHustle, track } from '../src/missions.js';
import { newState } from '../src/game.js';

test('older saves open with the original wallpaper and no backlog of unread alerts', () => {
  const s = { inbox: [{ t: 'Day 1', msg: 'Old' }] };
  assert.equal(wallpaper(s), 'dusk');
  assert.equal(wallpaper({wallpaper:'constructor'}), 'dusk');
  assert.equal(unreadAlerts(s), 0);
  assert.equal(following(s), undefined);
  recordAlert(s, 'Now', 'Credit', 'good', 'wallet');
  recordAlert(s, 'Now', 'Message', '', 'whatsapp');
  assert.equal(unreadAlerts(s), 1);
  readAlerts(s);
  assert.equal(unreadAlerts(s), 0);
  assert.equal(s.inbox[1].app, 'wallet');
  assert.equal(s.inbox.length, 3);
});

test('the inbox count tracks retained alerts only', () => {
  const s = {};
  for (let i = 0; i < 45; i++) recordAlert(s, 'Day 1', String(i), '');
  assert.equal(unreadAlerts(s), 40);
  assert.equal(s.inbox[0].msg, '44');
  assert.equal(s.inbox.at(-1).msg, '5');
});

test('map stars and wallpaper survive a save and are local to one student', () => {
  const s = { wallpaper: 'bloom' };
  for (const id of ['library', 'keke', 'library']) toggleFavourite(s,id);
  const saved = JSON.parse(JSON.stringify(s));
  assert.deepEqual(saved.favourites, ['keke']);
  assert.equal(wallpaper(saved), 'bloom');
  assert.equal(wallpaper({}), 'dusk');
});

test('one daily goal can be followed, unfollowed, swapped or reset at midnight', () => {
  const s = newState('Jide');
  ensureDay(s);
  const [a,b] = s.ms.list;
  toggleFollow(s, a.id);
  toggleFollow(s, b.id);
  assert.equal(following(s), b);
  toggleFollow(s, b.id);
  assert.equal(following(s), undefined);
  toggleFollow(s, a.id);
  swapHustle(s,0);
  assert.equal(following(s), undefined);
  toggleFollow(s, b.id);
  s.day++;
  ensureDay(s);
  assert.equal(following(s), undefined);
});

test('progress disappears after the second ride without duplicating payouts', () => {
  const s = newState('Ada');
  ensureDay(s);
  s.ms.list[1] = { id:'keke', prog:0, done:false };
  toggleFollow(s,'keke');
  track(s,{type:'ride'});
  assert.equal(following(s).prog,1);
  track(s,{type:'ride'});
  assert.equal(following(s),undefined);
  const paid = s.money;
  track(s,{type:'ride'});
  assert.equal(s.money,paid);
});

test('activity labels reflect the actual venue, rain, and opening time', () => {
  const day = (day, minutes) => campusDay({...newState('Uche'), day, minutes});
  const mon = day(1, 478);
  assert.ok(activity(mon.session.venue,mon).includes(mon.session.code));
  assert.equal(activity('keke',day(2,389)), '');
  assert.ok(activity('keke',day(2,390)));
  assert.ok(activity('sports', day(7,1000)));
  assert.equal(activity('sports', day(16,1013)), '');
});

test('only news worth coming back to is kept under the bell', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /function toast\(msg, kind = '', app = '', keep = !!app\)/); assert.match(main, /if \(state && keep\) recordAlert/);
  assert.doesNotMatch(main, /Arrived at your spot|Phone in cream mode'|toast\(.*You arrived at/);
});
