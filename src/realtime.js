import { hasPerk } from './perks.js';
import { notices } from './academics.js';
// Real-time clock: the game runs on real Lagos time (UTC+1, no daylight saving).
// Day 1 is the Monday of the week you started, so game weekdays match the real calendar.
// While you are away, your character keeps living: sleeps at night, eats, bathes and goes to lectures.
import { advance, perform, ACTIONS, clamp } from './game.js';
import { lectureNow } from './campus.js';
import { logTx } from './ledger.js';
import { recordAction } from './life.js';
import { cure } from './campus-life3.js';

export function routeSeconds(elapsed, interrupted) {
  // Only planned routes can spend a long frame on already validated segments.
  // Never fast-forward a trip on return from another tab or a suspended phone.
  return Math.min(elapsed, interrupted || elapsed > 1 ? 0.1 : 0.5);
}

const LAGOS_MS = 3600 * 1000, DAY_MS = 86400 * 1000;
const lagosDayIndex = (ms) => Math.floor((ms + LAGOS_MS) / DAY_MS);
// The real Monday (as a day index) of the week containing `ms`.
export const mondayOf = (ms) => { const d = lagosDayIndex(ms); return d - ((d + 3) % 7); };
// Real minutes since the save's epoch Monday 00:00 (Lagos).
export const realAbs = (s, ms = Date.now()) => Math.floor((ms + LAGOS_MS) / 60000) - s.epochDay * 1440;
export const gameAbs = (s) => (s.day - 1) * 1440 + s.minutes;
export const lagosClock = (ms = Date.now()) => { const m = Math.floor((ms + LAGOS_MS) / 60000) % 1440; return { h: Math.floor(m / 60), m: m % 60, mins: m }; };

// A new game starts at the real time now.
export function startRealtime(s, ms = Date.now()) {
  s.realtime = true;
  s.epochDay = mondayOf(ms);
  const a = realAbs(s, ms);
  s.day = Math.floor(a / 1440) + 1; s.minutes = a % 1440;
}
// Older saves: keep their day count, but move forward to the next day with the same weekday as today
// so lectures and weekends match the real calendar. Returns the minutes that need catching up.
export function migrateRealtime(s, ms = Date.now()) {
  if (s.realtime) return 0;
  const today = lagosDayIndex(ms), wd = (today + 3) % 7; // 0 = Monday
  let day = s.day; while ((day - 1) % 7 !== wd) day++;
  if (day === s.day && lagosClock(ms).mins < s.minutes) day += 7; // never go back in time
  s.realtime = true;
  s.epochDay = today - (day - 1);
  return Math.max(0, realAbs(s, ms) - gameAbs(s));
}

// How long an action keeps you busy in real time: a tenth of its game minutes,
// at least 15 seconds and at most 15 minutes. A 2-hour lecture takes 12 real minutes.
export const taskSecs = (mins) => Math.round(clamp((mins || 0) * 6, 15, 900));

// The game clock and offline simulation still use minutes. Only live actions
// use these shorter timers, starting after the walk to the selected object.
export function actionSecs(action, s = {}) {
  if (action.bath) return 13;
  if (action.sleep) return action.mins <= 60 ? 30 : 90;
  const seconds = action.seconds ?? taskSecs(action.mins);
  return (action.read || action.study) && hasPerk(s, 'book') ? Math.round(seconds * 0.75) : seconds;
}

export function actionDuration(action, s) {
  const seconds = actionSecs(action, s);
  if (seconds < 60) return seconds + 's';
  const rest = seconds % 60;
  return Math.floor(seconds / 60) + ' min' + (rest ? ' ' + rest + 's' : '');
}

