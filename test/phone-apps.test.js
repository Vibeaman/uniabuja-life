import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SETS, dropCard, albumTotal, ladderOf, RUNGS } from '../src/collect.js';
import { contacts, todaysMessage, presenceOf, chatsClick, chatsApp, unreadChats, walletTop, gistClick, ladderApp, albumApp, addGramPost } from '../src/phone-social.js';

const base = () => ({ name: 'Ada Obi', day: 3, minutes: 600, money: 15000, savings: 0, deptCode: 'CSC', dept: 'Computer Science', background: 'average', rel: { Chidi: { pts: 40, seen: 1 }, Aisha: { pts: 70, seen: 1 } }, grades: [], sem: {} });
const head = (t) => `<h1>${t}</h1>`;

test('every icon the phone, album and ladder use exists', () => {
  const icons = [...SETS.flatMap((S) => [S.icon, ...S.cards.map((c) => c[2])]), ...RUNGS.map((r) => r.icon), 'chats', 'unigram', 'ladder', 'album', 'wallet', 'gist', 'house', 'idcard', 'letter', 'key', 'memo', 'receipt', 'scroll', 'mortar', 'phone', 'bank', 'money'];
  for (const i of icons) assert.ok(existsSync(new URL(`../public/icons/${i}.webp`, import.meta.url)), i);
});

test('album cards drop, duplicates stack, and a full set pays out once', () => {
  const s = base(), S = SETS.find((x) => x.id === 'town');
  assert.equal(dropCard(s, 'library', { rnd: 0.99 }), null); // unlucky roll
  assert.ok(dropCard(s, 'library', { rnd: 0 }).isNew);
  assert.equal(dropCard(s, 'library', { rnd: 0 }).isNew, false);
  assert.equal(s.album.cards.library.n, 2);
  assert.equal(dropCard(s, 'first-keke', { sure: true }).isNew, true);
  assert.equal(dropCard(s, 'first-keke', { sure: true }), null); // sure drops happen once
  const before = s.money;
  let last; for (const [id] of S.cards) last = dropCard(s, id, { rnd: 0 });
  assert.equal(last.reward, S.reward); assert.equal(s.money, before + S.reward);
  assert.equal(albumTotal(s).have, 2 + S.cards.length);
  assert.match(albumApp(s, head), /Out &amp; About|Out & About/);
});

test('ladder climbs rung by rung', () => {
  const s = base(); s.day = 1;
  assert.equal(ladderOf(s).rung.id, 'fresher');
  s.day = 3; assert.equal(ladderOf(s).rung.id, 'settled');
  s.registered = true; assert.equal(ladderOf(s).rung.id, 'registered');
  s.clout = 90; assert.equal(ladderOf(s).rung.id, 'registered'); // celeb needs the rungs below first
  assert.match(ladderApp(s, head, 'Ada Obi'), /You are here/);
});

test('chats: family, course rep and friends; replies once a day and grow friendship', () => {
  const s = base(), c = contacts(s);
  assert.ok(c[0].family); assert.ok(c[1].rep); assert.ok(c.some((x) => x.name === 'Aisha'));
  assert.ok(presenceOf('Aisha', { ...s, minutes: 2 * 60 }).label.includes('Sleeping'));
  assert.ok(unreadChats(s) >= 0);
  chatsClick({ dataset: { chatOpen: 'Aisha' } }, s);
  assert.match(chatsApp(s, head), /chat-replies/);
  const r = chatsClick({ dataset: { chatReply: 'where' } }, s, () => 'library');
  assert.equal(r.rel, 'Aisha');
  assert.equal(chatsClick({ dataset: { chatReply: 'gist' } }, s, () => null), null);
  assert.ok(s.dm.log.Aisha.length >= 2);
  void todaysMessage;
});

test('wallet shows documents you have and dashed ones you can earn', () => {
  const s = base(), h = walletTop(s, { isHostel: true, residenceName: 'Old Boys Hostel' });
  assert.match(h, /Student ID card/); assert.match(h, /Hostel allocation/);
  assert.match(h, /wl-missing[\s\S]*Course registration slip/);
  s.hideBal = true; assert.match(walletTop(s), /₦ ••••/);
});

test('posting a gist gives clout once a day', () => {
  const s = base(); s.clout = 5;
  gistClick({ dataset: { gistPost: '0' } }, s); gistClick({ dataset: { gistPost: '1' } }, s);
  assert.equal(s.clout, 6); assert.equal(s.myGists.length, 2);
  globalThis.localStorage ??= { store: {}, getItem(k) { return this.store[k] ?? null; }, setItem(k, v) { this.store[k] = v; } };
  assert.ok(addGramPost(s, 'data:image/jpeg;base64,xx', 'Library').ok);
  assert.equal(s.clout, 8);
});
