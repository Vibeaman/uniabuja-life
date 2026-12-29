import test from 'node:test';
import assert from 'node:assert/strict';
import { FACULTIES, enrolIn, facultyOf, timetable } from '../src/campus.js';
import { VENUE_NAMES, weekOf } from '../src/academics.js';
import { residenceAllowed, matchingHostel, HOSTEL_GENDER, lookFor, HAIRSTYLES } from '../src/wardrobe.js';
import { HOSTEL_FEES } from '../src/economy.js';
import { RESIDENCE_IDS } from '../src/rooms.js';

test('the sixteen faculties of the university, each with courses, a real building and its own week', () => {
  assert.equal(Object.keys(FACULTIES).length, 16);
  const all = Object.values(FACULTIES).flatMap((f) => f.depts), codes = all.map(([, c]) => c);
  assert.equal(new Set(codes).size, codes.length, 'codes are unique'); assert.equal(new Set(all.map(([n]) => n)).size, all.length, 'names are unique'); assert.equal(codes.length, 100);
  for (const c of codes) { assert.match(c, /^[A-Z]{3}$/); assert.equal(timetable(c).length, 5); }
  for (const [id, f] of Object.entries(FACULTIES)) { assert.ok(VENUE_NAMES[f.site], id); assert.ok(weekOf({ deptCode: f.depts[0][1], faculty: f.site }).act, id); assert.deepEqual(f.depts.map(([n]) => n), [...f.depts.map(([n]) => n)].sort((a, b) => (['law', 'agric'].includes(id) ? 0 : a.localeCompare(b))), id + ' in order'); }
  const names = [...FACULTIES.life.depts, ...FACULTIES.physical.depts].map(([n]) => n);
  for (const n of ['Biochemistry', 'Microbiology', 'Biology', 'Chemistry', 'Computer Science', 'Mathematics', 'Physics', 'Statistics', 'Cyber Security', 'Information Technology', 'Software Engineering', 'Zoology']) assert.ok(names.includes(n), n);
});
test('students from before keep their course; its name and faculty are brought up to date', () => {
  for (const [code, name, faculty, site] of [['CSC', 'Computer Science', 'Faculty of Physical Sciences', 'science'], ['BIO', 'Biology', 'Faculty of Life Sciences', 'science'], ['NSC', 'Nursing Science', 'Faculty of Nursing & Allied Health Sciences', 'healthsci'], ['REL', 'Religious Studies', 'Faculty of Arts', 'arts'], ['SED', 'Science Education', 'Faculty of Education', 'education'], ['DTS', 'Data Science', 'Faculty of Physical Sciences', 'science'], ['PHS', 'Public Health', 'Faculty of Nursing & Allied Health Sciences', 'healthsci']]) {
    const s = { faculty: site, dept: 'Old name', deptCode: code, classElection: { dept: 'Old name', faculty: site, sem: 1 } }; assert.ok(enrolIn(s, code)); assert.equal(s.dept, name); assert.equal(facultyOf(s).name, faculty); assert.equal(s.faculty, site); assert.equal(s.classElection.dept, name);
  }
  const s = { faculty: 'science', dept: 'Computer Science', deptCode: 'CSC' }; assert.ok(enrolIn(s, 'JMS')); assert.equal(s.faculty, 'arts'); assert.equal(facultyOf(s).id, 'comm'); assert.equal(enrolIn(s, 'XYZ'), false); assert.equal(s.deptCode, 'JMS');
  assert.ok(!Object.values(FACULTIES).some((f) => f.depts.some(([, c]) => ['REL', 'SED', 'DTS', 'GPH', 'ICH', 'PHS'].includes(c)))); assert.ok(facultyOf({ faculty: 'law', deptCode: 'OLD' }).name);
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
