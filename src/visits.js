// Somebody at your door. In a hostel they are students of your own hostel, and friends of the other gender wait
// downstairs with the porter; in a house it can be anybody you know. Pure (no DOM or 3D).
import { STUDENTS, studentBy } from './students.js';
import { castOf, feelingsOf, feelOf, freeForAsk, mark } from './student-life.js';
import { logTx } from './ledger.js';

const clamp = (v) => Math.max(0, Math.min(100, v));
const HUNGRY = ['Obinna', 'Tunde', 'Segun', 'Kemi'], DRINK = 600;
// `kind` is 'hostel' or 'house'; `gender` is yours.
export function nextKnock(s, kind, gender, rng = Math.random) {
  if (!freeForAsk(s, 'knock')) return null;
  const c = castOf(s), pts = (n) => s.rel?.[n]?.pts || 0, ok = (m) => feelOf(s, m.name) > -25 && c.who[m.name]?.came !== s.day;
  const others = STUDENTS.filter((m) => ok(m) && kind === 'hostel' && m.gender !== gender && pts(m.name) >= 10), porter = others.length > 0 && rng() < .3;
  const pool = porter ? others : STUDENTS.filter((m) => ok(m) && (kind !== 'hostel' || m.gender === gender) && (kind === 'hostel' || pts(m.name) >= 3)); if (!pool.length) return null;
  const w = (m) => (m.home === s.residence ? 3 : 1) + Math.min(5, pts(m.name) / 15); let r = rng() * pool.reduce((a, m) => a + w(m), 0); const m = pool.find((x) => (r -= w(x)) < 0) || pool[0];
  c.knock = (c.knock || 0) + 1; c.last = s.day * 1440 + Math.floor(s.minutes || 0); feelingsOf(s, m.name).came = s.day; s.rel ??= {}; s.rel[m.name] ??= { pts: 0, seen: s.day, done: {}, title: 'Student' };
  return { who: m.name, type: porter ? 'porter' : 'door' };
}
const AT_DOOR = { Obinna: 'Something is smelling from your room. I’m just checking if you are safe.', Tunde: 'It’s me! Open, it’s not about money. This time.', Kemi: 'Open quickly. I have gist and it is hot.', Amaka: 'I know you’re inside. Open.', Segun: 'My personnn! I was just passing.', Sani: 'It’s only me. I came to see how you are.', Funke: 'I said I was coming at 2. I’m here now.', Hauwa: 'Customer! I brought it to your door.', Danjuma: 'Open for a big man.' };
export const atDoor = (name) => AT_DOOR[name] || ['Knock knock! Are you inside?', 'It’s me. Are you busy?', 'Please open, my hands are full.'][name.length % 3];
export const DOOR = [{ id: 'open', label: '🚪 Open the door' }, { id: 'busy', label: '“I’m busy”', small: 'They may come back' }, { id: 'sleep', label: '😴 Pretend you’re asleep', small: 'They may hear you' }];
export function answerDoor(s, name, id, rng = Math.random) {
  if (id === 'open') return { open: true };
  if (id === 'busy') { mark(s, name, null, studentBy(name).temper === 'laugh' ? 0 : -1); return { msg: `${name}: “Okay o. I’ll come back.”` }; }
  if (rng() < .4) { mark(s, name, 'pretend', -4); return { msg: `You coughed. ${name}: “I can HEAR you!”`, kind: 'bad' }; }
  return { msg: 'You held your breath. They knocked again, then left. 😂', kind: 'good' };
}
// How your place looks to a visitor: 0 bare, 1 fine, 2 something to talk about.
export function homeLooks(room, house) { const n = (room?.owned?.length || 0) + Object.keys(room?.things || {}).length * 1.5 + Object.keys(room?.styles || {}).length * 2 + ({ selfcon: 1, mini: 3, flat: 5, duplex: 8 }[house] || 0); return n >= 10 ? 2 : n >= 3 ? 1 : 0; }
const SEES = [['So this is your place. Where do people sit?', 'It’s simple. I like it. It has… space.'], ['Ah, you’re trying o. It’s neat.', 'This place is making sense small small.'], ['WAIT. You live HERE? Who are your parents?!', 'I’m not going back to my room. Tell them I’ve moved.']];
export const seesHome = (name, looks, n = 0) => SEES[looks][(name.length + n) % 2];
export const INSIDE = (s) => [{ id: 'sit', label: '🛋️ “Sit down, feel at home”' }, { id: 'food', label: s.pantry > 0 ? '🍜 Share your noodles' : '🥤 Buy them a drink', small: s.pantry > 0 ? `You have ${s.pantry}` : `₦${DRINK}`, off: !(s.pantry > 0) && s.money < DRINK }, { id: 'why', label: '“So what brings you?”' }, { id: 'out', label: '“I was just going out”' }];
export function hostAct(s, name, id, looks, rng = Math.random) {
  const praise = () => { if (looks < 2 || s.praised === s.day) return ''; s.praised = s.day; s.clout = Math.min(100, (s.clout || 0) + 1); return ` ${name} will tell people about your place. +1 Clout`; };
  if (id === 'why') return { ask: true };
  if (id === 'out') { mark(s, name, null, -2); return { msg: `${name}: “Oh. Okay. Let me be going then.”`, leave: true }; }
  if (id === 'food') {
    if (s.pantry > 0) s.pantry -= 1; else { s.money -= DRINK; logTx(s, `Drink for ${name}`, -DRINK, 'food'); }
    s.social = clamp((s.social ?? 60) + 8); mark(s, name, 'hosted', 9); return { msg: `${name}: “You know how to treat a visitor!” +8 Social.${praise()}`, kind: 'good', stay: true };
  }
  s.fun = clamp((s.fun ?? 60) + 6); s.social = clamp((s.social ?? 60) + 9); mark(s, name, 'hosted', 5);
  if (s.pantry > 0 && rng() < (HUNGRY.includes(name) ? .55 : .12)) { s.pantry -= 1; return { msg: `${name} sat down, took your remote, and finished one pack of your noodles while you were talking. +6 Fun, +9 Social, −1 noodles`, kind: 'warn', stay: true }; }
  return { msg: `${name} sat down and you gisted until you forgot the time. +6 Fun, +9 Social.${praise()}`, kind: 'good', stay: true };
}
