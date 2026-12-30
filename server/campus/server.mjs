// The shared campus: tells signed-in players where the others near them are.
// It holds usernames, clothes and positions in memory only. Direct messages pass straight through to the
// other player and are never kept. No saves, money or emails.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { ludoTables } from './ludo.mjs';
import { createPush, keysFrom } from './push.mjs';
import { createPay } from './pay.mjs';

const NEAR = 90, SHOWN = 16, TICK = 200, MOST = 400, PER_ADDRESS = 350, /* phones on one network share an address */ STAY = 6 * 3600e3;
const num = (v, max) => Number.isFinite(v) && Math.abs(v) <= max;
const round = (v) => Math.round(v * 100) / 100;
// Clothes arrive as short option names. The game ignores any it does not know.
export function cleanLook(look) {
  if (!look || typeof look !== 'object' || Array.isArray(look)) return {};
  return Object.fromEntries(Object.entries(look).filter(([k, v]) => /^[a-zA-Z]{1,20}$/.test(k) && typeof v === 'string' && /^[a-z0-9-]{1,24}$/i.test(v)).slice(0, 48));
}
// One line of plain text: no control or direction-changing characters.
export const cleanText = (t) => (typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim().slice(0, 200) : '');
const CLUB = /^in:(kayzees|tozy|harmattan):f0$/, SHOWS = { bottle: 4, dorime: 3, spray: 3, shout: 6, song: 1, battle: 1 }; // the same as src/clubs.js
const isShow = (kind, n) => typeof kind === 'string' && Object.hasOwn(SHOWS, kind) && Number.isInteger(n) && n >= 0 && n < SHOWS[kind];
const KINDS = ['wave', 'hi', 'howfar', 'morning', 'class', 'welldone', 'bye', 'lol'];
const YABS = 24, YABS_EACH = 2, YAB_REST = 12 * 3600e3; // how many ready-made lines there are (src/yabs.js), and how many one player may send another before they answer
const cleanName = (n) => (typeof n === 'string' && /^[a-z][a-z0-9_]{2,19}$/.test(n) ? n : '');
// so many at once, then one more each `every` milliseconds
const limiter = (most, every) => { let left = most, at = Date.now(); return () => { const now = Date.now(); left = Math.min(most, left + (now - at) / every); at = now; return left >= 1 && !!left--; }; };
// The game's list of cars and number of colours, in the order src/cars.js counts them.
export const CAR_IDS = ['golf', 'corolla', 'muscle', 'venza', 'gwagon', 'camry'], CAR_PAINTS = 8;
export const carIn = (ride) => (ride >= 2 ? CAR_IDS[Math.floor((ride - 2) / CAR_PAINTS)] || 'none' : null);
const cleanPlace = (p) => (typeof p === 'string' && /^[a-z0-9:-]{1,40}$/.test(p) ? p : 'campus');

