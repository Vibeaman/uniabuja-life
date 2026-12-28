import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIFTS, SPOTS, WHY_LOVE, applyLove, createLove, half, loveApp, payGift, stage, wentOut } from '../src/love.js';
import { newState } from '../src/game.js';
import { canAsk } from '../src/social.js';

const sql = readFileSync(new URL('../supabase/migrations/202612280005_dating.sql', import.meta.url), 'utf8');
const view = (o = {}) => ({ me: 'open', with: null, asks: [], sent: [], notes: [], gifted: false, dated: false, ...o }), esc = (t) => String(t).replace(/</g, '&lt;'), head = (t) => t;
const app = (v, s = { money: 50000 }, o = {}) => loveApp(s, esc, head, { view: v, off: false, canUse: true, ...o });
test('news is told once, and each person pays their own half of a date', () => {
  const s = { ...newState('Ada'), money: 10000, fun: 50 }, v = view({ with: { name: 'tunde', points: 7 }, notes: [{ id: 4, who: 'tunde', kind: 'yes' }, { id: 5, who: 'tunde', kind: 'gift', item: 'flowers' }, { id: 6, who: 'tunde', kind: 'went', item: 'movie' }] });
  const news = applyLove(s, v); assert.equal(news.length, 3); assert.equal(s.money, 10000 - half('movie')); assert.equal(news[2].pay.cost, 750); assert.equal(s.fun, 50 + 8 + 14); assert.equal(s.loveSeen, 6); assert.equal(s.realLove, 'tunde');
  assert.deepEqual(applyLove(s, v), []); assert.equal(s.money, 9250);
  payGift(s, 'chocolate'); assert.equal(s.money, 7750); s.money = 100; assert.equal(wentOut(s, 'view', 'tunde').cost, 100); assert.equal(s.money, 0);
  applyLove(s, view({ notes: [{ id: 9, who: 'tunde', kind: 'gift', item: 'made-up' }] })); assert.equal(s.realLove, undefined);
});
test('nobody dates a student and a real player at once', () => { const s = newState('Ada'); s.rel = { Ngozi: { pts: 90, title: 'Student' } }; assert.ok(canAsk(s, 'Ngozi')); s.realLove = 'tunde'; assert.ok(!canAsk(s, 'Ngozi')); });
test('under 18 and unanswered players are offered nothing', () => {
  const kid = app(view({ me: 'under' })); assert.doesNotMatch(kid, /data-love|ask/i); const fresh = app(view({ me: 'new' })); assert.match(fresh, /18 or older/); assert.doesNotMatch(fresh, /data-love-form|ag-main/, 'neither answer is pushed');
  assert.match(app(view({ me: 'closed' })), /open:yes/); assert.doesNotMatch(app(view({ me: 'closed' })), /data-love-form/);
});
test('the app escapes names and shows the right choices', () => {
  assert.match(app(view({ asks: ['bola'] })), /accept:bola/); assert.doesNotMatch(app(view({ asks: ['<b>'] })), /<b><|:<b>/);
  const w = { name: 'bola', points: 41, days: 1, date: { spot: 'cafe', mine: false } }; assert.match(app(view({ with: w })), /data-love="go"/); assert.match(app(view({ with: w }), { money: 10 }), /data-love="go" disabled/); assert.match(app(view({ with: { ...w, date: { spot: 'cafe', mine: true } } })), /Cancel the date/);
  assert.equal(stage(0), 'New couple'); assert.equal(stage(100), 'Power couple');
});
test('the game and the database agree on gifts, places and answers', () => {
  assert.ok(sql.includes(`item not in (${GIFTS.map((g) => `'${g[0]}'`).join(',')})`)); assert.ok(sql.includes(`item not in (${SPOTS.map((g) => `'${g[0]}'`).join(',')})`));
  for (const [, why] of sql.matchAll(/'why','(\w+)'/g)) assert.ok(WHY_LOVE[why], why);
});
test('a missing script switches dating off quietly', async () => { let n = 0; const l = createLove({ call: async () => { n++; throw Object.assign(Error(), { missing: true }); }, self: () => ({ id: 'a', seen: null }) }); await l.sync(true); await l.sync(true); assert.ok(l.off); assert.equal(n, 1); });
