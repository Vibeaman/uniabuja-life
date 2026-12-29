import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, createECDH } from 'node:crypto';
import { createPush, keysFrom, wording } from '../server/campus/push.mjs';
import { ludoTables } from '../server/campus/ludo.mjs';
import { alertsPage, createPhoneAlerts, KINDS, mayAsk, notNow, phoneState } from '../src/push.js';
import { returning } from '../src/admin.js';

const KEY = '1'.repeat(64), nap = (ms) => new Promise((r) => setTimeout(r, ms)), sql = readFileSync(new URL('../supabase/migrations/202612290004_push.sql', import.meta.url), 'utf8');
const box = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a notification names the player but never what they wrote', () => {
  assert.equal(wording([{ kind: 'msg', who: 'ada' }]).body, '@ada sent you a message.'); assert.equal(wording([{ kind: 'msg', who: 'ada' }]).go, 'chats:ada');
  assert.equal(wording([{ kind: 'cash', who: 'ada', amount: 50000 }]).body, '@ada sent you ₦50,000.'); assert.equal(wording([{ kind: 'cash', who: '', amount: 5e6 }]).body, 'You received ₦5,000,000.');
  assert.equal(wording([{ kind: 'love', who: 'ada' }, { kind: 'msg', who: 'bola' }, { kind: 'msg', who: 'ife' }]).body, '@ada wants to date your student. And 2 more things are waiting.');
  assert.equal(wording([{ kind: 'msg', who: '<b>' }]).body, 'Someone sent you a message.'); assert.equal(wording([{ kind: 'advert' }]), null); assert.equal(wording(), null);
});
test('the server key opens the database with a word made from it, and is itself never sent', async () => {
  const k = keysFrom(KEY), calls = [], sent = []; assert.equal(k.word, createHash('sha256').update('campus-push:' + KEY).digest('hex')); assert.ok(sql.includes("'campus-push:'||made"));
  for (const bad of ['', undefined, 'abc', '0'.repeat(64), 'f'.repeat(64)]) assert.equal(keysFrom(bad), null);
  assert.equal(createPush({ key: '', log: assert.fail }), null, 'no key: notifications are simply off');
  const phone = (h) => ({ endpoint: h, keys: { p256dh: 'x', auth: 'y' } });
  const p = createPush({ key: KEY, url: 'https://db', apikey: 'pub', every: 1e6, log: () => {}, request: async (u, o) => { const b = JSON.parse(o.body); calls.push(o.body); return { ok: true, json: async () => (b.operation === 'take' ? [{ to: [phone('https://web.push.apple.com/a'), phone('https://fcm.googleapis.com/old'), phone('https://evil.example/x')], notes: [{ kind: 'msg', who: 'ada' }] }] : {}) }; },
    post: async (d, body, o) => { sent.push(d.endpoint); assert.equal(o.TTL, 43200); assert.equal(o.vapidDetails.publicKey, p.publicKey); if (d.endpoint.endsWith('old')) throw Object.assign(Error(), { statusCode: 410 }); } });
  await p.round(); p.close(); assert.deepEqual(sent, ['https://web.push.apple.com/a', 'https://fcm.googleapis.com/old']); assert.ok(calls.every((c) => !c.includes(KEY)));
  assert.deepEqual(JSON.parse(calls[1]).params, { endpoints: ['https://fcm.googleapis.com/old'] });
});
test('what the library makes is accepted by the real rules for a phone key', async () => {
  const { generateRequestDetails } = await import('web-push'), k = keysFrom(KEY), ec = createECDH('prime256v1'); ec.generateKeys();
  const d = generateRequestDetails({ endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: ec.getPublicKey().toString('base64url'), auth: Buffer.alloc(16, 1).toString('base64url') } }, '{"a":1}', { vapidDetails: { subject: 'https://uniabujalife.xyz/', publicKey: k.publicKey, privateKey: k.privateKey }, TTL: 60, urgency: 'high' });
  const h = Object.fromEntries(Object.entries(await d.headers).map(([a, b]) => [a.toLowerCase(), b])); assert.equal(h['content-encoding'], 'aes128gcm'); assert.match(h.authorization, /^vapid t=/); assert.ok(d.body.length > 80);
});
test('a Ludo turn calls someone once a game, only while their phone is elsewhere', async () => {
  const players = new Map(['ada', 'bola'].map((name) => [name, { name, talked: new Set() }])), told = [];
  const l = ludoTables({ players, send: () => {}, apart: () => false, roll: () => 1, nudge: (a, b) => told.push(a + '<' + b), times: { first: 0, turn: 60, away: 60, show: 5, auto: 5, tell: 10 } });
  const [ada, bola] = [...players.values()]; l.hear(ada, { do: 'new' }); l.hear(bola, { do: 'join', id: [...l.tables.keys()][0] }); bola.away = true; l.hear(ada, { do: 'start' });
  await nap(20); assert.deepEqual(told, []); await nap(260); assert.deepEqual(told, ['bola<ada']);
  l.hear(ada, { do: 'leave' }); l.close();
});
const phone = (o = {}) => ({ location: { origin: 'https://uniabujalife.xyz' }, navigator: { userAgent: 'Android Chrome', serviceWorker: {} }, PushManager: 1, Notification: { permission: 'default' }, ...o });
test('each kind of phone is told what it can do', () => {
  assert.equal(phoneState(phone()), 'off'); assert.equal(phoneState(phone({ Notification: { permission: 'denied' } })), 'blocked'); assert.equal(phoneState(phone({ Notification: { permission: 'granted' } }), true), 'on');
  const safari = { location: {}, navigator: { userAgent: 'iPhone Safari', serviceWorker: {} } }; assert.equal(phoneState(safari), 'iphone'); assert.equal(phoneState({ ...safari, navigator: { ...safari.navigator, standalone: true } }), 'none', 'an old iPhone is not sent round in circles');
  assert.equal(phoneState(phone({ navigator: { userAgent: 'iPhone Instagram 300', serviceWorker: {} } })), 'inside'); assert.equal(phoneState(phone({ location: { origin: 'https://uniabuja-life.vercel.app' } })), 'none');
  for (const state of ['on', 'off', 'blocked', 'iphone', 'inside', 'none']) assert.ok(alertsPage({ state, off: ['msg'], busy: false, note: '' }, (t) => t).length > 80, state);
  assert.deepEqual(KINDS.map((k) => k[0]), ['msg', 'cash', 'love', 'ludo']);
});
test('nobody is asked on their first day, or more than twice', () => {
  const b = box(), D = 864e5, t = 20000 * D; assert.equal(mayAsk(b, 'off', 60, t), false); assert.equal(mayAsk(b, 'off', 60, t + 1000), false); assert.equal(mayAsk(b, 'off', 2, t + D), false);
  assert.equal(mayAsk(b, 'off', 6, t + D), true); assert.equal(mayAsk(b, 'none', 6, t + D), false); notNow(b, t + D); assert.equal(mayAsk(b, 'off', 6, t + 2 * D), false); assert.equal(mayAsk(b, 'iphone', 6, t + 16 * D), true); notNow(b, t + 16 * D); assert.equal(mayAsk(b, 'off', 6, t + 90 * D), false);
});
test('turning on, choosing, changing player and turning off', async () => {
  const k = keysFrom(KEY).publicKey, calls = []; let sub = null, drops = 0, who = 'ada', off = [];
  const make = (key) => ({ options: { applicationServerKey: new Uint8Array(key).buffer }, toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/a', keys: { p256dh: 'P=', auth: 'A==' } }), unsubscribe: async () => { drops++; sub = null; } });
  const reg = { pushManager: { getSubscription: async () => sub, subscribe: async (o) => (sub = make(o.applicationServerKey)) } }, w = phone({ Notification: { permission: 'default', requestPermission: async () => (w.Notification.permission = 'granted') } });
  w.navigator.serviceWorker = { register: async () => reg, ready: Promise.resolve(reg), getRegistration: async () => reg };
  const a = createPhoneAlerts({ w, box: box(), key: () => k, who: () => who, call: async (p) => { calls.push(p.operation); if (p.off_kinds) off = p.off_kinds; return { off }; } });
  await a.match(); assert.deepEqual(calls, []); await a.turnOn(); assert.equal(a.state, 'on'); await a.choose('love'); assert.deepEqual(a.off, ['love']); await a.choose('love'); assert.deepEqual(a.off, []);
  who = 'bola'; await a.match(); await a.match(); assert.deepEqual(calls, ['on', 'kinds', 'kinds', 'on']);
  sub = make([1, 2, 3]); who = 'ife'; await a.match(); assert.equal(drops, 1, 'made with an old key: made again'); await a.turnOff(); assert.equal(a.state, 'off'); assert.equal(sub, null); assert.equal(calls.at(-1), 'off');
});
test('return numbers say so when it is too early to tell', () => {
  const r = { after: [{ days: 1, of: 40, back: 12 }, { days: 3, of: 0, back: 0 }, { days: 7, of: 0, back: 0 }], joined: [{ day: '2026-12-28', players: 40, after: { 1: 12 } }, { day: '2026-12-29', players: 9, after: null }] }, h = returning(r);
  assert.match(h, /30%<small>12 of 40 players/); assert.equal(h.match(/Not enough days yet/g).length, 2); assert.match(h, /28 Dec<\/td><td>40<\/td><td>30%<\/td><td>–/); assert.equal(returning(undefined), '');
});
