import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeCharacter } from '../src/character.js';
import { placeLines } from '../src/place-lines.js';

const life = readFileSync(new URL('../src/interior-life.js', import.meta.url), 'utf8');

test('every main building has changing lines, with extras by time of day', () => {
  for (const t of ['sports', 'cafeteria', 'library', 'faculty', 'hostel']) assert.ok(placeLines(t, 12).length >= 4, t);
  assert.ok(placeLines('cafeteria', 8)[0].includes('Breakfast'));
  assert.ok(placeLines('sports', 21)[0].includes('Floodlights'));
  assert.deepEqual(placeLines('nowhere'), []);
});

test('people do things: each pose gets an activity, nobody frozen', () => {
  for (const act of ['eat', 'read', 'write', 'phone', 'chat', 'cook', 'cheer', 'coach', 'queue', 'lecture', 'jog']) assert.match(life, new RegExp(`case '${act}'`), act);
  assert.match(life, /type === 'cafeteria'\) return 'eat'/);
  assert.match(life, /type === 'library'\) return 'read'/);
});

test('sports complex runs a live five-a-side with goals, joggers and fans on the stands', () => {
  assert.equal((life.match(/'play', KIT\('red'\)/g) || []).length, 3);
  assert.equal((life.match(/'play', KIT\('white'\)/g) || []).length, 3);
  assert.match(life, /'jog'\]/);
  assert.match(life, /scored = 'white'/); assert.match(life, /scored = 'red'/);
  assert.match(life, /standSeat = \(x\)/);
});

test('the adult figure is between six and seven head lengths tall', () => {
  const { head, headMesh, jaw } = makeCharacter().userData.appearanceParts;
  const crown = headMesh.geometry.parameters.radius * headMesh.scale.y;
  const chin = jaw.geometry.parameters.radius * jaw.scale.y - jaw.position.y;
  const ratio = (head.position.y + crown * head.scale.y) / ((crown + chin) * head.scale.y);
  assert.ok(ratio > 6 && ratio < 7);
});