// verify(token) answers the player's username, or null when they have none; it throws when the sign-in is not good.
// cars(token) answers the ids of the cars the bank agrees this player owns, or null when it cannot say.
export function createCampus({ verify, cars = async () => null, origins = [], tick = TICK, joinWithin = 10000, ludo: ludoSet = {}, push = null, pay = null }) {
  const players = new Map(), addresses = new Map(); // username → player
  const online = () => players.size;
  const server = http.createServer((req, res) => {
    res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store');
    if (req.url === '/health') return res.end(JSON.stringify({ ok: true, online: online() }));
    res.statusCode = 404; res.end('{}');
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
  const refuse = (socket, line) => { socket.write(`HTTP/1.1 ${line}\r\nConnection: close\r\n\r\n`); socket.destroy(); };
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => {});
    if (!origins.includes(req.headers.origin)) return refuse(socket, '403 Forbidden');
    const from = String(req.headers['x-real-ip'] || req.socket.remoteAddress), n = addresses.get(from) || 0;
    if (wss.clients.size >= MOST || n >= PER_ADDRESS) return refuse(socket, '503 Service Unavailable');
    wss.handleUpgrade(req, socket, head, (ws) => {
      addresses.set(from, n + 1);
      ws.on('close', () => { const left = addresses.get(from) - 1; if (left > 0) addresses.set(from, left); else addresses.delete(from); });
      welcome(ws);
    });
  });

  const send = (ws, m) => { if (ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(JSON.stringify(m)); };
  const ludo = ludoTables({ players, send: (p, m) => send(p.ws, m), apart: (a, b) => apart(a, b), nudge: (name, other) => push?.ludo(name, other), ...ludoSet });
  function welcome(ws) {
    let me = null, joining = false, allowance = 20, last = Date.now();
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => {});
    const late = setTimeout(() => { if (!me) ws.close(4001, 'join'); }, joinWithin);
    const leave = setTimeout(() => ws.close(4000, 'again'), STAY); // come back with a fresh sign-in
    ws.on('close', () => { clearTimeout(late); clearTimeout(leave); if (me && players.get(me.name) === me) { players.delete(me.name); ludo.gone(me.name); } });
    ws.on('message', async (raw, binary) => {
      const now = Date.now(); allowance = Math.min(20, allowance + (now - last) / 100); last = now; // ten a second, with room for a burst
      if (--allowance < 0) return ws.close(4008, 'slow down');
      let m; try { m = binary ? null : JSON.parse(raw); } catch { /* not ours */ }
      if (!m || typeof m !== 'object') return ws.close(4002, 'message');
      if (!me) {
        if (joining || m.t !== 'join' || typeof m.token !== 'string' || m.token.length > 3500) return ws.close(4002, 'message');
        joining = true;
        let name;
        try { name = await verify(m.token); } catch (e) { return ws.close(e?.refused ? 4003 : 4013, e?.refused ? 'sign in' : 'try again'); }
        if (!name) return ws.close(4004, 'username');
        if (ws.readyState !== 1) return;
        clearTimeout(late);
        // The same player on another device: the newest one stays.
        players.get(name)?.ws.close(4009, 'elsewhere');
        me = { ws, name, id: randomUUID().slice(0, 8), x: 0, z: 0, r: 0, ride: 0, place: 'campus', hidden: true, look: cleanLook(m.look), worn: 1, seq: 0, known: new Map(), blocked: new Set(), talked: new Set(), strangers: [], cars: null, mayAsk: limiter(4, 15000), mayAct: limiter(3, 1500), mayWrite: limiter(6, 1500), mayInvite: limiter(8, 8000), mayShow: limiter(4, 6000), mayYab: limiter(6, 10000), noYabs: m.yabs === false };
        players.set(name, me); look4Cars(me, m.token);
        send(ws, { t: 'in', name, online: online(), fastMail:true, ludo: true, yabs: true, ...(push ? { push: push.publicKey } : {}), ...(ludo.seated(name) ? { seated: true } : {}) });
        return ludo.back(me);
      }
      if (m.t === 'at' && num(m.x, 5000) && num(m.z, 5000) && num(m.r, 100)) {
        // Send a complete snapshot when crossing between coordinate systems.
        if (me.place !== cleanPlace(m.place)) for (const k of me.known.values()) k.worn=-1;
        Object.assign(me, { x: round(m.x), z: round(m.z), r: round(m.r), ride: Number.isInteger(m.ride) && m.ride >= 0 && m.ride < 100 ? m.ride : m.ride ? 1 : 0, place: cleanPlace(m.place), hidden: m.hidden === true }); me.seq++;
      } else if (m.t === 'look') { me.look = cleanLook(m.look); me.worn++; }
      else if (m.t === 'block' && Array.isArray(m.names)) me.blocked = new Set(m.names.map(cleanName).filter(Boolean).slice(0, 200));
      else if (m.t === 'cars') { if (typeof m.token === 'string' && m.token.length <= 3500 && me.mayAsk()) look4Cars(me, m.token); }
      else if (pay && (m.t === 'buy' || m.t === 'paid') && !me.paying) { // the money shop: one question at a time
        const who = me; who.paying = true; const [q, answer] = m.t === 'buy' ? [pay.buy(who.name, m.pack), 'pay'] : [pay.paid(who.name, typeof m.ref === 'string' ? m.ref : ''), 'paid'];
        q.then((r) => send(who.ws, { t: answer, ...r }), () => {}).finally(() => { who.paying = false; });
      }
      else if (m.t === 'away') me.away = m.on === true; // the game is open but not on screen
      else if (m.t === 'yabs') me.noYabs = m.on === false;
      else if (m.t === 'yab') send(ws, { t: 'yab-back', to: cleanName(m.to), n: Number(m.n) || 0, why: yab(me, m) });
      else if (m.t === 'act') act(me, m);
      else if (m.t === 'club') { // spraying, Dorime, a shout-out: everybody in the same club sees it
        if (me.hidden || !CLUB.test(me.place) || !isShow(m.kind, m.n) || !me.mayShow()) return;
        for (const p of players.values()) if (p !== me && p.place === me.place && !apart(me, p)) send(p.ws, { t: 'club', from: me.name, kind: m.kind, n: m.n });
      }
      else if (m.t === 'ludo') send(ws, { t: 'ludo-back', do: typeof m.do === 'string' ? m.do.slice(0, 10) : '', why: m.do === 'ask' && !me.mayInvite() ? 'slow' : ludo.hear(me, m) });
      else if (m.t === 'dm') send(ws, { t: 'dm-back', n: Number(m.n) || 0, why: write(me, m) });
    });
  }

  // A car somebody does not own is shown as a keke. If the bank cannot be reached, nobody loses their car.
  async function look4Cars(me, token) {
    let list = null; try { list = await cars(token, me.name); } catch { return; }
    if (Array.isArray(list)) { me.cars = new Set(list); me.seq++; }
  }
  const rideOf = (p) => { const id = carIn(p.ride); return id && p.cars && !p.cars.has(id) ? 1 : p.ride; };
  const apart = (a, b) => a.blocked.has(b.name) || b.blocked.has(a.name);
  // A wave or a set phrase. Everyone near sees it; the one it is for is told. `cash` only says that money was sent.
  function act(me, m) {
    const to = players.get(cleanName(m.to));
    if (!me.mayAct()) return;
    if (m.kind === 'mail') {
      if (to && to!==me && !apart(me,to)) send(to.ws,{t:'mail'});
      return;
    }
    if (m.kind === 'cash') { if (to && to !== me && !apart(me, to)) send(to.ws, { t: 'hey', from: me.name, kind: 'cash' }); return; }
    if (!KINDS.includes(m.kind) || me.hidden) return;
    for (const p of players.values()) if (p.known.has(me.id) && !apart(me, p)) send(p.ws, { t: 'act', id: me.id, kind: m.kind });
    if (to && to !== me && !apart(me, to) && to.place === me.place) { if (m.kind === 'lol') yabs.delete(to.name + '>' + me.name); send(to.ws, { t: 'hey', from: me.name, kind: m.kind }); }
  }
  // A ready-made yab, sent by its number. Two to the same person, then you wait until they yab or laugh back.
  const yabs = new Map(); // "from>to" → { n, at }
  const tired = (from, to) => { const y = yabs.get(from + '>' + to); return !!y && y.n >= YABS_EACH && Date.now() - y.at < YAB_REST; };
  function yab(me, m) {
    const to = players.get(cleanName(m.to)); if (!Number.isInteger(m.n) || m.n < 0 || m.n >= YABS) return 'away';
    if (me.hidden) return 'hidden'; if (!to || to === me || apart(me, to) || to.hidden || to.place !== me.place || !to.known.has(me.id)) return 'away';
    if (to.noYabs) return 'off'; if (tired(me.name, to.name)) return 'enough'; if (!me.mayYab()) return 'slow';
    if (yabs.size > 5000) for (const [k, y] of yabs) if (Date.now() - y.at > YAB_REST) yabs.delete(k);
    const key = me.name + '>' + to.name, y = yabs.get(key); yabs.set(key, { n: y && Date.now() - y.at < YAB_REST ? y.n + 1 : 1, at: Date.now() }); yabs.delete(to.name + '>' + me.name);
    for (const p of players.values()) if (p.known.has(me.id) && !apart(me, p) && !apart(to, p)) send(p.ws, { t: 'act', id: me.id, kind: 'yab', n: m.n });
    send(to.ws, { t: 'hey', from: me.name, kind: 'yab', n: m.n });
    return '';
  }
  // Passes a message on. Answers why it could not be delivered, or an empty string.
  function write(me, m) {
    const to = players.get(cleanName(m.to)), text = cleanText(m.text);
    if (!text || to === me) return 'empty';
    if (!me.mayWrite()) {
      // A persisted burst may exceed the legacy relay limit. Wake the
      // recipient's mailbox instead of waiting for its next periodic sync.
      if (m.ticket) act(me,{kind:'mail',to:m.to});
      return 'slow';
    }
    // Someone who blocked you, or is hidden and has not written to you, looks the same as someone who is offline.
    if (!to || apart(me, to) || (to.hidden && !to.talked.has(me.name))) return 'away';
    if (!me.talked.has(to.name) && !to.talked.has(me.name)) {
      const now = Date.now(); me.strangers = me.strangers.filter((t) => now - t < 600000);
      if (me.strangers.length >= 10) return 'strangers'; // ten new people in ten minutes is plenty
      me.strangers.push(now);
    }
    me.talked.add(to.name);
    // The sender is always the verified socket owner. A receipt only links
    // this live copy to the matching message on the recipient's next sync.
    const ticket=typeof m.ticket==='string' && /^[0-9a-f-]{36}$/.test(m.ticket) ? m.ticket : null;
    send(to.ws, { t: 'dm', from: me.name, text, ...(ticket ? {ticket} : {}) });
    return '';
  }

  let beat = 0;
  const timer = setInterval(() => {
    beat++;
    const all = [...players.values()], seen = all.filter((p) => !p.hidden), rooms = new Map();
    for (const p of seen) (rooms.get(p.place) || rooms.set(p.place, []).get(p.place)).push(p);
    for (const me of all) {
      const around = (rooms.get(me.place) || []).filter((p) => p !== me && !apart(me, p)).map((p) => [Math.hypot(p.x - me.x, p.z - me.z), p]).filter(([d]) => me.place !== 'campus' || d < NEAR).sort((a, b) => a[0] - b[0]).slice(0, SHOWN).map(([, p]) => p);
      const m = { t: 's' }, here = new Set(around.map((p) => p.id));
      for (const p of around) {
        const k = me.known.get(p.id);
        if (!k || k.worn !== p.worn) (m.who ||= []).push({ id: p.id, name: p.name, look: p.look });
        if (!k || k.seq !== p.seq) (m.at ||= []).push([p.id, p.x, p.z, p.r, rideOf(p)]);
        me.known.set(p.id, { worn: p.worn, seq: p.seq });
      }
      for (const id of me.known.keys()) if (!here.has(id)) { me.known.delete(id); (m.gone ||= []).push(id); }
      if (me.lastPlace !== me.place || m.who) m.place = me.place;
      if (beat % 25 === 0) m.online = all.length;
      if (m.place || m.at || m.gone || m.online) {
        // A stalled phone misses this one, so tell it everything again next time.
        if (me.ws.bufferedAmount < 65536) { send(me.ws, m); me.lastPlace=me.place; } else me.known.clear();
      }
    }
  }, tick);
  const pulse = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 25000);
  return { server, players, ludo, close() { push?.close(); pay?.close(); ludo.close(); clearInterval(timer); clearInterval(pulse); for (const ws of wss.clients) ws.terminate(); server.close(); } };
}

