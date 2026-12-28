import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX, REASONS, WHY_TALK, createTalk, groupView, linesView, postCard, roomOf, tools, trending, whyText } from '../src/campus-chat.js';
import { gistApp, gistClick, gistPosted } from '../src/phone-social.js';
import { gistFeed } from '../src/apps.js';
import { esc, here, playerView, posts } from '../src/admin.js';
import { newState } from '../src/game.js';

const sql = readFileSync(new URL('../supabase/migrations/202612280008_talk.sql', import.meta.url), 'utf8'), bad = '"><img src=x onerror=alert(1)>', now = Date.parse('2026-12-28T12:00:00Z');
const line = (id, o = {}) => ({ id, who: 'bola', text: 'hi', at: now + id, mine: false, ...o }), post = (id, o = {}) => ({ ...line(id), likes: 0, liked: false, comments: 0, ...o });
const rig = (answers) => { const state = { ...newState('Ada'), deptCode: 'CSC' }, asked = [], heard = []; let me = { id: 'u1', dept: 'CSC', state }; const t = createTalk({ call: async (p) => { asked.push(p); const a = answers.shift(); if (a instanceof Error) throw a; return a; }, self: () => me, changed: (w) => heard.push(w) }); return { t, state, asked, heard, become: (x) => { me = x; } }; };

test('a room asks only for what is new, and a deleted line goes away', async () => {
  const { t, asked, state } = rig([{ ids: [1, 2], lines: [line(1), line(2)] }, { ids: [2, 3], lines: [line(3)] }]);
  await t.room('all'); await t.room('all'); assert.equal(asked[1].params.after, 2); assert.deepEqual(t.lines('all').map((l) => l.id), [2, 3]); assert.equal(state.talkSeen.all, 3); assert.equal(roomOf('dept', 'CSC'), 'd:CSC');
});
test('another account on the same phone never sees the last one’s copy', async () => {
  const { t, become } = rig([{ ids: [1], lines: [line(1)] }, { ids: [], lines: [] }]); await t.room('all'); become({ id: 'u2', dept: 'LAW', state: {} }); await t.room('all'); assert.deepEqual(t.lines('all'), []);
});
test('the first look is quiet, and later ones count', async () => {
  const { t, state, asked } = rig([{ top: 9, all: 0, dept: 0, gist: { n: 0 } }, { top: 12, all: 2, dept: 1, gist: { n: 1, who: 'bola' } }]);
  await t.sync(true); assert.deepEqual(state.talkSeen, { all: 9, dept: 9, gist: 9 }); await t.sync(true); assert.equal(asked[1].params.seen.all, 9); assert.deepEqual(t.unread(), { all: 2, dept: 1, gist: 1 });
});
test('a missing server switches real chat off instead of breaking', async () => { const { t, heard } = rig([Object.assign(new Error(), { missing: true })]); await t.room('all'); assert.ok(t.off); assert.ok(heard.includes('off')); assert.equal((await t.post('all', 'x', 't')).why, 'lost'); });
test('likes show at once, once each', async () => { const { t } = rig([{ posts: [post(4)] }, { done: true }, { done: true }]); await t.loadFeed(); t.like(4, true); t.like(4, true); assert.equal(t.feed[0].likes, 1); });
test('nothing a player writes becomes part of the page', () => {
  const m = line(1, { who: bad, text: bad }), p = post(1, { who: bad, text: bad }), face = () => '';
  for (const h of [linesView(esc, [m], { id: 1 }, ''), linesView(esc, [m], { id: 1, report: true }, ''), postCard(esc, face, p, { menu: { id: 1 } }), groupView({ esc, tab: 'dept', deptName: bad, lines: [m], canUse: true, draft: bad }), posts({ talk: { posts: [{ id: 1, who: bad, room: 'd:' + bad, text: bad, at: now, flags: 2, hidden: 'reports' }], muted: {} } }), playerView({ username: 'ada', seen: null, joined: now }, now, { muted: { ada: bad } })]) assert.doesNotMatch(h, /<img/);
  assert.match(tools(esc, line(1), { id: 1 }), /Block/); assert.doesNotMatch(tools(esc, line(1, { mine: true }), { id: 1 }), /Block|Report/);
});
test('the gist screen keeps real posts and made-up ones apart', () => {
  const s = newState('Ada'), head = (t) => t, real = { posts: [post(5, { text: 'Real one' })], menu: null, card: '' }, h = gistApp(s, head, gistFeed(s), '', 'Ada', true, real);
  assert.ok(h.indexOf('Real one') < h.indexOf('Made-up posts')); assert.match(h, /data-gist-compose="1"/); assert.doesNotMatch(gistApp(s, head, gistFeed(s), '', 'Ada', true, { posts: null, card: 'SIGN IN' }), /data-gist-compose="1"/);
  gistClick({ dataset: { gistCompose: '1' } }, s); assert.match(gistApp(s, head, [], '', 'Ada', true, real), /textarea/); s.clout = 5; assert.ok(gistPosted(s)); assert.ok(!gistPosted(s)); assert.equal(s.clout, 6);
  assert.deepEqual(trending([post(1, { at: now, likes: 1 }), post(2, { at: now, comments: 3 }), post(3, { at: now })], now).map((p) => p.id), [2, 1]);
});
test('the game and the database agree on limits, reasons and answers', () => {
  assert.ok(sql.includes(`then ${MAX.gist} else ${MAX.line} end`)); assert.ok(sql.includes(REASONS.map(([k]) => `'${k}'`).join(',')));
  for (const [, why] of sql.matchAll(/'why','(\w+)'/g)) assert.ok(why === 'muted' || WHY_TALK[why], why); for (const [, why] of sql.matchAll(/then '(number|link)'/g)) assert.ok(WHY_TALK[why]); assert.match(whyText({ why: 'muted', until: now }), /28 Dec/);
});
test('active now means the last minute', () => { const p = { online: true, seen: new Date(now - 30000).toISOString() }; assert.ok(here(p, now)); assert.ok(!here({ ...p, seen: new Date(now - 100000).toISOString() }, now)); assert.ok(!here({ ...p, online: false }, now)); });
