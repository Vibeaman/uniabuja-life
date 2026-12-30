import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TABS, payments, adminView, ago, doorView, mostOnline, playerView, played, readAmount, refusal, shortCash } from '../src/admin.js';
import { aboutStudent } from '../src/ping.js';
import { newState } from '../src/game.js';

const bad = '"><img src=x onerror=alert(1)>', now = Date.parse('2026-12-28T12:00:00Z');
const p = (username, o = {}) => ({ username, joined: '2026-12-27T10:00:00Z', seen: null, online: false, about: {}, label: null, saved: null, worth: null, shown: null, allowed: null, today: 0, week: 0, total: 0, gifted: 0, reports: 0, ...o });
const data = { at: '2026-12-28T12:00:00Z', counts: { players: 2, online: 1, saved: 1, new_today: 0, new_week: 2, played_today: 1, worth: 5e9 }, days: [{ day: '2026-12-28', players: 1, seconds: 3700 }],
  players: [p('ada', { online: true, seen: '2026-12-28T11:59:30Z', about: { n: bad, d: bad, f: bad, p: bad, l: bad, y: bad, m: bad, s: 5 }, today: 60, week: 7200, total: 7200, worth: 4e7 }), p('bola', { label: bad + ' · Day 3', saved: '2026-12-27T12:00:00Z', today: 300, week: 300, total: 300 })],
  gifts: [{ id: bad, to: 'ada', from: null, player: false, amount: 5e6, note: bad, given: '2026-12-28T09:00:00Z', collected: null }], reports: [{ at: '2026-12-28T09:00:00Z', about: 'ada', by: null, reason: bad, messages: bad }] };
test('nothing a player typed can become part of the admin page', () => {
  for (const tab of Object.keys(TABS)) for (const find of ['', bad]) assert.doesNotMatch(adminView(data, { tab, span: 'today', sort: 'seen', find }, now), /<img/);
  for (const x of data.players) assert.doesNotMatch(playerView(x, now), /<img/);
});
test('amounts can be typed the way people say them', () => {
  for (const [t, n] of [['5m', 5e6], ['₦40,000', 40000], ['2.5 billion', 2.5e9], ['500k', 5e5], ['1t', 1e12], ['3 thousand', 3000], ['1.1m', 1100000], ['750000', 750000]]) assert.equal(readAmount(t), n, t);
  for (const t of ['', '0', '-5', 'abc', '1.5', '2t', '5mm', '1e9', '٣']) assert.equal(readAmount(t), 0, t);
});
test('the most online player depends on the time you pick', () => {
  assert.equal(mostOnline(data.players, 'today')[0].username, 'bola'); assert.equal(mostOnline(data.players, 'total')[0].username, 'ada');
  assert.equal(played(3700), '1h 2m'); assert.equal(played(0), '0m'); assert.equal(ago('2026-12-28T11:10:00Z', now), '50 min ago'); assert.equal(shortCash(2.5e9), '₦2.5B');
});
test('the check-in carries a short summary and nothing private', () => {
  const s = newState('Ada'.repeat(40)); s.money = 7200.4; s.inbox = ['secret']; const a = aboutStudent(s, { faculty: 'Faculty of Science', level: 100, place: 'Library' });
  assert.deepEqual(Object.keys(a), ['n', 'f', 'd', 'l', 'y', 'm', 's', 'p']); assert.equal(a.m, 7200); assert.equal(a.n.length, 40); assert.ok(JSON.stringify(a).length < 600);
});
test('the admin page stays out of search and is checked by the database', () => {
  assert.match(readFileSync(new URL('../admin.html', import.meta.url), 'utf8'), /noindex/); assert.doesNotMatch(readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8') + readFileSync(new URL('../public/sitemap.txt', import.meta.url), 'utf8'), /admin/);
  const sql = readFileSync(new URL('../supabase/migrations/202612280001_admin.sql', import.meta.url), 'utf8'), body = sql.slice(sql.indexOf('function public.campus_admin_v1')); assert.ok(body.indexOf("'not_admin'") < body.indexOf("operation='stats'")); assert.doesNotMatch(sql, /set_code\('\d/);
  assert.match(refusal({ why: 'shut', wait: 5400 }), /2 hours/); assert.match(refusal({ why: 'wrong', left: 1 }), /1 try left/); assert.doesNotMatch(doorView('<img>'), /<img/);
});
test('the payments page counts real money and says what happened to each payment', () => {
  const o = (status, more = {}) => ({ ref: 'r', who: 'ada', naira: 500, cash: 50000, status, at: '2026-12-28T09:00:00Z', gift: bad, collected: false, gone: false, ...more });
  const d = { ...data, payments: { open: true, today: 500, week: 1500, total: 11500, paid: 3, buyers: 2, list: [o('paid'), o('paid', { collected: true, who: null }), o('paid', { gone: true }), o('wrong', { who: bad }), o('waiting')] } }, html = payments(d);
  for (const w of ['₦11,500', 'Not collected yet', 'Collected in the game', 'a deleted player', 'taken back', 'wrong amount', 'Started but not paid', 'The shop is open']) assert.ok(html.includes(w), w);
  assert.match(adminView(d, { tab: 'gifts', span: 'today', sort: 'seen', find: '' }, now), /Bought with ₦500 real money/);
  assert.doesNotMatch(html, /<img/); assert.match(payments(data), /not been added/); assert.match(payments({ payments: { list: [] } }), /Nobody has paid yet/);
  const sql = readFileSync(new URL('../supabase/migrations/202612300002_payments.sql', import.meta.url), 'utf8'); assert.match(sql, /where x\.live/); assert.match(sql, /revoke all on all functions in schema campus_admin from public, anon, authenticated/);
});
