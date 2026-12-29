// The neighbour who plays loud music at night. You hear it through the wall, and what you do about it is
// remembered. About two nights a week, worked out from the date, so it is the same each time you look.
// Pure (no DOM or 3D); the sound itself is in audio.js.
import { STUDENTS, isStudent } from './students.js';
import { HOSTEL_GENDER } from './wardrobe.js';
import { mark } from './student-life.js';

const hash = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ h >>> 13) >>> 0; };
const clamp = (v) => Math.max(0, Math.min(100, v));
const EARLY = 360; // before 6 AM it is still last night
export const nightOf = (s) => (s.epochDay || 0) + (s.day || 1) - ((s.minutes || 0) < EARLY ? 2 : 1);
const QUIET = ['Aisha', 'Ibrahim', 'Zainab', 'Sani', 'Hauwa'];
// Tonight's music, whether or not it has started: who plays it, what, and from when to when (in minutes, past midnight counts on).
export function tonight(s, night = nightOf(s)) {
  const k = `${s.residence}:${night}`; if (s.epochDay == null || hash(k + ':noise') % 7 > 1) return null;
  const g = HOSTEL_GENDER[s.residence], from = STUDENTS.filter((m) => m.home === s.residence && !QUIET.includes(m.name));
  const loud = from[hash(k + ':who') % (from.length || 1)], start = 1320 + hash(k + ':at') % 50;
  return { night, who: loud?.name || (g ? 'Room 103' : 'Your neighbour'), style: ['amapiano', 'afrobeats', 'highlife'][hash(k + ':style') % 3], start, end: start + 130 + hash(k + ':end') % 60 };
}
const saved = (s, night) => (s.noise?.night === night ? s.noise : (s.noise = { night, level: 1, done: '' }));
// What is playing now, or nothing. A power cut kills it at once.
export function musicNow(s, power = true) {
  const T = tonight(s); if (!T || !power) return null;
  const m = (s.minutes || 0) < EARLY ? s.minutes + 1440 : s.minutes; if (m < T.start || m >= T.end) return null;
  const N = saved(s, T.night); return N.level > 0 ? { ...T, level: N.level, done: N.done } : null;
}
// How loud and how muffled it is where you stand: `d` metres from their door, or null in your own room.
export function through({ inside = false, corridor = null, floor = 1 }, level = 1) {
  if (inside) return { level: level * .95, cut: 9000 };
  if (corridor != null) { const near = Math.max(0, 1 - corridor / 15); return { level: level * (.3 + .55 * near), cut: 260 + 1900 * near * near }; }
  return { level: level * (floor ? .55 : .22), cut: floor ? 230 : 170 };
}
export const NOISE_ACTS = (s, hostel) => {
  const tried = s.noise?.tried || [];
  return [{ id: 'beg', label: '🙏 Beg them to reduce it', off: tried.includes('beg') }, { id: 'shout', label: '😤 Shout from your room', off: tried.includes('shout') },
    ...(hostel ? [{ id: 'report', label: '👮🏾 Report to the porter', small: 'It stops, but they will know' }] : [{ id: 'report', label: '👴🏾 Call the landlord', small: 'It stops, but they will know' }]),
    { id: 'join', label: '💃 Join them', small: '+Fun, +Social, −Energy', off: tried.includes('join') }];
};
const LINES = { beg: ['“Sorry sorry! We’ve reduced it.” You can still feel the bass.', '“Okay o, let’s sleep.” It stopped. Just like that.', '“One more song!” It has been one more song since 2019.'], shout: ['Silence. Somebody whispered “ah”. Then everybody slept.', 'They heard you. They INCREASED it.'], join: ['You went to shout at them. You are now teaching them a dance.', 'Somebody gave you a drink and the aux. Dangerous.'] };
export function noiseAct(s, id, rng = Math.random) {
  const T = tonight(s); if (!T) return null; const N = saved(s, T.night), known = isStudent(T.who); (N.tried ??= []).push(id);
  if (id === 'beg') { const r = rng(); if (r < .5) { N.level = .45; return { msg: LINES.beg[0], kind: 'good' }; } if (r < .75) { N.level = 0; return { msg: LINES.beg[1], kind: 'good' }; } return { msg: LINES.beg[2], kind: 'warn' }; }
  if (id === 'shout') { if (rng() < .5) { N.level = 0; if (known) mark(s, T.who, null, -2); return { msg: LINES.shout[0], kind: 'good' }; } N.level = 1.25; if (known) mark(s, T.who, null, -3); return { msg: LINES.shout[1], kind: 'bad' }; }
  if (id === 'report') { N.level = 0; if (known) mark(s, T.who, 'reported', -9); return { msg: `The music stopped. ${known ? T.who + ' knows it was you.' : 'They know it was you.'}`, kind: 'warn' }; }
  s.fun = clamp((s.fun ?? 60) + 18); s.social = clamp((s.social ?? 60) + 10); s.energy = clamp((s.energy ?? 60) - 12); N.done = 'joined'; N.party = Date.now() + 25000; if (known) mark(s, T.who, 'danced', 8);
  return { msg: `${LINES.join[Math.floor(rng() * 2)]} +18 Fun, +10 Social, −12 Energy`, kind: 'good', joined: true };
}
export const partying = (s) => (s.noise?.party || 0) > Date.now();
// Sleeping through it: worse the louder it is. Earplugs help.
export const sleepLoss = (s, power = true) => { const m = musicNow(s, power); return m && !s.gear?.earplugs ? Math.min(.5, .4 * m.level) : 0; };
