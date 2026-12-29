import test from 'node:test';
import assert from 'node:assert/strict';
import { checkCode, cleanCode, cleanEmail, createAccount, emailOpen, emailView, goodPassword, keepStep, passwordLogin, savedStep, sendCode, setPassword } from '../src/email-login.js';
const fail = (reason) => Object.assign(Error(reason), { reason });
const store = (t) => { const m = new Map(), old = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } });
  t.after(() => (old ? Object.defineProperty(globalThis, 'sessionStorage', old) : delete globalThis.sessionStorage)); return m; };

test('addresses, passwords and codes are checked before anything is sent', () => {
  assert.equal(cleanEmail('  Ada@Gmail.com '), 'ada@gmail.com');
  for (const bad of ['', 'ada', 'ada@', 'a b@c.com', 'ada@gmail', '<x>@a.com']) assert.throws(() => cleanEmail(bad));
  assert.throws(() => cleanEmail('ada@gmail.con'), /\.com/);
  assert.equal(goodPassword('jollof-rice-9'), 'jollof-rice-9');
  for (const bad of ['short', '12345678', 'aaaaaaaaa', 'password1', 'é'.repeat(40)]) assert.throws(() => goodPassword(bad));
  assert.throws(() => goodPassword('ada@gmail.com', 'ada@gmail.com'));
  assert.equal(cleanCode(' 123 456 '), '123456'); assert.throws(() => cleanCode('abc123')); assert.throws(() => cleanCode('123'));
});
test('signing up asks for a code, and an address already in use is told to sign in', async () => {
  assert.equal(await createAccount(async () => ({ id: 'x', identities: [{}] }), 'a@b.co', 'p'), 'code');
  assert.equal(await createAccount(async () => ({ id: 'x', identities: [] }), 'a@b.co', 'p'), 'exists');
});
test('someone who never entered their first code gets a new one; a wrong password does not', async () => {
  const calls = [], req = (why) => async (path, data) => { calls.push([path, data.type]); if (path.includes('token')) throw fail(why); return {}; };
  assert.equal(await passwordLogin(req('email_not_confirmed'), 'a@b.co', 'p'), 'code');
  assert.deepEqual(calls.at(-1), ['/auth/v1/resend', 'signup']);
  calls.length = 0; await assert.rejects(passwordLogin(req('invalid_credentials'), 'a@b.co', 'p')); assert.equal(calls.length, 1);
});
test('the inbox owner sets the password and every other sign-in is ended', async () => {
  const calls = [], req = async (path, data, token) => { calls.push([path, token]); if (path.endsWith('/user')) throw fail('same_password'); return {}; };
  await setPassword(req, { access_token: 'tok' }, 'jollof-rice-9');
  assert.deepEqual(calls, [['/auth/v1/user', 'tok'], ['/auth/v1/logout?scope=others', 'tok']]);
  await assert.rejects(setPassword(async () => { throw fail('weak_password'); }, { access_token: 't' }, 'x'));
});
test('codes go to the right place for a new account and for a forgotten password', async () => {
  const calls = [], req = async (...a) => { calls.push(a); return {}; };
  await sendCode(req, 'a@b.co', 'recovery'); await sendCode(req, 'a@b.co', 'signup'); await checkCode(req, 'a@b.co', '123456', 'recovery');
  assert.deepEqual(calls.map((c) => c[0]), ['/auth/v1/recover', '/auth/v1/resend', '/auth/v1/verify']); assert.equal(calls[2][1].type, 'recovery');
});
test('waiting for a code survives a reload for an hour, and never keeps the password', (t) => {
  const m = store(t); keepStep({ address: 'a@b.co', type: 'signup', signup: true, password: 'secret-pass' });
  assert.doesNotMatch([...m.values()].join(), /secret/);
  assert.deepEqual(savedStep(), { step: 'code', address: 'a@b.co', type: 'signup', signup: true });
  assert.equal(savedStep(Date.now() + 3600001), null);
});
test('email accounts are on for everyone; switched off, only the test address opens them', (t) => {
  store(t); assert.equal(emailOpen(''), true);
  assert.equal(emailOpen('', false), false); assert.equal(emailOpen('?email=test', false), true); assert.equal(emailOpen('', false), true);
});
test('every password screen says it is a game and not the student portal, and escapes what was typed', () => {
  const esc = (s) => String(s).replace(/</g, '&lt;').replace(/"/g, '&quot;');
  for (const step of ['up', 'in', 'new']) assert.match(emailView({ step, address: '"><b>' }, esc), /Do not use your student portal password[\s\S]*not the university/);
  for (const step of ['up', 'in', 'forgot', 'code', 'new']) assert.doesNotMatch(emailView({ step, address: '"><img>', type: 'signup' }, esc), /<img>/);
});
