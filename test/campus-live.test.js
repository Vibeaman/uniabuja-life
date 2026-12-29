import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket from 'ws';
import { cleanLook, createCampus, supabaseVerify } from '../server/campus/server.mjs';
import { CAMPUS_SERVER, campusUrl, createLive, follow, placeAt } from '../src/campus-live.js';

const O = 'https://uniabujalife.xyz', nap = (ms) => new Promise((r) => setTimeout(r, ms));
async function campus(t, extra = {}) {
  const c = createCampus({ origins: [O], tick: 20, verify: async (k) => { if (k === 'bad') throw Object.assign(Error(), { refused: true }); return k === 'nameless' ? null : k; }, ...extra });
  c.server.listen(0, '127.0.0.1'); await once(c.server, 'listening'); t.after(() => c.close());
  const url = 'ws://127.0.0.1:' + c.server.address().port;
  class Socket extends WebSocket { constructor(u) { super(u, { origin: O }); } }
  const player = (name, at = {}) => { const me = { x: 0, z: 0, r: 0, place: 'campus', look: { top: 'jersey', hat: 'hijab' }, ...at }, got = [], no = []; const l = createLive({ url, token: async () => name, self: () => me, Socket, heard: (m) => got.push(m), blocked: () => no }); l.me = me; l.got = got; l.no = no; l.open(); const i = setInterval(() => l.tell(), 20); t.after(() => { clearInterval(i); l.close(); }); return l; };
  const raw = (origin = O) => new WebSocket(url, { origin });
  return { c, url, player, raw };
}
const names = (l) => [...l.peers.values()].map((p) => p.name).sort().join();

