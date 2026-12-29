// Email and password accounts: the screens and the calls. Google stays the first choice.
// `request(path, data, token)` talks to Supabase. A password is only ever held in memory.

// The switch for email accounts. Turned off, players see Google only and ?email=test still opens it for us.
export const EMAIL_LIVE = true;
const TEST_KEY = 'uniabuja:email-test', STEP_KEY = 'uniabuja:email-step', HOUR = 3600000;
const visit = () => { try { return globalThis.sessionStorage || null; } catch { return null; } };
export function emailOpen(search = globalThis.location?.search || '', live = EMAIL_LIVE) {
  if (live) return true;
  try { if (/[?&]email=test\b/.test(search)) visit()?.setItem(TEST_KEY, '1'); return visit()?.getItem(TEST_KEY) === '1'; } catch { return false; }
}

export function cleanEmail(raw) {
  const v = String(raw || '').trim().toLowerCase();
  if (v.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/.test(v)) throw Error('Check your email address.');
  if (/\.con$/.test(v)) throw Error('Your email ends in .con. Did you mean .com?');
  return v;
}
export function goodPassword(raw, email = '') {
  const v = String(raw || '');
  if (v.length < 8) throw Error('Use a password with at least 8 characters.');
  if (new TextEncoder().encode(v).length > 72) throw Error('That password is too long. Use 72 characters or fewer.');
  if (/^(.)\1+$/.test(v) || /^(12345678|password|uniabuja)\d*$/i.test(v) || v.toLowerCase() === email) throw Error('That password is too easy to guess. Try another.');
  return v;
}
export function cleanCode(raw) {
  const v = String(raw || '').replace(/\s/g, '');
  if (!/^\d{6,10}$/.test(v)) throw Error('Enter the code from the email. It is numbers only.');
  return v;
}

// Waiting for a code survives the phone reloading the page while you are in your mail app.
export function keepStep(mail) { try { visit()?.setItem(STEP_KEY, JSON.stringify({ address: mail.address, type: mail.type, signup: !!mail.signup, time: Date.now() })); } catch { /* storage blocked */ } }
export function dropStep() { try { visit()?.removeItem(STEP_KEY); } catch { /* storage blocked */ } }
export function savedStep(now = Date.now()) {
  try { const s = JSON.parse(visit()?.getItem(STEP_KEY) || 'null'); return s?.address && now - s.time < HOUR ? { step: 'code', address: s.address, type: s.type === 'recovery' ? 'recovery' : 'signup', signup: !!s.signup } : null; } catch { return null; }
}

// Supabase's reasons, in our words.
export const EMAIL_ERRORS = {
  invalid_credentials: 'That email and password do not match. If you joined with Google, use Google or tap “Forgot password?”.',
  otp_expired: 'That code is wrong or too old. Check it, or ask for a new one.',
  weak_password: 'That password is too easy to guess. Try another.',
  email_address_invalid: 'That email address cannot be used. Try another.',
  over_email_send_rate_limit: 'Wait a minute before asking for another code. If it still fails, use Google or try again later.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
  signup_disabled: 'New email accounts are closed right now. Use Google.', email_provider_disabled: 'Email sign-in is closed right now. Use Google.',
  user_banned: 'This account cannot sign in. Email uniabujalife@gmail.com.',
};

// ---------- calls ----------
// Answers 'code' (check your email) or 'exists' (this address already has an account).
export async function createAccount(request, email, password) {
  const r = await request('/auth/v1/signup', { email, password }), ids = r?.user?.identities ?? r?.identities;
  return Array.isArray(ids) && !ids.length ? 'exists' : 'code';
}
// Answers a session, or 'code' for someone who never entered their first code.
export async function passwordLogin(request, email, password) {
  try { return await request('/auth/v1/token?grant_type=password', { email, password }); }
  catch (e) { if (e.reason !== 'email_not_confirmed') throw e; await sendCode(request, email, 'signup'); return 'code'; }
}
export const sendCode = (request, email, type) => (type === 'recovery' ? request('/auth/v1/recover', { email }) : request('/auth/v1/resend', { type: 'signup', email }));
export const checkCode = (request, email, token, type) => request('/auth/v1/verify', { type, email, token });
// The person holding the inbox sets the password. Anyone who signed up with this address before them is locked out.
export async function setPassword(request, fresh, password) {
  try { await request('/auth/v1/user', { password }, fresh.access_token); } catch (e) { if (e.reason !== 'same_password') throw e; }
  try { await request('/auth/v1/logout?scope=others', {}, fresh.access_token); } catch { /* the new password already protects the account */ }
}

// ---------- screens ----------
const pass = (label, auto) => `<label>${label}<span class="mail-pass"><input name="password" type="password" autocomplete="${auto}" autocapitalize="none" spellcheck="false" required minlength="${auto === 'new-password' ? 8 : 1}" maxlength="72"><button type="button" class="quiet" data-peek aria-label="Show password">Show</button></span></label>`;
const mailBox = (esc, v) => `<label>Email<input name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="254" placeholder="you@example.com" value="${esc(v || '')}"></label>`;
const quiet = (op, label) => `<button type="button" class="quiet" data-do="${op}">${label}</button>`;
const NOT_PORTAL = '<small><b>Do not use your student portal password.</b> This is a game by Vibeaman, not the university.</small>';
export function emailView(mail, esc) {
  const card = (title, body) => `<article class="campus-welcome mail-login"><span>🎓 UNIABUJA LIFE GAME</span><strong>${title}</strong>${body}</article>`;
  if (mail.step === 'up') return card('Create your game account', `<form data-do="mail-create">${mailBox(esc, mail.address)}${pass('Make a new password', 'new-password')}<small>At least 8 characters.</small>${NOT_PORTAL}<button>Create account</button></form>${quiet('mail-in', 'I already have an account')}${quiet('mail-back', 'Back')}`);
  if (mail.step === 'in') return card('Sign in with email', `<form data-do="mail-login">${mailBox(esc, mail.address)}${pass('Game password', 'current-password')}${NOT_PORTAL}<button>Sign in</button></form>${quiet('mail-forgot', 'Forgot password?')}${quiet('mail-up', 'Create a new account')}${quiet('mail-back', 'Back')}`);
  if (mail.step === 'forgot') return card('Reset your password', `<p>We will email you a code. It also works if you joined with Google and now want a password.</p><form data-do="mail-reset">${mailBox(esc, mail.address)}<button>Email me a code</button></form>${quiet('mail-in', 'Back to sign in')}`);
  if (mail.step === 'code') return card('Check your email', `<p>${mail.type === 'recovery' ? 'If this address has an account, we sent a code to' : 'We sent a code to'} <b>${esc(mail.address)}</b>. It can take a minute. Look in Spam too.</p><form data-do="mail-code"><label>Code<input name="code" inputmode="numeric" autocomplete="one-time-code" required maxlength="12" placeholder="123456"></label><button>Continue</button></form>${quiet('mail-resend', 'Send a new code')}${quiet('mail-back', 'Use another way to sign in')}`);
  return card('Choose your password', `<form data-do="mail-password"><input class="mail-user" type="text" name="username" autocomplete="username" value="${esc(mail.address)}" readonly tabindex="-1" aria-hidden="true">${pass('New password', 'new-password')}<small>At least 8 characters.</small>${NOT_PORTAL}<button>Save and continue</button></form>`);
}
