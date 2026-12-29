import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STORY, QUESTIONS, whoAreYou, introduce, dressFor } from '../src/story-quiz.js';
import { TRAITS, DREAMS } from '../src/career.js';
import { CLOTHES } from '../src/wardrobe.js';

const T = TRAITS.map((x) => x.id), D = DREAMS.map((x) => x.id);
test('six questions, each with spare ones, four answers, a picture, and only real traits and dreams', () => {
  assert.equal(QUESTIONS, 6); const seen = new Set();
  for (const place of STORY) { assert.equal(place.length, 3); for (const [pic, q, answers] of place) {
    assert.ok(existsSync(new URL(`../public/icons/${pic}.webp`, import.meta.url)), pic); assert.ok(!seen.has(q) && q.length < 90); seen.add(q); assert.equal(answers.length, 4); assert.equal(new Set(answers.map((a) => a[1])).size, 4, q);
    for (const [text, trait, a, b] of answers) { assert.ok(text.length < 46, text); assert.ok(T.includes(trait) && D.includes(a) && D.includes(b) && a !== b, text); } } }
});
test('every trait and every dream can come out of it, and nobody gets the same trait twice', () => {
  const traits = new Set(), dreams = new Set(); let r = 7; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 40000; i++) { const w = whoAreYou(STORY.map((p) => [Math.floor(rnd() * p.length), Math.floor(rnd() * 4)])); assert.notEqual(w.traits[0], w.traits[1]); w.traits.forEach((x) => traits.add(x)); dreams.add(w.dream); }
  assert.deepEqual([...traits].sort(), [...T].sort()); assert.deepEqual([...dreams].sort(), [...D].sort());
});
test('answering in one direction gives that person', () => {
  const pick = (trait) => STORY.map((p) => { for (let v = 0; v < 3; v++) { const a = p[v][2].findIndex((x) => x[1] === trait); if (a >= 0) return [v, a]; } return [0, 0]; });
  for (const t of T) { const w = whoAreYou(pick(t)); assert.equal(w.traits[0], t); const i = introduce(w); assert.ok(i.title && i.line && i.dream && !/undefined/.test(i.title + i.line + i.dream)); }
});
test('the first look only uses what a new student owns, and modest dress stays modest', () => {
  for (const g of ['male', 'female']) for (const a of T) for (const b of T) for (const modest of [false, true]) { const l = dressFor(g, [a, b], Math.random, modest); assert.equal(l.gender, g);
    for (const k of ['top', 'bottom', 'full', 'shoes', 'bag']) { const it = CLOTHES[k].find((c) => c.id === l[k]); assert.ok(it && (!it.g || it.g === g[0]) && (!it.price || k === 'bag'), `${g} ${k} ${l[k]}`); }
    if (modest && g === 'female') assert.ok(l.hat === 'hijab' && l.top === 'longsleeve' && l.bottom === 'longskirt' && l.earrings === 'none'); if (modest && g === 'male') assert.ok(l.hat === 'kufi' && l.full === 'kaftan'); }
});
