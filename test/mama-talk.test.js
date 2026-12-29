import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { mamaActs, mamaDo } from '../src/gate.js';
const make = (o) => Object.assign(newState('Ada'), { day: 4, money: 5000 }, o);
test('each thing you do with Mama Gate counts once a day, and water costs money', () => {
  const s = make({ appearance: { hair: 'fade' } }); assert.equal(mamaActs(s).length, 5); assert.equal(mamaDo(s, 'water').pts, 5); assert.equal(s.money, 4900); assert.equal(mamaDo(s, 'water').pts, undefined); assert.equal(s.money, 4900);
  assert.ok(mamaActs(s).find((a) => a.id === 'water').off); s.day++; assert.ok(!mamaActs(s).find((a) => a.id === 'water').off);
  assert.ok(mamaDo(s, 'yab', () => .9).pts < 0); s.day++; assert.ok(mamaDo(s, 'yab', () => .1).pts > 0); const poor = make({ money: 20 }); mamaDo(poor, 'water'); assert.equal(poor.money, 20);
});
test('nobody in hijab or khimar is offered or told anything about their hair', () => {
  for (const hat of ['hijab', 'khimar']) { const s = make({ gender: 'female', appearance: { hair: 'locs', hat } }); assert.ok(!mamaActs(s).some((a) => a.id === 'hair')); for (const id of ['greet', 'water', 'tale']) assert.doesNotMatch(mamaDo(s, id).say, /hair|salon|dada/i); }
});
