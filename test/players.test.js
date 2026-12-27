import test from 'node:test';
import assert from 'node:assert/strict';
import { createInbox, finishSend, forgetChats, linesHtml, playersView, startSend, threadView } from '../src/players.js';
import { chatsApp, chatsClick, contacts, resetChat, writeCharacterMessage } from '../src/phone-social.js';
import { newState } from '../src/game.js';

const store = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
test('chats stay on the device, apart for each username, and can be cleared', () => {
  const s = store(), a = createInbox(s, () => 5); a.use('ada'); a.add('bola', 'Hi', false); a.add('bola', 'Hello', true); assert.equal(a.unread, 1); a.read('bola'); assert.equal(a.unread, 0);
  const again = createInbox(s); again.use('ada'); assert.deepEqual(again.log('bola').map((m) => m.text), ['Hi', 'Hello']); again.use('tunde'); assert.deepEqual(again.people(), []);
  for (let i = 0; i < 100; i++) again.add('zee', 'm' + i, true); assert.equal(again.log('zee').length, 60); for (let i = 0; i < 60; i++) again.add('p' + i, 'x', true); assert.ok(again.people().length <= 40);
  s.setItem('uniabuja-life-v1', 'save'); forgetChats(s); assert.deepEqual([...s.m.keys()], ['uniabuja-life-v1']);
});
test('what people write can never become part of the page', () => {
  const bad = '<img src=x onerror=alert(1)>', all = createInbox(store()); all.use('ada'); const line = all.add('bola', bad, false);
  for (const h of [linesHtml(esc, [line], 'bola'), playersView({ esc, head: () => '', inbox: all, near: [bad], line: '', ready: true, canUse: true }), threadView({ esc, name: bad, blocked: false, paying: true }), threadView({ esc, name: bad, blocked: true })]) assert.doesNotMatch(h, /<img/);
});
test('sending cash: leaves once, comes back only on a clear no, and survives a dropped network', async () => {
  const s = { money: 10000 }, now = () => s; assert.match(startSend(s, 'bola', 50, 't'), /between/); assert.match(startSend(s, 'bola', 1.5, 't'), /between/); assert.match(startSend(s, 'bola', 20000, 't'), /only have/); assert.equal(s.money, 10000);
  assert.equal(startSend(s, 'bola', 4000, 't1'), ''); assert.equal(s.money, 6000); assert.match(startSend(s, 'bola', 500, 't2'), /still going/);
  assert.equal((await finishSend(now, async () => { throw Error('network'); })).state, 'waiting'); assert.equal((await finishSend(now, async () => { throw Object.assign(Error(), { status: 401 }); })).state, 'waiting'); assert.equal(s.money, 6000);
  const asked = []; assert.equal((await finishSend(now, async (p) => { asked.push(p); })).state, 'sent'); assert.deepEqual(asked, [{ username: 'bola', amount: 4000, ticket: 't1' }]); assert.equal(s.money, 6000); assert.equal(s.sending, undefined); assert.equal((await finishSend(now, null)).state, 'none');
  startSend(s, 'bola', 1000, 't3'); const r = await finishSend(now, async () => { throw Object.assign(Error(), { status: 400, code: 'daily_limit' }); }); assert.equal(r.state, 'refused'); assert.match(r.msg, /100,000 a day/); assert.equal(s.money, 6000);
});
test('typed game conversations escape input, stay local and cannot farm social points', () => {
  const s = newState('Ada'), c = contacts(s)[0], social = s.social; resetChat();
  assert.match(chatsApp(s, () => ''), /data-app="players"/); chatsClick({ dataset: { chatOpen: c.name } }, s); assert.equal(writeCharacterMessage(s, '  '), false); assert.equal(writeCharacterMessage(s, 'Thank you <img>'), true);
  const html = chatsApp(s, () => ''); assert.match(html, /&lt;img&gt;/); assert.match(html, /npc-compose/); assert.equal(s.social, social); resetChat();
});
