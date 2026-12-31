// Wants (LagosLife style): three small personal goals at a time, each with a two-hour timer.
// Doing one gives XP, a little clout and a good feeling. You can swap any want for another.
import { addFeeling } from './feelings.js';
import { bathed, studied, wentToClass } from './deeds.js';

// Some things are closed at night, so nobody should be asked for them then.
const between = (s, a, b) => s.minutes >= a * 60 && s.minutes < b * 60;
const isAct = (e) => e.type === 'action';
export const WANTS = [
  { id: 'keke', icon: '🛺', title: 'Take a keke ride', desc: 'Pick keke on your next trip', vibe: 'Playful', on: (e) => e.type === 'ride' },
  { id: 'lecture', icon: '🎓', title: 'Sit in front row', desc: 'Attend any lecture', vibe: 'Focused', on: wentToClass, can: (s) => !(s.strike > 0) && between(s, 8, 14.5) },
  { id: 'mamaput', icon: '🍛', title: 'Eat something nice', desc: 'Buy a meal at the cafeteria or a buka', vibe: 'Hungry', on: (e) => isAct(e) && e.fx?.hunger > 0 && (e.cost || 0) > 0 },
  { id: 'gist', icon: '💬', title: 'Gist with someone', desc: 'Talk to any student', vibe: 'Social', on: (e) => e.type === 'chat' },
  { id: 'fresh', icon: '🚿', title: 'Feel fresh', desc: 'Take a bath', vibe: 'Clean', on: bathed },
  { id: 'read', icon: '📖', title: 'Read a little', desc: 'Any study action', vibe: 'Focused', on: studied },
  { id: 'ball', icon: '⚽', title: 'Play some ball', desc: 'Go to the Sports Complex', vibe: 'Energetic', on: (e) => isAct(e) && e.here === 'sports', can: (s) => between(s, 6, 19) },
  { id: 'nap', icon: '😴', title: 'Take a nap', desc: 'Any nap or sleep', vibe: 'Tired', on: (e) => isAct(e) && e.sleep },
  { id: 'fun', icon: '🎮', title: 'Catch cruise', desc: 'Do something fun', vibe: 'Playful', on: (e) => isAct(e) && (e.fx?.fun || 0) >= 10 },
  { id: 'earn', icon: '💼', title: 'Make some money', desc: 'Any gig, shift or sale', vibe: 'Hustling', on: (e) => e.type === 'pay' && e.amt > 0, can: (s) => between(s, 8, 20.5) },
  { id: 'text', icon: '📱', title: 'Text a friend', desc: 'Phone → Friends', vibe: 'Social', on: (e) => e.type === 'text' },
  { id: 'shop', icon: '🛍️', title: 'Treat yourself', desc: 'Buy something for your room', vibe: 'Happy', on: (e) => e.type === 'buy' },
];
export const WANT_MINS = 120, WANT_XP = 15, WANT_CLOUT = 2;
const nowAbs = (s) => s.day * 1440 + s.minutes;

function pick(s, taken, rnd) {
  const options = WANTS.filter((w) => !taken.includes(w.id) && (!w.can || w.can(s)));
  return options[Math.floor(rnd() * options.length)].id;
}
// Keep three wants; expired ones are replaced with new ones. Returns the list.
export function ensureWants(s, rnd = Math.random) {
  s.wants = (s.wants || []).filter((w) => w && WANTS.some((x) => x.id === w.id));
  const now = nowAbs(s);
  for (let i = 0; i < s.wants.length; i++) if (s.wants[i].until <= now) s.wants[i] = { id: pick(s, s.wants.map((w) => w.id), rnd), until: now + WANT_MINS };
  while (s.wants.length < 3) s.wants.push({ id: pick(s, s.wants.map((w) => w.id), rnd), until: now + WANT_MINS });
  return s.wants;
}
export const wantDef = (id) => WANTS.find((w) => w.id === id);
export const minsLeft = (s, w) => Math.max(0, Math.floor(w.until - nowAbs(s)));
export function swapWant(s, i, rnd = Math.random) {
  ensureWants(s, rnd);
  s.wants[i] = { id: pick(s, s.wants.map((w) => w.id), rnd), until: nowAbs(s) + WANT_MINS };
  return wantDef(s.wants[i].id);
}
// Feed a game event; fulfilled wants pay out and are replaced. Returns reward messages.
export function trackWants(s, e, rnd = Math.random) {
  if (!s.wants) return [];
  const out = [];
  s.wants.forEach((w, i) => {
    const d = wantDef(w.id);
    if (!d || w.until <= nowAbs(s) || !d.on(e)) return;
    s.rep = (s.rep || 0) + WANT_XP;
    s.clout = Math.min(100, (s.clout || 0) + WANT_CLOUT);
    addFeeling(s, 'want', '✨', 'Got what I wanted', `You wanted to "${d.title.toLowerCase()}", and you did.`, 6, 3);
    out.push({ msg: `✨ Want fulfilled: ${d.title}! +${WANT_XP} XP · +${WANT_CLOUT} clout` });
    s.wants[i] = { id: pick(s, s.wants.map((x) => x.id), rnd), until: nowAbs(s) + WANT_MINS };
  });
  return out;
}