// Supabase says who a sign-in belongs to. Only the username is kept.
export function supabaseVerify(url, key, request = fetch) {
  return async (token) => {
    const res = await request(url + '/rest/v1/rpc/campus_wallet_v1', { method: 'POST', headers: { apikey: key, authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: '{"operation":"view"}', signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw Object.assign(Error('sign-in'), { refused: res.status >= 400 && res.status < 500 && res.status !== 429 });
    const { username } = await res.json();
    return typeof username === 'string' && /^[a-z][a-z0-9_]{2,19}$/.test(username) ? username : null;
  };
}

// Which cars the bank agrees they own. Until the database has been told how to answer, null: no opinion.
export function supabaseCars(url, key, request = fetch) {
  return async (token) => {
    const res = await request(url + '/rest/v1/rpc/campus_cars_v1', { method: 'POST', headers: { apikey: key, authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const list = await res.json(); return Array.isArray(list) ? list.filter((x) => CAR_IDS.includes(x)) : null;
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // The live game's project and its public key, the same ones every player's browser uses. Never put a secret key here:
  // PUSH_KEY (phone notifications) and PAYSTACK_KEY (the money shop) live only in Railway's variables.
  const env = process.env, { SUPABASE_URL = 'https://ydnmxtbbgbhoplbvpadv.supabase.co', SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_6uC4U6I1KaoAnw8T34D5dQ_JV0UteTI' } = env;
  const origins = (env.ORIGINS || 'https://uniabujalife.xyz,https://uniabuja-life.vercel.app').split(',').map((o) => o.trim());
  const push = createPush({ key: env.PUSH_KEY, url: SUPABASE_URL, apikey: SUPABASE_PUBLISHABLE_KEY }); push?.start();
  const pay = createPay({ key: env.PAYSTACK_KEY, word: keysFrom(env.PUSH_KEY)?.word, url: SUPABASE_URL, apikey: SUPABASE_PUBLISHABLE_KEY }); pay?.start();
  const campus = createCampus({ push, pay, verify: supabaseVerify(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY), cars: supabaseCars(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY), origins }), port = env.PORT || 8788;
  campus.server.listen(port, () => console.log(`Campus server on :${port}`));
  process.on('SIGTERM', () => { campus.close(); process.exit(0); });
}
