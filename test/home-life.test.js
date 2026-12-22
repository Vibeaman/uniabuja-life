import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, mood } from '../src/game.js';
import { logTx, TX_KEEP } from '../src/ledger.js';
import { callHome } from '../src/rescue.js';
import { familyAction, familyApp, syncBook, memoryApp } from '../src/home-life.js';

const student = () => ({ ...newState('Ada'), money: 500, background: 'regular' });
const reload = s => JSON.parse(JSON.stringify(s));
const esc = x => String(x).replaceAll('<', '&lt;');

test('calls and news are once per contact and day, survive reloads and ignore stale actions', () => {
  const s = student();
  assert.ok(familyAction(s, '1:call:0'));
  assert.ok(familyAction(s, '1:call:1'));
  assert.equal(s.social, 70);
  assert.ok(familyAction(s, '1:news:cold'));
  const copy = reload(s);
  assert.equal(familyAction(copy, '1:call:0'), false);
  assert.equal(familyAction(copy, '1:news:kind'), false);
  assert.deepEqual(copy.family.bonds, [50,50]);
  copy.day++;
  assert.equal(familyAction(copy, '1:request:food'), false);
  assert.ok(familyAction(copy, '2:news:kind'));
  assert.deepEqual(copy.family.bonds, [54,54]);
});

test('guardian and parent households give the right support, shared both ways with OPay', () => {
  for (const [background, amount, contact] of [['regular',2000,'Mum'],['bigman',5000,'Mummy'],['scholar',2000,'Aunty'],['hustler',1500,'Uncle']]) {
    for (const reason of ['food','fees','upkeep']) {
      const s = { ...student(), background };
      assert.match(familyApp(s, esc), new RegExp(contact));
      if (['scholar','hustler'].includes(background)) assert.equal(familyAction(s, '1:call:1'), false);
      assert.ok(familyAction(s, '1:request:' + reason));
      assert.equal(s.money, 500 + amount);
      assert.equal(s.tx.length, 1);
      assert.equal(s.tx[0].cat, 'family');
      assert.equal(s.fees, undefined);
      s.money = 0;
      s.day = 7;
      assert.equal(callHome(s).ok, false);
      s.day = 8;
      assert.ok(callHome(s).ok);
      s.money = 0;
      familyAction(s, '8:request:fees');
      assert.equal(s.money, 0);
      assert.equal(s.tx.length, 2);
    }
  }
});

test('support respects the balance limit and rejects unknown requests', () => {
  const s = { ...student(), money: 1000 };
  assert.equal(familyAction(s, '1:request:constructor'), false);
  familyAction(s, '1:request:food');
  assert.equal(s.money, 1000);
  assert.equal(s.sosDay, undefined);
  s.money--;
  familyAction(s, '1:request:fees');
  assert.equal(s.money, 2999);
});

test('eight dated memories keep their original mood through breakup, falling friendship and reload', () => {
  const s = student();
  assert.equal(syncBook(s).length, 1);
  const m = mood(s);
  s.day++;
  Object.assign(s, { rel: { Sam: {pts:30} }, partner:'Sam', grades:[{day:2,grade:'F',score:38}],
    biz:{pos:{since:2}}, sug:{wasPresident:true}, graduated:2, energy:1 });
  logTx(s,'Shift pay',100000,'hustle');
  assert.equal(syncBook(s).length, 7);
  assert.equal(s.memoryBook.entries[0].feeling, m.emoji + ' ' + m.label);
  assert.equal(s.memoryBook.entries[1].feeling, '😴 Tired');
  s.partner = null;
  s.rel.Sam.pts = 0;
  const copy = reload(s);
  assert.deepEqual(syncBook(copy), []);
  assert.equal(copy.memoryBook.entries.length, 8);
  assert.match(memoryApp(copy, esc), /8 \/ 8/);
});

test('older saves recover only known facts without guessed dates, feelings or injected markup', () => {
  const s = { ...student(), name:'<img>', day:14, grades:[{day:5,grade:'F',score:24}], money:120000 };
  syncBook(s,true);
  assert.deepEqual(s.memoryBook.entries.map(e=>e.day), [null,5]);
  assert.ok(s.memoryBook.entries.every(e=>!e.feeling && !e.time));
  s.partner = '<script>';
  syncBook(s);
  assert.doesNotMatch(memoryApp(s,esc), /<script>|<img>/);
  assert.equal(s.memoryBook.earned,0);
});

test('earnings survive ledger rollover and partial cancellation without counting transfers or loans', () => {
  const s = student();
  logTx(s,'Loan',120000,'loan');
  logTx(s,'Home',5000,'family');
  logTx(s,'Work',99000,'hustle');
  syncBook(s,true);
  for (let i=0;i<TX_KEEP;i++) logTx(s,'Lunch',-100);
  logTx(s,'Gig',1500,'hustle');
  assert.deepEqual(syncBook(s,false,true), []);
  s.task = {delta:{money:1500}};
  assert.deepEqual(syncBook(s), []);
  s.task = null;
  logTx(s,'Gig (stopped early)',-600,'hustle');
  logTx(s,'Borrow (stopped early)',-300);
  assert.deepEqual(syncBook(s), []);
  assert.equal(s.memoryBook.earned,99900);
  logTx(s,'Business payout',100,'hustle');
  assert.equal(syncBook(s).length,1);
  assert.deepEqual(syncBook(reload(s)), []);
});
