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
  assert.match(trip, /Okada', mins: 0, price: '—', ok: false/);
});

test('the old minimap is gone and the needs hide behind the slim bar', () => {
  assert.match(css, /#minimap \{ display: none !important; \}/);
  assert.match(css, /#hud #needs \{ display: none !important; \}/);
});
