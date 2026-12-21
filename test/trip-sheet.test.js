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
