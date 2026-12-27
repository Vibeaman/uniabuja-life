import test from 'node:test';
import assert from 'node:assert/strict';
import { FACULTIES, timetable } from '../src/campus.js';
import { residenceAllowed, matchingHostel, HOSTEL_GENDER, lookFor, HAIRSTYLES } from '../src/wardrobe.js';
import { HOSTEL_FEES } from '../src/economy.js';
import { RESIDENCE_IDS } from '../src/rooms.js';

test('the Faculty of Science has the new departments, each with a timetable', () => {
  const names = FACULTIES.science.depts.map(([n]) => n);
  for (const n of ['Biochemistry', 'Microbiology', 'Biological Sciences', 'Chemistry', 'Computer Science', 'Geology', 'Mathematics', 'Physics', 'Statistics', 'Biotechnology', 'Botany', 'Cyber Security', 'Data Science', 'Geophysics', 'Industrial Chemistry', 'Information Technology', 'Software Engineering', 'Zoology']) assert.ok(names.includes(n), n);
  const codes = Object.values(FACULTIES).flatMap((f) => f.depts.map(([, c]) => c));
  assert.equal(new Set(codes).size, codes.length, 'department codes are unique');
  for (const [, c] of FACULTIES.science.depts) assert.equal(timetable(c).length, 5);
});

test('every hostel has a matching one for the other gender; lodges are open to everyone', () => {
  assert.equal(residenceAllowed('hostel-og', 'male'), false);
  assert.equal(residenceAllowed('hostel-ng', 'female'), true);
  assert.equal(residenceAllowed('hostel-ob', 'female'), false);
  for (const [id, gender] of Object.entries(HOSTEL_GENDER)) {
    const other = matchingHostel(id);
    assert.notEqual(HOSTEL_GENDER[other], gender, id);
    assert.equal(matchingHostel(other), id);
    assert.ok(HOSTEL_FEES[id] && RESIDENCE_IDS.includes(id), id);
  }
  assert.equal(Object.keys(HOSTEL_GENDER).length, 8);
  for (const id of ['giri', 'iddo', 'gwagwalada']) for (const g of ['male', 'female']) assert.ok(residenceAllowed(id, g));
});

test('starting looks fit the gender and are valid', () => {
  let r = 0; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 40; i++) {
    const f = lookFor('female', rnd), m = lookFor('male', rnd);
    assert.equal(f.beard, 'none');
    assert.ok(HAIRSTYLES.some((h) => h.id === f.hair) && HAIRSTYLES.some((h) => h.id === m.hair));
  }
});

import { MALE_NAMES, FEMALE_NAMES, seededName, genderOf, nameGender } from '../src/talk.js';
import { npcLook } from '../src/campus-npcs.js';

test('NPC names follow gender and never overlap', () => {
  assert.equal(MALE_NAMES.filter((n) => FEMALE_NAMES.includes(n)).length, 0);
  for (const n of ['Bola', 'Tobi', 'Seun', 'Uche', 'Kelechi']) assert.equal(nameGender(n), null, `${n} is unisex and left out`);
  for (let i = 0; i < 300; i++) {
    const id = `hostel::${i % 3}:${i}`, g = genderOf(id), name = seededName(id, g);
    assert.equal(nameGender(name), g, `${id} → ${name}`);
    assert.equal(seededName(id), name, 'the same person always has the same name');
  }
  assert.ok(new Set(Array.from({ length: 60 }, (_, i) => genderOf(`x${i}`))).size === 2, 'both genders appear');
});

test('NPC looks match their gender', () => {
  for (let i = 0; i < 80; i++) {
    const m = npcLook('male', i), f = npcLook('female', i);
    assert.ok(!['skirt', 'longskirt'].includes(m.bottom) && !['gown', 'iro'].includes(m.full) && m.shoes !== 'heels' && m.bag !== 'handbag' && m.top !== 'blouse', `male look ${i}`);
    assert.equal(f.beard, 'none');
    assert.ok(!['agbada', 'senator'].includes(f.full), `female look ${i}`);
  }
});