test('two players see each other, their clothes and their steps, and notice when one leaves', async (t) => {
  const { player } = await campus(t), a = player('ada'), b = player('bola', { x: 5 }); await nap(400);
  assert.equal(names(a), 'bola'); assert.equal(names(b), 'ada'); const p = [...a.peers.values()][0]; assert.equal(p.look.hat, 'hijab'); assert.equal(p.look.top, 'jersey');
  b.me.x = 9; b.me.ride = true; await nap(400); assert.equal(p.trail.at(-1).x, 9); assert.equal(p.ride, 1); b.me.ride = 7; await nap(400); assert.equal(p.ride, 7);
  b.me.look = { top: 'polo' }; b.dressed(); await nap(100); assert.equal([...a.peers.values()][0].look.top, 'polo');
  b.close(); await nap(100); assert.equal(names(a), '');
});
test('far away, in another building or hidden players are not sent', async (t) => {
  const { player } = await campus(t), a = player('ada'), far = player('far', { x: 200 }), inside = player('inside', { place: 'in:library' }), shy = player('shy', { hidden: true }), friend = player('friend', { place: 'in:library', x: 300 }); await nap(450);
  assert.equal(names(a), ''); assert.equal(names(inside), 'friend'); assert.equal(names(shy), 'ada');
  far.me.x = 20; shy.me.hidden = false; await nap(450); assert.equal(names(a), 'far,shy'); shy.me.hidden = true; await nap(450); assert.equal(names(a), 'far');
});
test('nobody gets in without a good sign-in, a username and the right website', async (t) => {
  const { player, raw } = await campus(t, { joinWithin: 80 }); const n = player('nameless'), bad = player('bad'); await nap(250); assert.equal(n.why, 'username'); assert.equal(n.joined, false); assert.equal(bad.why, 'signin');
  const other = raw('https://evil.example'); const [e] = await once(other, 'error'); assert.match(e.message, /403/);
  const silent = raw(); const [code] = await once(silent, 'close'); assert.equal(code, 4001);
  const early = raw(); await once(early, 'open'); early.send('{"t":"at","x":1,"z":1,"r":0}'); assert.equal((await once(early, 'close'))[0], 4002);
});
test('the newest device keeps the player; the old one does not fight back', async (t) => {
  const { c, player } = await campus(t), one = player('ada'); await nap(100); const two = player('ada'); await nap(300);
  assert.equal(one.why, 'elsewhere'); assert.equal(two.joined, true); assert.equal(c.players.size, 1);
});
test('junk, floods and oversized messages only cost the sender their connection', async (t) => {
  const { c, player, raw } = await campus(t), a = player('ada');
  for (const [msg, times, code] of [['{"t":"at","x":1,"z":1,"r":0}', 60, 4008], ['not json', 1, 4002], ['x'.repeat(5000), 1, 1009]]) { const w = raw(); w.on('error', () => {}); await once(w, 'open'); w.send('{"t":"join","token":"mallory","look":{}}'); await once(w, 'message'); for (let i = 0; i < times; i++) w.send(msg); assert.equal((await once(w, 'close'))[0], code); }
  const w = raw(); await once(w, 'open'); w.send('{"t":"join","token":"eve","look":{"top":"<img>","__proto__":"x","hat":5,"shoes":"slides"}}'); await once(w, 'message'); w.send('{"t":"at","x":1e999,"z":0,"r":0}'); w.send('{"t":"at","x":2,"z":0,"r":0,"place":"<b>"}'); await nap(400);
  assert.equal(a.joined, true); assert.equal(c.players.get('eve').x, 2); assert.equal(c.players.get('eve').place, 'campus'); assert.deepEqual(c.players.get('eve').look, { shoes: 'slides' }); assert.deepEqual(cleanLook([1]), {}); w.close();
});
test('the server keeps only the username from Supabase, and tells a bad sign-in from a bad connection', async () => {
  const say = (status, body) => supabaseVerify('u', 'k', async () => ({ ok: status < 400, status, json: async () => body }));
  assert.equal(await say(200, { username: 'ada', balance: 5000 })('t'), 'ada'); assert.equal(await say(200, { username: null })('t'), null); assert.equal(await say(200, { username: '<b>' })('t'), null);
  await assert.rejects(say(401)('t'), (e) => e.refused === true); await assert.rejects(say(500)('t'), (e) => !e.refused);
});
test('with no server the game stays single-player and never connects', async () => {
  let made = 0; const l = createLive({ url: '', token: async () => 't', self: () => ({}), Socket: class { constructor() { made++; } } }); l.open(); l.retryNow(); l.tell(); l.dressed(); await nap(5); assert.equal(made, 0); assert.equal(l.ready, false);
});
test('others move smoothly: between updates, after a rest, round a turn and through a door', () => {
  const t = []; follow(t, { t: 0, x: 0, z: 0, r: 3 }); follow(t, { t: 200, x: 1, z: 0, r: -3 }); assert.equal(placeAt(t, 100).x, .5); assert.ok(Math.abs(placeAt(t, 100).r - Math.PI) < .01); assert.equal(placeAt(t, 900).x, 1);
  follow(t, { t: 5000, x: 2, z: 0, r: 0 }); assert.equal(placeAt(t, 4000).x, 1); follow(t, { t: 5200, x: 90, z: 0, r: 0 }); assert.equal(t.length, 1);
});
test('the hosted server checks sign-ins with the same public project as the game', async () => {
  const { readFileSync } = await import('node:fs'), read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), s = read('server/campus/server.mjs'), w = read('src/player-wallet.js');
  for (const re of [/https:\/\/[a-z]{20}\.supabase\.co/, /sb_publishable_[\w-]{20,}/]) assert.equal(re.exec(s)[0], re.exec(w)[0]);
  assert.doesNotMatch(s, /sb_secret_|service_role/);
});
test('only the live addresses join the live campus', () => {
  for (const o of ['https://uniabujalife.xyz', 'https://uniabuja-life.vercel.app']) assert.equal(campusUrl({ PROD: true }, o), CAMPUS_SERVER);
  assert.equal(campusUrl({ PROD: true }, 'https://preview.vercel.app'), ''); assert.equal(campusUrl({ DEV: true }, 'https://uniabujalife.xyz'), ''); assert.equal(campusUrl({ VITE_CAMPUS_URL: 'ws://x' }, 'http://localhost'), 'ws://x');
});
test('a connection that hangs is dropped and tried again', async (t) => {
  const { url } = await campus(t); let tries = 0;
  class Socket extends WebSocket { constructor(u) { super(++tries < 3 ? 'ws://10.255.255.1:9' : u, { origin: O }); this.on('error', () => {}); } }
  const quick = (f, ms) => setTimeout(f, Math.min(ms, 60)), l = createLive({ url, token: async () => 'ada', self: () => ({ x: 0, z: 0, r: 0, place: 'campus', look: {} }), Socket, later: quick, patience: 50 }); t.after(() => l.close());
  l.open(); await nap(1200); assert.ok(tries >= 3); assert.equal(l.joined, true);
});
test('a wave is seen by everyone near and felt by the one it is for', async (t) => {
  const { player } = await campus(t), a = player('ada'), b = player('bola'), c = player('chidi'), far = player('far', { x: 500 }); await nap(400);
  a.act('wave', 'bola'); a.act('nonsense', 'bola'); await nap(80); assert.deepEqual(b.got, [{ t: 'hey', from: 'ada', kind: 'wave' }]); assert.equal(c.got.length + far.got.length, 0);
  assert.equal([...c.peers.values()].find((p) => p.name === 'ada').act.kind, 'wave'); assert.equal([...far.peers.values()].length, 0);
});
test('messages reach only the right player, as plain text, and say when they did not arrive', async (t) => {
  const { player } = await campus(t), a = player('ada'), b = player('bola', { x: 400 }), c = player('chidi'); await nap(300);
  assert.equal(await a.write('bola', '  Hi\u202e there\n<b>  '), ''); assert.deepEqual(b.got, [{ t: 'dm', from: 'ada', text: 'Hi  there <b>' }]); assert.equal(c.got.length, 0);
  assert.equal(await a.write('nobody', 'x'), 'away'); assert.equal(await a.write('ada', 'x'), 'empty'); assert.equal(await a.write('bola', 'y'.repeat(300)), ''); assert.equal(b.got[1].text.length, 200);
  b.close(); await nap(80); assert.equal(await a.write('bola', 'x'), 'away'); assert.equal(await b.write('ada', 'x'), 'lost');
});
test('blocking works both ways and looks like being offline', async (t) => {
  const { player } = await campus(t), a = player('ada'), b = player('bola'); await nap(350); assert.equal(names(a), 'bola');
  a.no.push('bola'); a.reblock(); await nap(120); assert.equal(names(a), ''); assert.equal(names(b), '');
  assert.equal(await b.write('ada', 'hello?'), 'away'); assert.equal(await a.write('bola', 'x'), 'away'); b.act('wave', 'ada'); b.act('cash', 'ada'); await nap(60); assert.equal(a.got.length, 0);
  a.close(); a.retryNow(); await nap(400); assert.equal(await b.write('ada', 'again'), 'away');
  a.no.length = 0; a.reblock(); await nap(400); assert.equal(await b.write('ada', 'friends'), '');
});
test('flooding is slowed, strangers are limited, and hidden players are left alone unless they write first', async (t) => {
  const { player } = await campus(t), a = player('ada'), b = player('bola'), shy = player('shy', { hidden: true }); await nap(350);
  const r = []; for (let i = 0; i < 9; i++) r.push(await a.write('bola', 'm' + i)); assert.deepEqual([r[0], r.at(-1)], ['', 'slow']); assert.ok(b.got.length <= 7);
  assert.equal(await b.write('shy', 'hey'), 'away'); assert.equal(await shy.write('bola', 'hi'), ''); assert.equal(await b.write('shy', 'oh hi'), '');
  for (let i = 0; i < 12; i++) player('friend' + i); const s = player('spam'); await nap(500); const out = [];
  for (let i = 0; i < 12; i++) { let w; do { w = await s.write('friend' + i, 'buy'); if (w === 'slow') await nap(400); } while (w === 'slow'); out.push(w); }
  assert.equal(out.filter((w) => w === '').length, 10); assert.equal(out.at(-1), 'strangers');
});

