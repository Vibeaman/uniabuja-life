// Phone notifications. The database (supabase/migrations/202612290004_push.sql) decides who may be told
// something and when; this words it and sends it to the phone. Without PUSH_KEY it does nothing at all.
import { createECDH, createHash } from 'node:crypto';
import { sendNotification } from 'web-push';

const SITE = 'https://uniabujalife.xyz/';
const naira = (n) => '₦' + Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('en-NG');
const at = (who) => (/^[a-z][a-z0-9_]{2,19}$/.test(who || '') ? '@' + who : 'Someone');
const line = ({ kind, who, amount }) => ({
  msg: `${at(who)} sent you a message.`,
  cash: who ? `${at(who)} sent you ${naira(amount)}.` : `You received ${naira(amount)}.`,
  love: `${at(who)} wants to date your student.`,
  ludo: `It is your turn in Ludo with ${at(who)}.`,
})[kind];
const GO = { msg: 'chats', cash: '', love: 'love', ludo: 'ludo' };
// Never what a message says: a locked phone is easy for other people to read.
export function wording(notes = []) {
  const [first, ...rest] = notes.filter((n) => line(n)); if (!first) return null;
  const go = first.kind === 'msg' && !rest.length && at(first.who) !== 'Someone' ? 'chats:' + first.who : GO[first.kind];
  return { title: 'UniAbuja Life', body: line(first) + (rest.length ? ` And ${rest.length} more ${rest.length === 1 ? 'thing is' : 'things are'} waiting.` : ''), go, tag: first.kind === 'ludo' ? 'ludo' : 'news' };
}
// One key does both jobs: it signs what phones receive, and a word made from it opens the database's door.
export function keysFrom(key) {
  if (!/^[0-9a-f]{64}$/.test(key || '')) return null;
  const ec = createECDH('prime256v1'); try { ec.setPrivateKey(Buffer.from(key, 'hex')); } catch { return null; }
  return { word: createHash('sha256').update('campus-push:' + key).digest('hex'), publicKey: ec.getPublicKey().toString('base64url'), privateKey: Buffer.from(key, 'hex').toString('base64url') };
}
const PLACES = /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)\//;

export function createPush({ key, url, apikey, request = fetch, post = sendNotification, every = 30000, log = console.log }) {
  const keys = keysFrom(key); if (!keys) { if (key) log('PUSH_KEY is not one that campus_push.new_key() made, so notifications are off'); return null; }
  const vapidDetails = { subject: SITE, publicKey: keys.publicKey, privateKey: keys.privateKey };
  let wait = 0, quiet = false, stopped = false;
  async function ask(operation, params = {}) {
    const res = await request(url + '/rest/v1/rpc/campus_push_server_v1', { method: 'POST', headers: { apikey, 'content-type': 'application/json' }, body: JSON.stringify({ word: keys.word, operation, params }), signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw Error('database said ' + res.status);
    return res.json();
  }
  async function send(list, TTL, urgency) {
    const gone = [];
    for (const { to = [], notes } of Array.isArray(list) ? list : []) {
      const said = wording(notes); if (!said) continue;
      await Promise.all(to.filter((d) => PLACES.test(d.endpoint)).map(async (d) => {
        try { await post(d, JSON.stringify(said), { vapidDetails, TTL, urgency, timeout: 8000 }); }
        catch (e) { if ([403, 404, 410].includes(e?.statusCode)) gone.push(d.endpoint); } // switched off on the phone
      }));
    }
    if (gone.length) await ask('gone', { endpoints: gone });
  }
  async function round() {
    let next = every;
    try { await send(await ask('take'), 12 * 3600, 'normal'); quiet = false; }
    catch (e) { next = Math.min(600000, every * 10); if (!quiet) log('Notifications are waiting: ' + e.message); quiet = true; }
    if (!stopped) { wait = setTimeout(round, next); wait.unref?.(); }
  }
  return { publicKey: keys.publicKey, round,
    start() { wait = setTimeout(round, every); wait.unref?.(); },
    ludo(to, other) { return ask('ludo', { to, with: other }).then((l) => send(l, 60, 'high')).catch(() => {}); }, // a turn soon passes, so it is not kept for later
    close() { stopped = true; clearTimeout(wait); } };
}
