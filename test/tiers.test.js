import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIERS, leftToSend, nextTier, readTier, tierCard } from '../src/tiers.js';
import { quickAmounts, startSend, threadView } from '../src/players.js';
const at = (o) => readTier({ tier: 2, send: 100000, receive: 500000, sent: 0, received: 0, days: 4, hours: 3.5, ...o });

test('the game shows the same Tiers the database enforces', () => {
  const sql = readFileSync(new URL('../supabase/migrations/202612290002_tiers.sql', import.meta.url), 'utf8');
  const rows = [...sql.matchAll(/\((\d),(\d+),(\d+),(\d+)(?:::bigint)?,(\d+)(?:::bigint)?\)/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(rows, TIERS.map((t) => [t.tier, t.days, t.hours, t.send, t.receive]));
});
test('what is left and what the next Tier needs', () => {
  assert.equal(leftToSend(at({ sent: 30000 })), 70000); assert.equal(leftToSend(at({ sent: 999999 })), 0);
  assert.equal(nextTier(at()).need, '3 more days and 7 more hours of play'); assert.equal(nextTier(at({ days: 9, hours: 9.2 })).need, '1 more hour of play');
  assert.equal(nextTier(at({ tier: 4, send: 2000000 })), null); assert.match(tierCard(at({ tier: 4, send: 2000000 })), /top Tier/); assert.match(tierCard(at()), /₦100,000/);
  for (const bad of [null, {}, { tier: 9, send: 5 }, { tier: 1 }]) assert.equal(readTier(bad), null);
});
test('a payment may be as big as what is left today, and the old limit holds until the Tier is known', () => {
  const s = { money: 5e6 }; assert.match(startSend(s, 'bola', 60000, 't'), /₦50,000/);
  assert.match(startSend(s, 'bola', 80000, 't', at({ sent: 30000 })), /₦70,000/); assert.match(startSend(s, 'bola', 500, 't', at({ sent: 100000 })), /tomorrow/); assert.equal(s.money, 5e6);
  assert.equal(startSend(s, 'bola', 2000000, 't', at({ tier: 4, send: 2000000 })), ''); assert.equal(s.money, 3e6);
  assert.deepEqual(quickAmounts(null), [500, 1000, 5000, 10000]); assert.deepEqual(quickAmounts(at({ tier: 4, send: 2000000 })), [100000, 500000, 1000000, 2000000]); assert.deepEqual(quickAmounts(at({ sent: 100000 })), []);
  assert.match(threadView({ esc: String, name: 'bola', paying: true, tier: at() }), /maxlength="7"[^>]*100 to 100,000[\s\S]*Tier 2 · ₦100,000 left/);
});