test('public areas show motion only on the same floor, with no stale peers after a switch',async t=>{
  const {player}=await campus(t);
  const ada=player('ada',{place:'in:library:f0'}), bola=player('bola',{place:'in:library:f1',x:3});
  await nap(500);
  assert.equal(names(ada),'');
  ada.me.place='in:library:f1';
  await nap(500);
  assert.equal(names(ada),'bola');
  assert.equal([...ada.peers.values()][0].trail.at(-1).x,3);
  bola.me.x=7; await nap(500);
  assert.equal([...ada.peers.values()][0].trail.at(-1).x,7);
  ada.act('mail','bola');await nap(100);
  assert.deepEqual(bola.got,[{t:'mail'}]);
  ada.me.place='campus';await nap(500);
  assert.equal(ada.place,'campus');
  assert.equal(names(ada),'');assert.equal(names(bola),'');
});

test('indoor presence conceals bedrooms, private facilities and lecture scenes',async()=>{
  const {indoorPresence}=await import('../src/campus-live.js');
  const presence=(name,privateScene=false)=>indoorPresence('in:hostel',1,[{name,rect:[0,0,4,4]}],{x:1,z:2},1,privateScene);
  assert.deepEqual(presence('Common room'),{x:1,z:2,r:1,place:'in:hostel:f1'});
  for(const name of ['Room 101','Room A','Your room','Toilets','Bathroom','Showers','Changing room','Ward','Ablution room']){
    assert.deepEqual(presence(name),{place:'private',hidden:true,x:0,z:0,r:0});
  }
  assert.ok(presence('Hall',true).hidden);
});

