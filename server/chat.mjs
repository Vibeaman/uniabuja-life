// The invite is a bearer secret. No game saves, account names, or coordinates
// are sent. Guest IDs are scoped to a room and derived from a browser secret.
import { createHash, randomBytes } from 'node:crypto';
const hash = value => createHash('sha256').update(value).digest('hex');
const DAY = 86400, ACTIVE = 20000;
const reject = (status, message) => { throw Object.assign(new Error(message), { status }); };

export function memoryStore() {
  const rooms = new Map(), rates = new Map();
  return {
    limit(key, now) {
      for (const [id, r] of rates) if (r.until <= now) rates.delete(id);
      if (!rates.has(key)) rates.set(key, { until: now + 60000, count: 0 });
      return ++rates.get(key).count;
    },
    visit(key, create, now, id, message) {
      for (const [id, room] of rooms) if (room.until <= now) rooms.delete(id);
      if (create) rooms.set(key, { until: now + DAY * 1000, users: new Map(), messages: [] });
      const room = rooms.get(key);
      if (!room) reject(404, 'Room not found or invite expired.');
      room.users.set(id, now);
      for (const [user, time] of room.users) if (time <= now - ACTIVE) room.users.delete(user);
      if (message) room.messages = [...room.messages, message].slice(-50);
      return { messages: room.messages, online: room.users.size };
    }
  };
}

// Shared storage for stateless function instances. Never fall back to separate
// per-instance inboxes in production.
export function redisStore(url, token) {
  async function pipeline(commands) {
    if (!url || !token) reject(503, 'Player chat is not connected yet.');
    const res = await fetch(url.replace(/\/$/, '') + '/pipeline', {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands), signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) throw Error('Chat storage unavailable');
    const rows = await res.json();
    if (rows.length !== commands.length || rows.some(row => row.error)) throw Error('Chat storage error');
    return rows.map(row => row.result);
  }
  return {
    async limit(key) {
      return (await pipeline([['INCR', key], ['EXPIRE', key, 60, 'NX']]))[0];
    },
    async visit(key, create, now, id, message) {
      const end = Math.floor(now / 1000) + DAY;
      const [expiry] = await pipeline([create ? ['SET', key, end, 'EX', DAY, 'NX'] : ['GET', key]]);
      if (!expiry) reject(404, 'Room not found or invite expired.');
      const until = create ? end : Number(expiry);
      const log = key + ':log', users = key + ':users';
      const results = await pipeline([
        ...(message ? [['RPUSH', log, JSON.stringify(message)], ['LTRIM', log, -50, -1], ['EXPIREAT', log, until]] : []),
        ['ZADD', users, now, id], ['ZREMRANGEBYSCORE', users, '-inf', now - ACTIVE],
        ['EXPIREAT', users, until], ['ZCARD', users], ['LRANGE', log, -50, -1]
      ]);
      return { online: results.at(-2), messages: results.at(-1).map(m => JSON.parse(m)) };
    }
  };
}

export function chatHandler(store) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    try {
      if (req.method !== 'POST') reject(405, 'Use POST.');
      if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) reject(415, 'JSON required.');
      if (req.headers['sec-fetch-site'] === 'cross-site') reject(403, 'Open Chats in the game.');
      let input = req.body;
      if (input === undefined) {
        let raw = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 4096) reject(413, 'Message too large.');
        }
        try { input = JSON.parse(raw); } catch { reject(400, 'Invalid request.'); }
      }
      const { action, guest, room, text } = input || {};
      if (!['create','join','poll','send'].includes(action) || typeof guest !== 'string' || !/^[a-f0-9]{32}$/.test(guest)) reject(400, 'Invalid chat request.');
      const create = action === 'create', send = action === 'send';
      const code = create ? randomBytes(16).toString('hex') : room;
      if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) reject(400, 'Check the invitation code.');
      if (send && (typeof text !== 'string' || !text.trim() || text.length > 280 || /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(text))) reject(400, 'Write 1–280 characters on one line.');
      const now = Date.now();
      const ip = (process.env.VERCEL && req.headers['x-vercel-forwarded-for']) || req.socket.remoteAddress;
      const bucket = create ? 'create' : send ? 'send' : 'read';
      if (await store.limit('ua:rate:' + bucket + ':' + hash(String(ip)).slice(0,24), now) > (create ? 8 : send ? 40 : 240)) reject(429, 'Slow down and try again in a minute.');
      const id = hash(code + guest).slice(0,12);
      const message = send ? { id: randomBytes(12).toString('hex'), from: id, text: text.trim(), time: now } : null;
      const data = await store.visit('ua:room:' + hash(code), create, now, id, message);
      res.end(JSON.stringify({ ...data, room: code, me: id }));
    } catch (err) {
      const expected = [400,403,404,405,413,415,429,503].includes(err.status);
      res.statusCode = expected ? err.status : 503;
      res.end(JSON.stringify({ error: expected ? err.message : 'Cannot connect to chat. Try again.' }));
    }
  };
}
