import test from 'node:test';
import assert from 'node:assert/strict';
import { collectGift, giftsFor } from '../src/gifts.js';

// The same rules as supabase/migrations/202612270002_gifts.sql.
const bank = (gifts) => async ({ operation, student_id, gift_id }) => {
  if (operation === 'collect') { const g = gifts.find((x) => x.id === gift_id && !x.student); if (g) g.student = student_id; }
  return gifts.filter((g) => !g.student || g.student === student_id).map((g) => ({ id: g.id, amount: g.amount, note: '', collected: !!g.student }));
};
const pay = (s) => (n) => { s.money += n; };
test('a gift becomes spending cash once', async () => {
  const s = { sid: 'student-1', money: 100 }, call = bank([{ id: 'g', amount: 5e6 }]), [g] = giftsFor(s, await call({ operation: 'list', student_id: s.sid }));
  assert.equal(await collectGift(g, call, () => s, pay(s)), 5e6); assert.equal(await collectGift(g, call, () => s, pay(s)), 0); assert.equal(s.money, 5000100); assert.deepEqual(giftsFor(s, await call({ operation: 'list', student_id: s.sid })), []);
});
test('a reply lost on the way, or an older save, gets the cash next time', async () => {
  const s = { sid: 'student-1', money: 0 }, real = bank([{ id: 'g', amount: 500 }]), g = { id: 'g', amount: 500 };
  await assert.rejects(collectGift(g, async (p) => { await real(p); throw Error('network'); }, () => s, pay(s))); assert.equal(s.money, 0);
  const [again] = giftsFor(s, await real({ operation: 'list', student_id: s.sid })); assert.equal(await collectGift(again, real, () => s, pay(s)), 500); assert.equal(s.money, 500);
});
test('another student on the account, a changed student or bad data gets nothing', async () => {
  const a = { sid: 'student-1', money: 0 }, b = { sid: 'student-2', money: 0 }, call = bank([{ id: 'g', amount: 500 }]), g = { id: 'g', amount: 500 };
  await collectGift(g, call, () => a, pay(a)); assert.equal(await collectGift(g, call, () => b, pay(b)), 0); assert.equal(b.money, 0);
  let now = b; const call2 = bank([{ id: 'h', amount: 9 }]); assert.equal(await collectGift({ id: 'h' }, async (p) => { const r = await call2(p); now = a; return r; }, () => now, pay(b)), 0);
  assert.deepEqual(giftsFor(a, [{ id: 'x', amount: -5 }, { id: 'y', amount: 'lots' }, null]), []); assert.deepEqual(giftsFor(a, null), []);
});
