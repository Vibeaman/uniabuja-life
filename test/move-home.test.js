import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newState } from '../src/game.js';
import { ensureWardrobe } from '../src/wardrobe.js';
import { pack, unpack, unload, readSave, fromOldHome, LIVE, OLD_HOME, NEW_HOME } from '../src/move-home.js';

const box = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
const save = (name = 'Benson 😎', money = 16500) => { const s = newState(name); s.money = money; s.day = 7; ensureWardrobe(s); return JSON.stringify({ state: s, pos: [1, 2], rot: 0 }); };
const photo = (n) => 'data:image/jpeg;base64,' + Array.from({ length: n }, (_, i) => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdef0123456789'[(i * 7919 + (i >> 3) * 31) % 38]).join('');

test('a student moves whole: save, sound and photos arrive exactly, and the old copy stays', () => {
  const raw = save(), old = box({ 'uniabuja-life-v1': raw, 'uniabuja-sound': 'off', 'uniabuja-life-gram': JSON.stringify({ a: photo(400) }) }), fresh = box();
  const { packed, left } = pack(old); assert.equal(left, 0); assert.match(packed, /^[\w-]+$/); assert.ok(packed.length < 20000);
  unload(unpack(packed), fresh);
  assert.equal(fresh.getItem('uniabuja-life-v1'), raw); assert.equal(fresh.getItem('uniabuja-sound'), 'off'); assert.deepEqual(JSON.parse(fresh.getItem('uniabuja-life-gram')), { a: photo(400) });
  assert.equal(old.getItem('uniabuja-life-v1'), raw);
});
test('sign-in details never go into the link', () => {
  const old = box({ 'uniabuja-life-v1': save(), 'uniabuja:session': '{"id":"x","refresh":"SECRET-TOKEN"}', 'uniabuja:link-proof': 'SECRET-PROOF' });
  assert.ok(!JSON.stringify(unpack(pack(old).packed)).includes('SECRET')); assert.deepEqual(Object.keys(unpack(pack(old).packed)).sort(), ['cloud', 'photos', 'save', 'sound']);
});
test('photos that do not fit are counted, and the student still moves', () => {
  let seed = 1; const noise = () => 'data:image/jpeg;base64,' + Array.from({ length: 50000 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'[(seed = (seed * 48271) % 2147483647) % 64]).join('');
  const r = pack(box({ 'uniabuja-life-v1': save(), 'uniabuja-life-gram': JSON.stringify({ a: noise(), b: noise(), c: noise() }) }));
  assert.ok(r.left >= 1 && r.left < 3); assert.ok(r.packed.length <= 60000); assert.ok(readSave(unpack(r.packed).save));
});
test('damaged, foreign or dangerous boxes are refused', () => {
  const { packed } = pack(box({ 'uniabuja-life-v1': save() }));
  for (const bad of ['', 'abc', packed.slice(0, -40), packed.slice(20), 'A'.repeat(500)]) assert.equal(unpack(bad), null);
  assert.equal(pack(box()), null); assert.equal(pack(box({ 'uniabuja-life-v1': '{"state":{"name":5}}' })), null);
  const evil = pack(box({ 'uniabuja-life-v1': save(), 'uniabuja-life-gram': JSON.stringify({ a: '"><img src=x onerror=alert(1)>' }) }));
  assert.deepEqual(unpack(evil.packed).photos, {});
  assert.ok(fromOldHome(OLD_HOME + '/')); for (const r of ['', 'https://evil.example/', 'https://uniabuja-life.vercel.app.evil.com/', NEW_HOME + '/']) assert.equal(fromOldHome(r), false);
});
test('a student already on the new address is kept as a spare when replaced', () => {
  const there = box({ 'uniabuja-life-v1': save('Ada', 1) }), before = there.getItem('uniabuja-life-v1');
  unload(unpack(pack(box({ 'uniabuja-life-v1': save() })).packed), there); assert.equal(there.getItem('uniabuja-life-v1:before-move'), before); assert.match(there.getItem('uniabuja-life-v1'), /Benson/);
});
test('both addresses can sign in, and the old one may read the new one’s switch', () => {
  assert.deepEqual(LIVE, ['https://uniabuja-life.vercel.app', 'https://uniabujalife.xyz']);
  const v = JSON.parse(readFileSync('vercel.json', 'utf8')), h = v.headers.find((x) => x.source === '/home.json').headers;
  assert.equal(h.find((x) => /Allow-Origin/.test(x.key)).value, OLD_HOME); assert.equal(JSON.parse(readFileSync('public/home.json', 'utf8')).game, 'uniabuja-life');
});