const LECTURE = ACTIONS.faculty.find((a) => a.lecture);
// Catch up `mins` of real time that passed while you were away. Needs still drop, but your character
// looks after themselves. Returns a summary of what they did.
export function catchUp(s, mins, notify = () => {}) {
  const out = { mins, slept: 0, ate: 0, spent: 0, bathed: 0, lectures: [], treated: false };
  const quiet = (m, k) => { if (/allowance|fees|NELFUND|result|strike|exam|salary|rent/i.test(m)) notify(m, k); };
  let rem = mins;
  while (rem > 0) {
    const step = Math.min(rem, 15); rem -= step;
    const h = s.minutes / 60, night = h >= 23 || h < 7, asleep = night || s.energy < 12;
    s.bladder = Math.max(s.bladder ?? 80, 40); // they used the toilet
    advance(s, step, { sleeping: asleep }, quiet);
    if (asleep) { s.energy = clamp(s.energy + 13 * (step / 60), 0, 100); out.slept += step; }
    if (s.hunger < 30) {
      if ((s.pantry || 0) > 0) { s.pantry--; s.hunger = clamp(s.hunger + 40, 0, 100); out.ate++; }
      else if (s.money >= 600) { s.money -= 600; out.spent += 600; s.hunger = clamp(s.hunger + 45, 0, 100); out.ate++; }
    }
    if (!asleep && (s.hygiene ?? 80) < 25) { s.hygiene = 85; out.bathed++; }
    // Sick while you were away: they went to the Health Centre if they could pay.
    if (s.sick && !asleep && cure(s, 'nurse').kind === 'good') out.treated = true;
    s.fun = Math.max(s.fun ?? 70, 30); s.social = Math.max(s.social ?? 60, 30); s.energy = Math.max(s.energy, 8);
    // They went to class for you, if they were on campus and the lecture had not been attended.
    const lec = !s.away && !asleep && lectureNow(s);
    if (lec && s.attended !== s.day + '-' + lec.start && s.energy > 20 && LECTURE) {
      const here = s.here; s.here = notices(s).moved[lec.start] || s.faculty;
      const r = perform(s, LECTURE, () => {}, { clock: false });
      s.here = here;
      if (r.kind !== 'bad') { out.lectures.push(lec.code); recordAction(s, LECTURE, 0, 'Lecture hall'); }
    }
  }
  if (out.spent) logTx(s, 'Food while you were away', -out.spent, 'food');
  return out;
}
export function awayText(r) {
  const h = Math.floor(r.mins / 60), m = r.mins % 60, parts = [];
  if (r.slept >= 60) parts.push(`slept ${Math.round(r.slept / 60)}h`);
  if (r.ate) parts.push(`ate ${r.ate}×${r.spent ? ` (₦${r.spent.toLocaleString('en-NG')})` : ''}`);
  if (r.bathed) parts.push('had a bath');
  if (r.treated) parts.push('got treated at the Health Centre');
  if (r.lectures.length) parts.push(`attended ${[...new Set(r.lectures)].join(', ')}`);
  return `You were away ${h ? `${h}h ` : ''}${m}m. Your character ${parts.length ? parts.join(', ') : 'chilled'}.`;
}

// ---------- Stopping an action early ----------
// An action's effects land when it starts. Stopping early takes back the share not yet done:
// gains and tiredness both shrink. Money you paid is not refunded; pay for work you did not finish is.
export const TASK_STATS = ['energy', 'hunger', 'hygiene', 'bladder', 'fun', 'social', 'knowledge'];
export function taskDelta(before, after) {
  const d = {};
  for (const k of [...TASK_STATS, 'money']) { const v = (after[k] || 0) - (before[k] || 0); if (v) d[k] = v; }
  return d;
}
export function stopTaskEarly(s, now = Date.now()) {
  const T = s.task;
  if (!T || now >= T.until) return null;
  const total = T.until - (T.start ?? now), left = clamp((T.until - now) / (total || 1), 0, 1);
  const d = T.delta || {};
  for (const k of TASK_STATS) if (d[k]) s[k] = clamp(s[k] - Math.round(d[k] * left), 0, 100);
  const money = d.money > 0 ? -Math.round(d.money * left) : 0;
  s.money += money;
  // A lecture you walk out of before halfway does not count as attended.
  const missed = T.attendedBefore !== undefined && left > 0.5;
  if (missed) s.attended = T.attendedBefore;
  s.task = null;
  return { label: T.label, kept: Math.round((1 - left) * 100), money, missed };
}
