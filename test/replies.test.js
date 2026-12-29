import test from 'node:test';
import assert from 'node:assert/strict';
import { barHtml, pulling, quoteHtml } from '../src/replies.js';
import { createInbox, linesHtml } from '../src/players.js';
import { createTalk, linesView } from '../src/campus-chat.js';
import { mailbox } from '../src/mail.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

test('a sideways pull replies, a scroll does not', () => {
  assert.equal(pulling(4, 3), null); assert.equal(pulling(30, 5), true);
  assert.equal(pulling(10, 40), false); assert.equal(pulling(-40, 2), false);
});
test('a quote is escaped, and a deleted message shows no words', () => {
  const q = quoteHtml(esc, { id: 4, who: 'ada', text: '<img src=x>' }); assert.match(q, /data-jump="4"/); assert.doesNotMatch(q, /<img/);
  assert.match(quoteHtml(esc, { id: 4 }), /no longer there/); assert.equal(quoteHtml(esc, null), ''); assert.equal(barHtml(esc, null), '');
  assert.doesNotMatch(barHtml(esc, { who: '@ada', text: '<b>' }), /<b><\/small>/);
});
test('chats show the quote and offer Reply', () => {
  const m = { id: 9, who: 'ada', text: 'Me', at: 1, mine: false, re: { id: 4, who: 'tunde', text: 'Who?', mine: true } };
  const h = linesView(esc, [m], { id: 9 }, ''); assert.match(h, /data-line="9"/); assert.match(h, /data-reply="9"/); assert.match(h, /You<\/b>/);
  const p = linesHtml(esc, [{ id: '7', text: 'Hi', at: 1, mine: 0, re: { id: '3', text: 'Yo', mine: false } }], 'bola', '7'); assert.match(p, /@bola/); assert.match(p, /data-reply="7"/);
});
test('a quoted message that was deleted loses its words on screen', async () => {
  const answers = [{ ids: [1, 2], lines: [{ id: 1, who: 'a', text: 'one', at: 1 }, { id: 2, who: 'b', text: 'two', at: 2, re: { id: 1, who: 'a', text: 'one' } }] }, { ids: [2], lines: [] }];
  const talk = createTalk({ call: async () => answers.shift(), self: () => ({ id: 'x', state: {}, dept: 'CSC' }) });
  await talk.room('all'); assert.equal(talk.lines('all')[1].re.text, 'one');
  await talk.room('all'); assert.equal(talk.lines('all').length, 1); assert.equal(talk.lines('all')[0].re.text, undefined);
});
test('a private reply keeps its quote, and still goes before the database knows about replies', async () => {
  for (const old of [false, true]) {
    const inbox = createInbox({ getItem: () => null, setItem() {} }), sent = []; inbox.use('ada'); let legacy = 0;
    const mail = mailbox({ inbox, player: () => 'ada', apply() {}, notify() {}, received() {}, prefs: () => ({ blocked_names: [] }), legacy: async () => { legacy++; return 'away'; },
      call: async (p) => { sent.push(p); if (p.reply_to && old) throw Object.assign(Error('no'), { missing: true, status: 404 }); return { id: '5', ticket: 't', who: 'bola', mine: true, text: 'Yes', at: 5, re: p.reply_to ? { id: '3', text: 'Come?', mine: false } : null }; } });
    inbox.add('bola', 'Yes', true, '', { ticket: 't', pending: true, re: { id: '3', text: 'Come?' } });
    assert.equal(await mail.send('bola', 'Yes', 't', '3'), ''); assert.equal(legacy, 0);
    assert.equal(!!inbox.log('bola')[0].re, !old); assert.equal(sent.length, old ? 2 : 1);
  }
});
