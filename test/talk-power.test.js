import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, powerOn, perform } from '../src/game.js';
import { talkActions, lineFor, ROLES, seededName, doneToday, markDone } from '../src/talk.js';

test('power cuts follow a fixed daily schedule and most days have some outage hours', () => {
  const s = newState('Ada'); let daysWithCut = 0;
  for (let day = 1; day <= 60; day++) {
    s.day = day; let off = 0;
    for (let m = 0; m < 1440; m += 30) { s.minutes = m; const a = powerOn(s); s.minutes = m; assert.equal(powerOn(s), a); if (!a) off++; }
    assert.ok(off <= 10, `day ${day} has ${off / 2}h without light`);
    if (off) daysWithCut++;
  }
  assert.ok(daysWithCut > 25 && daysWithCut < 60, `${daysWithCut} days with cuts`);
});
test('everyone has lines and a daily job; each can be done once a day', () => {
  for (const role of Object.keys(ROLES)) {
    assert.ok(lineFor(role, 0.5));
    const [gist, help] = talkActions({ id: `x:${role}`, name: 'Ada', role }, 'hi');
    assert.ok(gist.chat && help.label && help.mins > 0);
  }
  const s = newState('Ada'); s.minutes = 600; const [gist] = talkActions({ id: 'n1', name: 'Tunde', role: 'porter' }, 'hello');
  assert.equal(perform(s, gist).kind, 'good');
  markDone(s, gist.onceId); assert.ok(doneToday(s, gist.onceId));
  assert.equal(perform(s, gist).kind, 'bad');
  s.day += 1; assert.ok(!doneToday(s, gist.onceId));
  assert.equal(seededName('a:b:0'), seededName('a:b:0'));
});
