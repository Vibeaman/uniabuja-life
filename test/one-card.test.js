import test from 'node:test';
import assert from 'node:assert/strict';
import { pickCards, rankOf } from '../src/one-card.js';
const c = (...kinds) => kinds.map((kind) => ({ kind }));
const kinds = (r) => r.show.map((x) => x.kind);
test('one card at a time, the most important first', () => {
  const r = pickCards(c('hustles', 'chest', 'season', 'class-10', 'chat')); assert.deepEqual(kinds(r), ['class-10']); assert.equal(r.waiting, 4);
  assert.deepEqual(kinds(pickCards(c('chest', 'sick', 'chat'))), ['sick']); assert.deepEqual(kinds(pickCards(c('toast', 'class-8', 'test'))), ['toast']);
  assert.ok(rankOf('test') < rankOf('test-tomorrow')); assert.ok(rankOf('class-14') < rankOf('chat'));
});
test('events and hustles never fill the screen by themselves, but are counted', () => {
  const r = pickCards(c('season', 'hustles')); assert.deepEqual(r.show, []); assert.equal(r.waiting, 2);
  assert.equal(pickCards(c('season', 'hustles'), { all: true }).show.length, 2); assert.equal(pickCards([]).waiting, 0);
  assert.equal(pickCards(c('toast')).waiting, 0);
});
test('a new student being shown round sees only messages and their class', () => {
  const r = pickCards(c('season', 'hustles', 'chest', 'class-9'), { learning: true }); assert.deepEqual(kinds(r), ['class-9']); assert.equal(r.waiting, 0);
});
