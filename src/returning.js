// When you come back, your student is in the middle of ordinary life: asleep at night, in class during a
// lecture, eating at mealtimes, studying, playing ball or gisting. This only sets the scene. What they
// did while you were away has already been worked out (realtime.js), so nothing here costs or earns.
import { ACTIONS } from './game.js';
import { openVenue, campusDay } from './campus-day.js';

export const AWAY_ENOUGH = 5; // minutes
const find = (key, re) => ACTIONS[key]?.find((a) => re.test(a.label));
const pick = (list, s) => list[Math.abs(Math.imul(s.day * 24 + Math.floor(s.minutes / 60), 2654435761) >> 8) % list.length];

// home: { id, key } of the hostel or lodge the student is at or can walk to; null when it is a ride away.
// Returns { id, key, action, text, icon, sleep?, session? } or null.
export function nowDoing(s, home) {
  const h = s.minutes / 60, day = campusDay(s), away = s.away;
  const at = (id, key, re, text, icon, more = {}) => { const action = find(key, re); return action && { id, key, action, text, icon, ...more }; };
  const bed = () => home && at(home.id, home.key, /^Sleep/, 'sleeping', '😴', { sleep: true });
  if (h >= 23 || h < 7) return bed() || null;
  // Off campus: only the lodge you live in, so nobody is moved across town for free.
  if (away) {
    if (home?.id !== away) return null;
    return pick([at(away, home.key, /reading table/, 'reading at the table', '📖'), s.energy < 45 ? bed() : at(away, home.key, /reading table/, 'reading at the table', '📖')], s) || null;
  }
  // They went to class for you and it is still on.
  const L = day.session;
  if (L && s.attended === `${s.day}-${L.start}` && L.until > -90) {
    const key = L.venue === s.faculty ? 'faculty' : L.venue === 'tetfund' ? 'halls' : 'faculty', action = find('faculty', /^Attend your lecture/);
    if (action) return { id: L.venue, key, action, text: `in the ${L.code} lecture`, icon: '📚', session: L };
  }
  const eat = openVenue('cafeteria', s.minutes) && at('cafeteria', 'cafeteria', /Jollof/, 'eating at the cafeteria', '🍛');
  if (eat && (h < 9 || (h >= 12.5 && h < 14.5) || (h >= 18.5 && h < 20.5))) return eat;
  if (s.energy < 25) return bed() && { ...bed(), action: find(home.key, /nap/i) || bed().action, text: 'having a nap' };
  const some = [openVenue('library', s.minutes) && at('library', 'library', /^Study alone/, 'studying in the library', '📚')];
  if (home) some.push(at(home.id, home.key, /^Gist with roommates/, 'gisting with roommates', '💬'), at(home.id, home.key, /Nollywood/, 'watching Nollywood', '📱'));
  if (h >= 16 && h < 18.5 && !day.rain && s.energy > 40) some.push(at('sports', 'sports', /^Jog/, 'jogging round the track', '🏃🏾'), at('sports', 'sports', /^Play football/, 'playing football', '⚽'));
  return pick(some.filter(Boolean), s) || eat || null;
}
