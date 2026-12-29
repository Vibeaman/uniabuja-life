// Water in the hostels. On some days the taps upstairs are dry and everybody goes down to the tank in the yard
// with a bucket. The days come from the real calendar, so a whole hostel has the same ones. Pure (no DOM or 3D).
// The International and Postgraduate hostels always have water.
import { addRel } from './social.js';

export const YARD_HOSTELS = ['hostel-og', 'hostel-ng', 'hostel-ob', 'hostel-nb'];
export const hasYard = (id) => YARD_HOSTELS.includes(id);
export const DRY_DAYS = 2, MAX_BUCKETS = 2, RUWA = 300;
const hash = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ h >>> 13) >>> 0; };
const realDay = (s) => (s.epochDay || 0) + (s.day || 1) - 1;
// Two days in every week, picked for each hostel. Once in a while the tank downstairs finishes too.
export function waterOn(id, day) {
  if (!hasYard(id)) return { dry: false, empty: false };
  const week = Math.floor(day / 7), first = hash(`${id}:${week}`) % 7, gap = 2 + hash(`${id}:${week}:b`) % 3, at = ((day % 7) + 7) % 7;
  const dry = at === first || at === (first + gap) % 7;
  return { dry, empty: dry && hash(`${id}:${day}:tank`) % 7 === 0 };
}
export const waterNow = (s, id = s.residence) => (s.epochDay == null ? { dry: false, empty: false } : waterOn(id, realDay(s)));
export const dry = (s) => waterNow(s).dry;
export const buckets = (s) => s.buckets || 0;
// How many people are in the yard with you: the morning is madness, the afternoon is quiet.
export function crowdAt(minute, isDry) {
  if (minute < 285 || minute >= 1380) return 0;
  if (!isDry) return minute > 960 && minute < 1140 ? 3 : 2;
  return minute >= 360 && minute < 540 ? 15 : minute >= 960 && minute < 1230 ? 12 : minute < 360 ? 5 : 8;
}
const full = (s) => buckets(s) >= MAX_BUCKETS;
const here = (s) => hasYard(s.residence) && dry(s);
const FETCHED = ['Full to the top. Don’t pour it on the stairs.', 'Bucket full! Your arm will hear it tomorrow.', 'You got your water before somebody jumped the line. A small win.', 'Full bucket. Walk like a king, slowly.'];
// `only` hides an action where it makes no sense; game.js passes its own.
export function waterActions(only) {
  return [
    only(here, { label: 'Fetch a bucket of water', home: true, fetch: true, water: true, mins: 5, seconds: 1, fx: { energy: -2, social: 2 }, cond: (s) => !waterNow(s).empty && !full(s), condMsg: (s) => (waterNow(s).empty ? 'The tank has finished. Buy from the mai ruwa.' : `You already have ${MAX_BUCKETS} full buckets.`),
      run: (s) => { s.buckets = buckets(s) + 1; s.fetched = (s.fetched || 0) + 1; return { msg: `${FETCHED[s.fetched % FETCHED.length]} One bucket is one bath. (You have ${s.buckets})`, kind: 'good' }; } }),
    only(here, { label: 'Buy water from the mai ruwa', home: true, water: true, mins: 5, seconds: 1, cost: RUWA, cond: (s) => !full(s), condMsg: () => `You already have ${MAX_BUCKETS} full buckets.`, run: (s) => { s.buckets = buckets(s) + 1; return { msg: `He poured it into your bucket and smiled at your money. (You have ${s.buckets})`, kind: 'good' }; } }),
  ];
}
// A bath upstairs uses a bucket when the taps are dry.
export const canBath = (s) => !dry(s) || buckets(s) > 0;
export const useBucket = (s) => { if (!dry(s) || !buckets(s)) return ''; s.buckets -= 1; return ' That was one bucket.'; };
export const NEWS = { dry: 'No water upstairs today. The tank downstairs is running, so carry your bucket to the yard.', empty: 'No water upstairs, and the tank in the yard has finished too. The mai ruwa is selling at ₦300 a bucket.' };

// Somebody jumps the line in front of you: about one time in four.
const JUMP = ['I’m only fetching small. Small!', 'My brother was holding this space for me since morning.', 'I have a test in ten minutes. Please.', 'Ah, there was a line? I didn’t see a line.'];
export const jumpLine = (n) => JUMP[n % JUMP.length];
export function answerJump(s, id, name, rng = Math.random) {
  const up = (n) => name && addRel(s, name, n, 'Student'), fun = (n) => { s.fun = Math.max(0, Math.min(100, (s.fun ?? 60) + n)); };
  if (id === 'let') { s.social = Math.min(100, (s.social ?? 60) + 3); up(3); return { msg: '“God bless you!” They were quick. +3 Social', kind: 'good' }; }
  if (id === 'yab') { fun(6); return rng() < .7 ? (up(1), { msg: '“You jump queue like you jump lectures.” The whole line laughed and they went to the back. +6 Fun', kind: 'good' }) : (up(-2), { msg: 'The line laughed. They didn’t. +6 Fun', kind: 'warn' }); }
  if (rng() < .65) { s.clout = Math.min(100, (s.clout || 0) + 1); up(-1); return { msg: 'Everybody supported you: “Go to the back!” They went. +1 Clout', kind: 'good' }; }
  fun(-3); up(-2); return { msg: 'They shouted louder than you, and fetched anyway. −3 Fun', kind: 'warn' };
}
