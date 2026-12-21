import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { chatHandler, memoryStore, redisStore } from '../server/chat.mjs';
import { chatsApp, chatsClick, contacts, resetChat, writeCharacterMessage } from '../src/phone-social.js';
import { newState } from '../src/game.js';

async function client(t, store = memoryStore()) {
  const server = createServer(chatHandler(store));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return async (guest, action, room, text, headers = {}) => {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify({ guest, action, room, text })
    });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    return { status: res.status, ...await res.json() };
  };
}
const a = 'a'.repeat(32), b = 'b'.repeat(32);
test('two players send and receive, with room-specific identities and no cross-room history', async t => {
  const post = await client(t);
  const first = await post(a, 'create');
  assert.equal(first.status, 200);
  const second = await post(b, 'join', first.room);
  assert.equal(second.online, 2);
  assert.notEqual(first.me, second.me);
  await post(a, 'send', first.room, '  Meet at the library 📚  ');
  const reply = await post(b, 'send', first.room, 'On my way!');
  assert.equal(reply.messages[0].text, 'Meet at the library 📚');
  assert.equal(reply.messages[0].from, first.me);
  assert.deepEqual((await post(a, 'poll', first.room)).messages, reply.messages);
  assert.ok(!JSON.stringify(reply).includes(a));
  const other = await post(a, 'create');
  assert.notEqual(other.me, first.me);
  assert.deepEqual(other.messages, []);
  assert.equal((await post(b, 'join', '0'.repeat(32))).status, 404);
});
test('reject invalid posts and cross-site requests, limit rapid sends', async t => {
  const post = await client(t);
  const { room } = await post(a, 'create');
  for (const text of [' ', 'x'.repeat(281), 'a\nb', 9]) {
    assert.equal((await post(a, 'send', room, text)).status, 400);
  }
  assert.equal((await post(b, 'join', room, null, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await post('invalid', 'poll', room)).status, 400);
  for (let i = 0; i < 40; i++) assert.equal((await post(a, 'send', room, 'Hello')).status, 200);
  assert.equal((await post(a, 'send', room, 'Hello')).status, 429);
});
test('presence goes idle, history is bounded and a day-old invite stops working', () => {
  const store = memoryStore();
  store.visit('one', true, 0, a);
  for (let i = 1; i <= 60; i++) store.visit('one', false, i, b, { text: String(i) });
  const data = store.visit('one', false, 20100, b);
  assert.equal(data.online, 1);
  assert.equal(data.messages.length, 50);
  assert.equal(data.messages[0].text, '11');
  assert.throws(() => store.visit('one', false, 86400000, b), /expired/);
});
test('missing hosted storage never pretends to deliver', async t => {
  assert.equal((await (await client(t, redisStore()))(a, 'create')).status, 503);
});
test('typed game conversations escape input, stay local and cannot farm social points', () => {
  const s = newState('Ada'), c = contacts(s)[0], social = s.social;
  resetChat();
  assert.match(chatsApp(s, () => ''), /data-app="players"/);
  chatsClick({ dataset: { chatOpen: c.name } }, s);
  assert.equal(writeCharacterMessage(s, '  '), false);
  assert.equal(writeCharacterMessage(s, 'Thank you <img>'), true);
  assert.equal(writeCharacterMessage(s, 'How are you?'), true);
  const html = chatsApp(s, () => '');
  assert.match(html, /&lt;img&gt;/);
  assert.match(html, /npc-compose/);
  assert.equal(s.social, social);
  resetChat();
});