test('the lightweight entrance list matches every building layout',async()=>{
  const {interiorTypes}=await import('../src/interior-types.js');
  const {PLANS}=await import('../src/interior-plans.js');
  assert.deepEqual(interiorTypes,new Set(Object.keys(PLANS)));
});

test('committed messages arrive over the socket without a receiving database request',async t=>{
  const {player}=await campus(t),a=player('ada'),b=player('bola'),c=player('chidi');
  await nap(450);
  const ticket=crypto.randomUUID();
  const start=performance.now();
  a.deliver('bola',{ticket,text:'Meet at the gate'});
  while(!b.got.length && performance.now()-start<1000) await nap(5);
  t.diagnostic('Local socket delivery observed within '+Math.ceil(performance.now()-start)+' ms');
  assert.deepEqual(b.got,[{t:'dm',from:'ada',ticket,text:'Meet at the gate'}]);
  assert.equal(c.got.length,0);
  b.no.push('ada'); b.reblock(); await nap(100);
  a.deliver('bola',{ticket:crypto.randomUUID(),text:'blocked'});
  await nap(100);
  assert.equal(b.got.length,1);
});
test('a car nobody paid for looks like a keke, and a bought one shows as soon as the bank agrees', async (t) => {
  let owned = ['golf']; const { player } = await campus(t, { cars: async (k) => (k === 'ada' ? null : owned) }), a = player('ada'), b = player('bola', { x: 5, ride: 3 }); await nap(400);
  const ride = (l) => [...l.peers.values()][0].ride; assert.equal(ride(a), 3, 'their own golf'); b.me.ride = 34; await nap(400); assert.equal(ride(a), 1, 'a gwagon they never bought');
  owned = ['golf', 'gwagon']; assert.equal(await b.cars(), true); await nap(300); assert.equal(ride(a), 34); a.me.ride = 34; await nap(400); assert.equal(ride(b), 34, 'no answer from the bank, no punishment');
});
test('a show in a club reaches the players in that club only, and nothing made up gets through', async (t) => {
  const { player } = await campus(t), a = player('ada', { place: 'in:tozy:f0' }), b = player('bola', { place: 'in:tozy:f0' }), other = player('chidi', { place: 'in:kayzees:f0' }), out = player('dan'); await nap(400);
  const club = (p) => p.got.filter((m) => m.t === 'club');
  a.club('dorime', 1); a.club('dorime', 9); a.club('toString', 0); out.club('spray', 1); await nap(200);
  assert.deepEqual(club(b), [{ t: 'club', from: 'ada', kind: 'dorime', n: 1 }]); assert.equal(club(a).length + club(other).length + club(out).length, 0);
  for (let i = 0; i < 9; i++) a.club('spray', 0); await nap(200); assert.ok(club(b).length <= 5);
});
