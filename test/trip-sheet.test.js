import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

test('Map opens the 3D overview (dock, M key, Map button and Go to… all use it)', () => {
  assert.match(main, /\$\('dock-map'\)\.onclick = \(\) => toggleMap\(\)/);
  assert.match(main, /\$\('map-btn'\)\.onclick = \(\) => toggleMap\(\)/);
  assert.match(main, /KeyM'.*toggleMap\(\)/);
  assert.match(main, /function goTo\(\)[\s\S]{0,140}enterMap\(\)/);
});

test('the travel sheet offers walk and campus keke, never okada on campus', () => {
  const trip = main.slice(main.indexOf('function openTrip('), main.indexOf('function openOffCampus('));
  assert.match(trip, /name: 'Walk'/);
  assert.match(trip, /name: 'Campus keke'/);
  assert.doesNotMatch(trip, /okada|🏍️/i);
});

test('the old minimap is gone and the needs hide behind the slim bar', () => {
  assert.match(css, /#minimap \{ display: none !important; \}/);
  assert.match(css, /#hud #needs \{ display: none !important; \}/);
});

test('phone home is swipeable pages of app icons with search', () => {
  assert.match(main, /class="ph-pages" id="ph-pages"/);
  assert.match(main, /APPS_PER_PAGE = 16/);
  assert.match(main, /id="ph-search"/);
});

test('nudge pills: class, test, fees only when they block you, class group', () => {
  const n = main.slice(main.indexOf('function nudgeList('), main.indexOf('function paintNudges('));
  assert.match(n, /key: 'test'/); assert.match(n, /key: `class-/); assert.match(n, /feesBlocked\(state\)/); assert.match(n, /key: 'chat'/);
  assert.match(n, /\.slice\(0, 2\)/);
});

import { runInNewContext } from 'node:vm';

test('needs follow the running game without replacing tab controls or resetting scroll', () => {
  const source = main.slice(main.indexOf("let charTab = 'needs'"), main.indexOf('// ---------- Wants:'));
  const summary = {}, content = {};
  const sheet = { querySelector: sel => sel === '.cs-content' ? content : summary };
  const state = { name: 'Daisy', hunger: 45, energy: 98, social: 29, hygiene: 47, bladder: 36, knowledge: 0 };
  let repaint;
  const api = runInNewContext(source + '\n({ openCharSheet, lowestNeed })', {
    state, bigSheet: sheet, esc: String, gpa: () => null, powerOn: () => true,
    mood: s => ({ label: 'Okay', emoji: '🙂', score: s.hunger }),
    feelings: () => [{ icon: '🌧', name: 'Rain', line: 'Wet shoes', score: -5 }],
    bsHead: () => '', openBigSheet: (_, paint) => { repaint = paint; paint(); },
  });
  assert.equal(api.lowestNeed(state), 'Lowest need · Social 29%');
  state.fun = 28;
  api.openCharSheet();
  assert.match(sheet.innerHTML, /Lowest need · Fun 28%/);
  assert.match(sheet.innerHTML, /Wet shoes/);
  assert.match(sheet.innerHTML, /data-tab="career"/);
  const original = sheet.innerHTML;
  sheet.scrollTop = 93;
  state.hunger = 12;
  repaint(true);
  assert.match(content.innerHTML, /Lowest need · Hunger 12%/);
  assert.match(summary.textContent, /12\/100/);
  assert.equal(sheet.innerHTML, original);
  assert.equal(sheet.scrollTop, 93);
});

import { hudLabels } from '../src/hud.js';

test('narrow screens keep the time and an ordinary wallet balance intact', () => {
  const s = { minutes: 449, day: 8, money: 15050 };
  const mood = { emoji: '😟', label: 'Stressed' };
  for (const width of [320, 360, 390, 412]) {
    const labels = hudLabels(s, mood, width);
    assert.equal(labels.clock, 'Mon 07:29');
    assert.equal(labels.money, '₦15,050');
    assert.ok(labels.fullClock.includes('Day 8'));
    assert.equal(labels.mood, width < 350 ? '😟' : '😟 Stressed');
  }
  assert.match(hudLabels(s, mood, 740).clock, /Day 8/);
});

test('large balances keep exact wallet values while compacting phone labels', () => {
  const s = { minutes: 1439, day: 105, money: 4504161363 };
  const mood = { emoji: '🥴', label: 'Uncomfortable' };
  const narrow = hudLabels(s, mood, 360);
  assert.equal(narrow.clock, 'Sun 23:59');
  assert.equal(narrow.mood, mood.emoji);
  assert.ok(narrow.money.length < 8);
  assert.equal(narrow.fullMoney, '₦4,504,161,363');
  assert.equal(hudLabels(s, mood, 1024).money, narrow.fullMoney);
});

test('only a unique visible time advantage earns a quickest badge', () => {
  const src = main.slice(main.indexOf('function displayedSeconds('), main.indexOf('function showTrip('));
  const { quickestTrip, secsTxt } = runInNewContext(src + '\n({ quickestTrip, secsTxt })');
  const walk = { seconds: 48 / 4.5 }, ride = { seconds: 9.2 };
  assert.equal(secsTxt(walk.seconds), '10 seconds');
  assert.equal(secsTxt(ride.seconds), '10 seconds');
  assert.equal(quickestTrip([walk, ride]), null);
  assert.equal(quickestTrip([walk]), null);
  assert.equal(quickestTrip([{ seconds: 59 }, { mins: 1 }]), null);
  assert.equal(quickestTrip([walk, { seconds: 18 }]), walk);
  assert.equal(quickestTrip([{ mins: 2 }, ride]), ride);
});

test('destination search refreshes when the library opens and preserves the search and scroll', () => {
  const src = main.slice(main.indexOf('function openWhereTo('), main.indexOf('// ---------- ⋯ quick menu'));
  const state = { day: 8, minutes: 479, money: 100 };
  const search = { value: 'Library' }, results = { contains: () => false };
  const bigSheet = { scrollTop: 82, querySelector: id => id === '#wt-q' ? search : results };
  let refresh;
  const open = runInNewContext(src + '\nopenWhereTo', {
    state, bigSheet, player: { position: { x: 0, z: 0 } }, exhausted: false, document: {},
    world: { locations: [{ id: 'library', name: 'University Library' }, { id: 'ict', name: 'ICT' }] },
    routeLength: () => 1, campusNow: () => ({}), openVenue: () => state.minutes >= 480,
    hoursOf: () => [8, 22], p2: x => String(x).padStart(2, '0'), campusKekeQuote: () => ({}),
    activity: () => '', AREAS: [], PLACE_ICON: {}, interiorType: () => '', starButton: () => '',
    esc: x => x, openBigSheet: (_, paint) => { refresh = paint; paint(); }
  });
  open();
  assert.match(results.innerHTML, /opens 08:00/);
  state.minutes++;
  refresh(true);
  assert.match(results.innerHTML, /You are here/);
  assert.doesNotMatch(results.innerHTML, /Closed now|ICT/);
  assert.equal(search.value, 'Library');
  assert.equal(bigSheet.scrollTop, 82);
});

test('guidance follows bends and trims the line even when the door is close across a wall', () => {
  const src = main.slice(main.indexOf('function updateGuide('), main.indexOf('const NEWS_VERSION'));
  const travelRoute = [{ x: 0, z: 4 }, { x: 2, z: 4 }, { x: 2, z: 0 }];
  const position = { x: 0, z: 0 }, ui = { guide: {}, 'travel-distance': {} };
  let range, vertex;
  const geometry = {
    attributes: { position: { count: 4, setXYZ(...args) { vertex = args; } } },
    setDrawRange(...args) { range = args; }
  };
  const guideArrow = { rotation: {}, position: { set() {} } };
  const routeLine = { geometry, visible: false };
  const tick = runInNewContext(src + '\nupdateGuide', {
    travelRoute, player: { position }, routeLine, guideArrow, guideText: '',
    guide: { name: 'Library', doorPoint: { x: 2, z: 0 } }, $: id => ui[id]
  });
  tick();
  assert.equal(routeLine.visible, true);
  assert.equal(guideArrow.rotation.y, 0);
  assert.equal(ui.guide.textContent, 'To Library · 10 m');
  assert.equal(ui['travel-distance'].textContent, '10 m');
  assert.deepEqual(range, [0, 4]);
  Object.assign(position, travelRoute.shift());
  tick();
  assert.equal(guideArrow.rotation.y, Math.PI / 2);
  assert.deepEqual(range, [1, 3]);
  assert.deepEqual(vertex, [1, 0, .12, 4]);
  assert.equal(ui['travel-distance'].textContent, '6 m');
  Object.assign(position, travelRoute.shift(), { z: .2 });
  tick();
  assert.equal(guideArrow.visible, false);
  assert.equal(ui['travel-distance'].textContent, '<1 m');
  assert.match(css, /#travel-distance \{ display: block; flex: none;/);
});
