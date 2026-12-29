// The sign-up steps after the player account: who you are, your look, course, personality, ID card.
import { logTx } from './ledger.js';

// The account itself is step 1, in the account dialog.
export const STEPS = ['Account', 'About you', 'Your look', 'Your course', 'Personality', 'Your ID card'];
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const daysIn = month => new Date(Date.UTC(2024, month, 0)).getUTCDate(); // 2024 keeps 29 February
export const BIRTHDAY_GIFT = 5000;

// 'MM-DD', or null when it is left blank. No year is asked for or stored.
export function birthdayFrom(day, month) {
  const d = Number(day), m = Number(month);
  if (!Number.isInteger(d) || !Number.isInteger(m) || m < 1 || m > 12 || d < 1 || d > daysIn(m)) return null;
  return String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
export function birthdayText(birthday) {
  const [m, d] = (birthday || '').split('-').map(Number);
  return m && d ? d + ' ' + MONTHS[m - 1] : '';
}

// Lagos stays on UTC+1 all year.
export function lagosToday(now = Date.now()) {
  const t = new Date(now + 3600000);
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}
// Once per real birthday. 29 February is celebrated on the 28th in ordinary years.
export function celebrateBirthday(s, today = lagosToday()) {
  if (!s.birthday || s.birthdayYear === today.year) return null;
  const leap = new Date(Date.UTC(today.year, 1, 29)).getUTCMonth() === 1;
  const date = s.birthday === '02-29' && !leap ? '02-28' : s.birthday;
  if (date !== birthdayFrom(today.day, today.month)) return null;
  s.birthdayYear = today.year;
  s.money += BIRTHDAY_GIFT;
  logTx(s, 'Birthday gifts', BIRTHDAY_GIFT, 'income');
  s.fun = Math.min(100, s.fun + 25);
  s.social = Math.min(100, s.social + 15);
  return `🎂 Happy birthday, ${s.name}! Friends and family sent ₦${BIRTHDAY_GIFT.toLocaleString('en-NG')}. Buy yourself something nice.`;
}

// Walks through the sections of `form`. `check(step)` returns what is still missing, or ''.
// `skips()` says which steps the story at the gate has already answered.
export function createSteps(form, { check, enter, leave, skips = () => [] }) {
  const sections = [...form.querySelectorAll('[data-step]')];
  const find = id => form.querySelector('#' + id);
  const first = 1, last = STEPS.length - 1;
  let step = first;
  find('sg-bars').innerHTML = STEPS.map(() => '<i></i>').join('');
  function refresh() {
    const missing = check(step), next = find('sg-next');
    next.disabled = Boolean(missing);
    next.textContent = missing || 'Next';
  }
  const open = (n, by) => { while (skips().includes(n) && n > first && n < last) n += by; return n; };
  function show(to, focus = true, by = 1) {
    step = open(Math.max(first, Math.min(last, to)), by);
    for (const s of sections) s.hidden = Number(s.dataset.step) !== step;
    const out = skips(), asked = STEPS.map((_, i) => i).filter((i) => !out.includes(i));
    [...find('sg-bars').children].forEach((bar, i) => { bar.hidden = out.includes(i); bar.classList.toggle('lit', i <= step); });
    find('sg-count').textContent = `${asked.indexOf(step) + 1} of ${asked.length}`;
    find('sg-next').hidden = step === last;
    enter(step);
    refresh();
    if (focus) {
      form.scrollIntoView({ block: 'start' });
      sections.find(s => !s.hidden)?.querySelector('h2')?.focus({ preventScroll: true });
    }
  }
  const next = () => { if (!check(step) && step < last) show(step + 1); };
  find('sg-next').onclick = next;
  find('sg-back').onclick = () => { if (step === first) leave(); else show(step - 1, true, -1); };
  return { show, next, refresh, get step() { return step; } };
}
