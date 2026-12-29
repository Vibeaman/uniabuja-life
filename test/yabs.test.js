import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import WebSocket from 'ws';
import { createCampus } from '../server/campus/server.mjs';
import { createLive } from '../src/campus-live.js';
import { PLAYER_YABS, pickYabs, yabText } from '../src/yabs.js';

const O = 'https://uniabujalife.xyz', nap = (ms) => new Promise((r) => setTimeout(r, ms));
async function campus(t) {
  const c = createCampus({ origins: [O], tick: 20, verify: async (k) => k }); c.server.listen(0, '127.0.0.1'); await once(c.server, 'listening'); t.after(() => c.close());
  class Socket extends WebSocket { constructor(u) { super(u, { origin: O }); } }
  return (name, at = {}) => { const me = { x: 0, z: 0, r: 0, place: 'campus', look: {}, ...at }, got = [], no = []; const l = createLive({ url: 'ws://127.0.0.1:' + c.server.address().port, token: async () => name, self: () => me, heard: (m) => got.push(m), blocked: () => no, takesYabs: () => !me.shy, Socket }); l.open(); const timer = setInterval(() => l.tell(), 20); t.after(() => { clearInterval(timer); l.close(); }); return Object.assign(l, { me, got, no }); };
}
const why = (p) => p.got.filter((m) => m.t === 'yab-back').at(-1)?.why, yabs = (p) => p.got.filter((m) => m.kind === 'yab');

test('the server and the game agree on how many lines there are, and each can be shown', () => {
  assert.equal(+/YABS = (\d+)/.exec(readFileSync(new URL('../server/campus/server.mjs', import.meta.url), 'utf8'))[1], PLAYER_YABS.length);
  assert.equal(new Set(PLAYER_YABS).size, PLAYER_YABS.length); for (let i = 0; i < 60; i++) { const p = pickYabs(i, i); assert.equal(new Set(p).size, 3); for (const n of p) assert.ok(yabText(n)); }
  for (const y of PLAYER_YABS) assert.ok(y.length <= 62 && !/ugly|fat|thin|black|poor|broke|tribe|god|church|mosque|mother|father/i.test(y), y);
});
test('a yab reaches them and is seen by those nearby; two, then you wait for an answer', async (t) => {
  const join = await campus(t), a = join('ada'), b = join('bola', { x: 4 }), c = join('chi', { x: 6 }); await nap(450);
  assert.ok(a.canYab); a.yab('bola', 3); await nap(80); assert.equal(why(a), ''); assert.deepEqual(yabs(b).map((m) => [m.from, m.n]), [['ada', 3]]); assert.equal([...c.peers.values()].find((p) => p.name === 'ada').act.n, 3); assert.equal(yabs(c).length, 0);
  a.yab('bola', 4); await nap(80); a.yab('bola', 5); await nap(80); assert.equal(why(a), 'enough'); assert.equal(yabs(b).length, 2);
  b.act('lol', 'ada'); await nap(80); a.yab('bola', 6); await nap(80); assert.equal(why(a), ''); b.yab('ada', 1); await nap(80); assert.equal(why(b), ''); assert.equal(yabs(a).length, 1);
});
test('off, blocked, hidden, far away and made-up numbers never get through', async (t) => {
  const join = await campus(t), a = join('ada'), shy = join('shy', { x: 2, shy: true }), far = join('far', { x: 300 }), hid = join('hid', { x: 3, hidden: true }), no = join('nope', { x: 3 }); no.no.push('ada'); await nap(150); no.reblock(); await nap(350);
  for (const [who, w] of [['shy', 'off'], ['far', 'away'], ['hid', 'away'], ['nope', 'away'], ['nobody', 'away'], ['ada', 'away']]) { a.yab(who, 1); await nap(60); assert.equal(why(a), w, who); }
  shy.yabsOn(true); await nap(40); for (const n of [-1, 24, 1.5, 'x']) { a.yab('shy', n); await nap(40); assert.equal(why(a), 'away'); } assert.equal(yabs(shy).length, 0); a.yab('shy', 0); await nap(60); assert.equal(yabs(shy).length, 1);
  shy.yabsOn(false); await nap(40); a.yab('shy', 2); await nap(60); assert.equal(why(a), 'off'); hid.yab('ada', 1); await nap(60); assert.equal(why(hid), 'hidden');
});
