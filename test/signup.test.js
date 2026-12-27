import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STEPS, birthdayFrom, birthdayText, celebrateBirthday, lagosToday, BIRTHDAY_GIFT } from '../src/signup.js';

const student = birthday => ({ name: 'Ada', day: 3, minutes: 600, money: 100, fun: 90, social: 50, birthday });

test('a birthday needs a real day and month and never a year', () => {
  assert.equal(birthdayFrom('9', '2'), '02-09');
  assert.equal(birthdayFrom('29', '2'), '02-29');
  for (const [d, m] of [['30', '2'], ['31', '4'], ['', '5'], ['5', ''], ['0', '1'], ['1', '13']]) assert.equal(birthdayFrom(d, m), null);
  assert.equal(birthdayText('05-10'), '10 May');
  assert.equal(birthdayText(undefined), '');
});

test('the birthday gift comes once a year on the day in Lagos', () => {
  const s = student('05-10');
  assert.equal(celebrateBirthday(s, { year: 2027, month: 5, day: 9 }), null);
  assert.match(celebrateBirthday(s, { year: 2027, month: 5, day: 10 }), /Happy birthday, Ada/);
  assert.equal(celebrateBirthday(s, { year: 2027, month: 5, day: 10 }), null);
  assert.equal(s.money, 100 + BIRTHDAY_GIFT);
  assert.equal(s.fun, 100);
  assert.ok(celebrateBirthday(s, { year: 2028, month: 5, day: 10 }));
  assert.equal(celebrateBirthday(student(undefined), { year: 2027, month: 5, day: 10 }), null);
  assert.ok(celebrateBirthday(student('02-29'), { year: 2027, month: 2, day: 28 }));
  assert.equal(celebrateBirthday(student('02-29'), { year: 2028, month: 2, day: 28 }), null);
  assert.deepEqual(lagosToday(Date.UTC(2026, 11, 31, 23, 30)), { year: 2027, month: 1, day: 1 });
});

test('the student form stays closed until the account step is done and has one section per later step', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<form[^>]*id="intro-form"[^>]* hidden>/);
  assert.deepEqual([...html.matchAll(/data-step="(\d)"/g)].map(m => +m[1]), STEPS.slice(1).map((_, i) => i + 1));
});

test('signing up goes from username to the student, with no profile page in between', async t => {
  const { mountWallet, completeLink } = await import('../src/player-wallet.js?signup');
  t.mock.method(globalThis, 'FormData', function (form) { return new Map(Object.entries(form.fields)); });
  const root = { innerHTML: '', querySelector: () => ({}), querySelectorAll: () => [] };
  let username = null, created = 0;
  const open = () => mountWallet({ querySelector: () => root }, String, async (path, data) => {
    if (data.operation === 'register') username = data.username;
    return { username, balance: 5000, history: [] };
  }, undefined, { signup: true, finish: () => { created++; } });
  let close = open();
  const submit = (op, fields) => root.onsubmit({ preventDefault() {}, target: { dataset: { do: op }, fields } });
  assert.match(root.innerHTML, /STEP 1 OF 6/);
  assert.doesNotMatch(root.innerHTML, /email|team/i);
  close();
  const proof = new Map([['uniabuja:link-proof', JSON.stringify({ verifier: 'v', time: Date.now() })]]);
  await completeLink('code', { getItem: k => proof.get(k) ?? null, removeItem: k => proof.delete(k) }, async () => ({ access_token: 'a', user: { id: 'one' } }));
  close = open(); await new Promise(done => setImmediate(done));
  assert.match(root.innerHTML, /Choose your username/);
  assert.equal(created, 0);
  await submit('register', { username: '@ada' });
  assert.equal(created, 1);
  close();
});
