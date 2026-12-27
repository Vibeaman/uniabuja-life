import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { newState } from '../src/game.js';
import { richApp, shortMoney, worthOf } from '../src/rich-list.js';

const head = (t) => t, esc = (x) => String(x).replace(/</g, '&lt;'), s = newState('Ada'); s.money = 90000; s.savings = 10000;
const at = { made: '2026-12-27T14:00:00Z', next: '2026-12-27T15:00:00Z' }, show = (o) => richApp(s, head, esc, { signedIn: true, ...o, ...(o.board ? { board: { ...at, ...o.board } } : {}) }), who = (n) => Array.from({ length: n }, (_, i) => ({ place: i + 1, username: 'p' + (i + 1), worth: 1e6 - i, gifted: i === 0 }));
test('worth counts savings and never sends a number the database would refuse', () => { assert.equal(worthOf(s), 100000); assert.equal(worthOf({ ...s, money: NaN, savings: 0 }), 0); assert.equal(worthOf({ ...s, money: 1e300 }), Number.MAX_SAFE_INTEGER); });
test('amounts are short enough for a phone', () => assert.deepEqual([950, 999999, 5e6, 40250000, 2.5e9].map(shortMoney), ['₦950', '₦999,999', '₦5M', '₦40.25M', '₦2.5B']));
test('every state of the list says what to do next', () => {
  assert.match(richApp(s, head, esc, { signedIn: false }), /Sign in/); assert.match(show({}), /Counting/); assert.match(show({ failed: true }), /data-rich="again"/);
  assert.match(show({ board: { top: [], me: null, players: 0 } }), /Nobody is here yet[\s\S]*Choose a username/);
  const me = { username: 'p5', place: 5, shown: true, held: false, worth: 1 }, h = show({ board: { top: who(9), me, players: 9 } });
  assert.match(h, /Number 5 of 9/); assert.equal(h.split('<li').length - 1, 9); assert.doesNotMatch(h, /🎁/); assert.match(h, /<li class="me"><strong>5/); assert.equal(h.split('data-player=').length - 1, 8); assert.match(show({ board: { top: who(2), me: { ...me, place: null }, players: 2 } }), /You join the list at/); assert.match(h, /data-rich="hide"/);
  assert.match(show({ board: { top: who(2), me: { ...me, place: null, held: true }, players: 2 } }), /Being checked/); assert.match(show({ board: { top: who(2), me: { ...me, place: null, shown: false }, players: 2 } }), /off the list[\s\S]*data-rich="show"/);
});

test('no database function deletes or updates without a WHERE, which Supabase refuses from the game', () => {
  const dir = new URL('../supabase/migrations/', import.meta.url), live = new Map(); // the newest version of each function
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.sql')).sort()) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/create (?:or replace )?function ([\w.]+)[\s\S]*?\$\$([\s\S]*?)\$\$/gi)) live.set(m[1], m[2].replace(/--.*/g, ''));
  assert.ok(live.has('campus_rich.refresh'));
  for (const [name, body] of live) for (const line of body.split(';')) if (/\b(delete from|update [\w.]+( \w+)? set)\b/i.test(line) && !/do update set/i.test(line)) assert.match(line, /\bwhere\b/i, name + ':' + line);
});
