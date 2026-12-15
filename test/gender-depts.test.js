import test from 'node:test';
import assert from 'node:assert/strict';
import { FACULTIES, timetable } from '../src/campus.js';
import { residenceAllowed, lookFor, HAIRSTYLES } from '../src/wardrobe.js';

test('the Faculty of Science has the new departments, each with a timetable', () => {
  const names = FACULTIES.science.depts.map(([n]) => n);
  for (const n of ['Biochemistry', 'Microbiology', 'Biological Sciences', 'Chemistry', 'Computer Science', 'Geology', 'Mathematics', 'Physics', 'Statistics']) assert.ok(names.includes(n), n);
  const codes = Object.values(FACULTIES).flatMap((f) => f.depts.map(([, c]) => c));
  assert.equal(new Set(codes).size, codes.length, 'department codes are unique');
  for (const [, c] of FACULTIES.science.depts) assert.equal(timetable(c).length, 5);
});

test('hostels follow gender; shared hostels and lodges are open to everyone', () => {
  assert.equal(residenceAllowed('hostel-og', 'male'), false);
  assert.equal(residenceAllowed('hostel-ng', 'female'), true);
  assert.equal(residenceAllowed('hostel-ob', 'female'), false);
  for (const id of ['hostel-int', 'hostel-pg', 'giri', 'iddo', 'gwagwalada']) for (const g of ['male', 'female']) assert.ok(residenceAllowed(id, g));
});

test('starting looks fit the gender and are valid', () => {
  let r = 0; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 40; i++) {
    const f = lookFor('female', rnd), m = lookFor('male', rnd);
    assert.equal(f.beard, 'none');
    assert.ok(HAIRSTYLES.some((h) => h.id === f.hair) && HAIRSTYLES.some((h) => h.id === m.hair));
  }
});
