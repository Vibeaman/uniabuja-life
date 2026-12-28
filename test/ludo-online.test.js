import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket from 'ws';
import { createCampus } from '../server/campus/server.mjs';
import { bestMove, canMove, dropSeat, HOME, moveToken, newGame, onTrack, rollDie, SAFE, skipTurn } from '../server/campus/ludo-rules.mjs';
import { createLive } from '../src/campus-live.js';
import { LUDO_PATH } from '../src/hostel-games.js';
import { spotOf, steps, turned } from '../src/ludo-online.js';

const O = 'https://uniabujalife.xyz', nap = (ms) => new Promise((r) => setTimeout(r, ms));
async function room(t, dice, times = {}) {
  const c = createCampus({ origins: [O], tick: 20, verify: async (k) => k, ludo: { roll: () => dice.shift() ?? 1, times: { turn: 5000, away: 5000, show: 30, auto: 30, first: 0, ...times } } });
  c.server.listen(0, '127.0.0.1'); await once(c.server, 'listening'); t.after(() => c.close());
  const url = 'ws://127.0.0.1:' + c.server.address().port; class Socket extends WebSocket { constructor(u) { super(u, { origin: O }); } }
  const player = async (name, more = {}) => { const me = { x: 0, z: 0, r: 0, place: 'campus', look: {}, ...more }, got = [], no = []; const l = createLive({ url, token: async () => name, self: () => me, Socket, heard: (m) => got.push(m), blocked: () => no }); Object.assign(l, { got, no, me }); l.table = () => got.filter((m) => m.t === 'ludo').at(-1)?.table; l.why2 = (d) => got.filter((m) => m.t === 'ludo-back' && m.do === d).at(-1)?.why; l.open(); for (let i = 0; i < 100 && !l.joined; i++) await nap(10); l.tell(); t.after(() => l.close()); return l; };
  return { c, player };
}
test('rules: a six brings a token out, landing on someone sends them home, stars are safe, home needs the exact number', () => {
  const g = newGame([0, 2], 2); assert.deepEqual(rollDie(g, 5), []); skipTurn(g); assert.equal(g.turn, 2);
  assert.deepEqual(rollDie(g, 6), [0, 1]); assert.equal(moveToken(g, 0).to, 0); assert.equal(g.turn, 2, 'a six plays again');
  g.tok[2][0] = 5; g.turn = 0; g.tok[0][0] = 29; assert.equal(onTrack(2, 5), 31); rollDie(g, 2); const hit = moveToken(g, 0); assert.deepEqual(hit.hit, [[2, 0]]); assert.equal(g.tok[2][0], -1); assert.equal(g.turn, 0, 'a hit plays again');
  g.tok[2][0] = 8; g.tok[0][0] = 33; assert.ok(SAFE.includes(34)); rollDie(g, 1); assert.deepEqual(moveToken(g, 0).hit, []);
  g.turn = 0; g.tok[0] = [54, 56]; g.sixes = 0; assert.deepEqual(rollDie(g, 3), []); assert.deepEqual(rollDie(g, 2), [0]); moveToken(g, 0); assert.equal(g.winner, 0);
  const h = newGame([0, 1, 2], 2); h.sixes = 2; rollDie(h, 6); assert.equal(h.sixes, 3); skipTurn(h); assert.equal(h.turn, 1, 'three sixes pass the turn'); dropSeat(h, 1); assert.equal(h.turn, 2); dropSeat(h, 0); assert.equal(h.winner, 2);
});
test('a thousand games played by the rules always end, with nobody off the board', () => {
  for (let n = 0; n < 1000; n++) { const g = newGame([[0, 2], [0, 1, 2], [0, 1, 2, 3]][n % 3], n % 2 ? 2 : 4); let turns = 0; while (g.winner === null) { assert.ok(turns++ < 20000); const can = rollDie(g, 1 + Math.floor(Math.random() * 6)); if (!can.length || g.sixes >= 3) skipTurn(g); else assert.ok(moveToken(g, bestMove(g))); for (const s of g.order) for (const p of g.tok[s]) assert.ok(p >= -1 && p <= HOME); } assert.ok(g.tok[g.winner].every((p) => p === HOME)); assert.deepEqual(canMove(g), []); }
});
test('the board drawn on the phone keeps every token on it, with your corner at the bottom left', () => {
  for (let me = 0; me < 4; me++) { const [x, y] = turned(spotOf(me, -1, 0, 2), me); assert.ok(x < 6 && y > 9, me + ' ' + [x, y]);
    for (let s = 0; s < 4; s++) { let last = null; for (let p = 0; p <= 55; p++) { const at = turned(spotOf(s, p, 0), me); assert.ok(at[0] > 0 && at[0] < 15 && at[1] > 0 && at[1] < 15); if (last) assert.ok(Math.hypot(at[0] - last[0], at[1] - last[1]) < 1.5, `${s} ${p}`); last = at; } } }
  assert.deepEqual(steps(-1, 0), [0]); assert.deepEqual(steps(3, 6), [4, 5, 6]); assert.equal(LUDO_PATH.length, 52);
});
test('two players: invite, start, only your own turn counts, and both see the same dice', async (t) => {
  const { player } = await room(t, [6, 3, 2, 6, 4]); const ada = await player('ada'), bola = await player('bola'), musa = await player('musa');
  ada.ludo('new', { open: false }); await nap(60); assert.equal(ada.table().host, 'ada'); ada.ludo('start'); await nap(40); assert.equal(ada.why2('start'), 'few');
  musa.ludo('join', { id: ada.table().id }); await nap(40); assert.equal(musa.why2('join'), 'gone', 'a private table needs an invitation');
  ada.ludo('ask', { to: 'bola' }); await nap(40); const ask = bola.got.find((m) => m.t === 'ludo-ask'); assert.equal(ask.from, 'ada'); ada.ludo('ask', { to: 'nobody' }); await nap(40); assert.equal(ada.why2('ask'), 'away');
  bola.ludo('join', { id: ask.id }); await nap(40); bola.ludo('start'); await nap(40); assert.equal(bola.why2('start'), 'no', 'the host starts'); ada.ludo('start'); await nap(60);
  assert.deepEqual(ada.table().game.order, [0, 2]); bola.ludo('roll'); await nap(40); assert.equal(bola.why2('roll'), 'no');
  ada.ludo('roll'); await nap(20); assert.equal(bola.table().last.die, 6); await nap(80); assert.deepEqual(bola.table().game.tok[0], [0, -1], 'only one thing to do, so it is done'); assert.equal(bola.table().game.turn, 0);
  ada.ludo('move', { i: 1 }); await nap(30); assert.equal(ada.why2('move'), 'no'); ada.ludo('roll'); await nap(120); assert.deepEqual(ada.table().game.tok[0], [3, -1]); assert.equal(ada.table().game.turn, 2);
  bola.ludo('roll'); await nap(90); assert.equal(ada.table().game.turn, 0, 'no move: the turn passes'); ada.ludo('roll'); await nap(60); assert.equal(ada.table().game.die, 6); ada.ludo('move', { i: 5 }); await nap(30); assert.equal(ada.why2('move'), 'no'); ada.ludo('move', { i: 1 }); await nap(40); assert.deepEqual(bola.table().game.tok[0], [3, 0]);
  assert.deepEqual(ada.table().game.tok, bola.table().game.tok); bola.ludo('face', { face: '😂' }); bola.ludo('face', { face: '<b>' }); await nap(40); assert.deepEqual(ada.got.filter((m) => m.t === 'ludo-face').map((m) => m.face), ['😂']);
  bola.ludo('leave'); await nap(40); assert.equal(ada.table().game.winner, 0); assert.equal(bola.table(), null);
});
test('open tables are listed for others, never for someone who is blocked, and a full one says so', async (t) => {
  const { player } = await room(t, []); const ada = await player('ada'), bola = await player('bola'), musa = await player('musa'), efe = await player('efe'), uju = await player('uju'); bola.no.push('ada'); bola.reblock(); await nap(30);
  for (const p of [bola, musa]) p.ludo('open'); ada.ludo('new', { tokens: 4 }); await nap(350); const list = (p) => p.got.filter((m) => m.t === 'ludo-open').at(-1).tables; assert.deepEqual(list(musa).map((x) => [x.host, x.n, x.tokens]), [['ada', 1, 4]]); assert.deepEqual(list(bola), []);
  const id = list(musa)[0].id; bola.ludo('join', { id }); await nap(30); assert.equal(bola.why2('join'), 'gone'); ada.ludo('ask', { to: 'bola' }); await nap(30); assert.equal(ada.why2('ask'), 'away');
  for (const p of [musa, efe, uju]) p.ludo('join', { id }); await nap(50); const zara = await player('zara'); zara.ludo('join', { id }); await nap(30); assert.equal(zara.why2('join'), 'full'); musa.ludo('new'); await nap(30); assert.equal(musa.table().id, id, 'one table at a time');
  ada.ludo('start'); await nap(40); zara.ludo('join', { id }); await nap(30); assert.equal(zara.why2('join'), 'started'); assert.deepEqual(ada.table().game.order, [0, 1, 2, 3]);
  ada.ludo('leave'); await nap(40); assert.deepEqual(musa.table().game.order, [1, 2, 3]); assert.equal(musa.table().game.turn, 1); assert.equal(musa.table().host, 'musa');
});
test('someone who drops off keeps their seat and is played for; coming back continues; staying away loses it', async (t) => {
  const { player } = await room(t, [], { turn: 120, away: 60 }); const ada = await player('ada'), bola = await player('bola'); ada.ludo('new'); await nap(30); bola.ludo('join', { id: ada.table().id }); await nap(30); ada.ludo('start'); await nap(30);
  bola.close(); await nap(60); assert.equal(ada.table().who[2].on, false); bola.open(); for (let i = 0; i < 100 && !bola.joined; i++) await nap(10); assert.equal(bola.seated, true); await nap(30); assert.equal(bola.table().id, ada.table().id); assert.equal(ada.table().who[2].on, true);
  bola.close(); const i = setInterval(() => ada.ludo('roll'), 40); for (let k = 0; k < 120 && ada.table().game.winner === null; k++) await nap(25); clearInterval(i); assert.equal(ada.table().game.winner, 0); assert.equal(ada.table().who[2], null);
  ada.ludo('start'); await nap(30); assert.equal(ada.why2('start'), 'few');
});
