// Fears. You don't choose them: something bad happens and it stays with you. Each time it comes back you can
// face it, face it with a friend, or run. Facing it on three different days ends it for good, and leaves you
// with something small that lasts. Running feels better now and makes it bigger. Pure (no DOM or 3D).
import { STUDENTS } from './students.js';
import { mark } from './student-life.js';

export const NEED = 3, WORST = 4, MOST = 2, REST = 2; // days of facing, how big it can grow, how many at once, quiet days between two new ones
export const FEARS = {
  test: { name: 'Fear of tests', icon: '📝', gain: 'That result is still in your head. Now even the word “test” makes your stomach turn.', hint: 'Comes back when you go to write a test.', won: 'Not afraid of tests', perk: '+3 in every test',
    see: ['The paper is face down. Your hand is shaking and you can’t remember your own matric number.', 'You turn the paper over. Question 1 looks at you. You look at question 1.', 'The hall is quiet. Your heart is loud. But you have been here before.'],
    face: '🫁 Breathe and pick up the pen', friend: '{who} revises with you at the door', run: '“I’ll write it later”', faced: 'You wrote your name. Then the date. Then the first answer came.', ran: 'You walked out into the sun and felt free. The test is still waiting.', end: 'You finished before time and even checked your work. It’s only paper.' },
  dark: { name: 'Fear of the dark', icon: '🕯️', gain: 'Too many nights without light. Now when NEPA takes it, you hear things that are not there.', hint: 'Comes back when it is night and there is no light in your room.', won: 'Not afraid of the dark', perk: 'No light no longer spoils your mood',
    see: ['Something moved in the corner. Something is DEFINITELY in the corner.', 'The dark again. The wardrobe looks like a person with a bag.', 'No light, no sound. Only you and that corner.'],
    face: '🚶🏾 Walk to the corner and check', friend: '{who} sits with you and gists', run: '😱 Cover your head with the blanket', faced: 'It was your towel. It has always been your towel.', ran: 'Under the blanket it was hot, but safe. The corner is still there.', end: 'You sat in the dark, ate your biscuit and did not look at the corner once. It’s just a room.' },
  gate: { name: 'Fear of Mama Gate', icon: '🧕🏾', gain: 'She stopped you in front of everybody. Now you check for a red chair before you walk.', hint: 'Comes back when you pass close to Mama Gate at work.', won: 'Not afraid of Mama Gate', perk: 'Being stopped no longer spoils your mood',
    see: ['She has seen you. She is adjusting her glasses. Your legs want to go home.', 'The red chair creaked. Did she call you? Did she call YOU?', 'She is looking this way. You have done nothing. You feel like you have done something.'],
    face: '🙋🏾 “Good morning, ma!”', friend: 'Walk past with {who}', run: '🏃🏾 Hide behind a keke', faced: 'She looked at you from head to toe. “Good morning. Go to class.” That was all.', ran: 'You crouched till she looked away. The keke driver asked if you’re okay.', end: 'She asked about your people at home and gave you groundnut. GROUNDNUT.' },
  crowd: { name: 'Fear of speaking up', icon: '🎤', gain: 'Everybody was looking and your mouth closed by itself. You keep replaying it.', hint: 'Comes back in class.', won: 'Not afraid to speak', perk: '+3 Social from every class',
    see: ['“You. In the blue. Yes, you. Answer.” You are not even wearing blue.', 'The lecturer is walking between the seats, looking for a victim. The feet have stopped beside you.', '“Any questions?” You have one. A good one. The whole hall is quiet.'],
    face: '✋🏾 Stand up and talk', friend: '{who} whispers the first line to you', run: '😶 Look at your shoe', faced: 'Your voice shook, but it came out. Somebody even wrote down what you said.', ran: 'He picked the person beside you. You know that shoe very well now.', end: 'You talked, they laughed at the right part, and the lecturer said “excellent”. EXCELLENT.' },
  broke: { name: 'Fear of sapa', icon: '💸', gain: 'Your account reached the bottom. Now every alert makes you jump.', hint: 'Comes back when you have less than ₦2,000.', won: 'Not afraid of sapa', perk: 'Being broke no longer spoils your mood',
    see: ['A bank alert. You don’t want to look. It’s probably “transfer charge”.', 'You are doing maths with garri. The garri is losing.', 'Sapa is standing at the door, asking if you’ve missed it.'],
    face: '📱 Open the app and count it', friend: 'Tell {who} the truth', run: '🙈 Turn the phone face down', faced: 'You wrote it down: food, transport, data. It’s small, but it’s a plan.', ran: 'What you can’t see can’t pain you. Till evening.', end: 'You know what you have, what you need and who to call. Sapa packed its bag.' },
  lizard: { name: 'Fear of lizards', icon: '🦎', gain: 'You were bathing. It was on the wall. It NODDED at you.', hint: 'Comes back when you go to bath.', won: 'Not afraid of lizards', perk: '+4 Fun from every bath',
    see: ['It’s back. It’s doing press-ups on your sponge.', 'Orange head. Same one. It has brought a friend.', 'It is on the door handle. The DOOR HANDLE.'],
    face: '🧹 “Leave my bathroom!”', friend: 'Shout for {who}', run: '🧼 Use wipes and body spray', faced: 'It ran left, you ran right. But you bathed. You BATHED.', ran: 'You smell like a flower that is hiding something. No bath today.', end: 'You nodded back. It nodded. You have an understanding now.' },
};
export const FEAR_IDS = Object.keys(FEARS);
const book = (s) => { const f = (s.fears ??= {}); f.now ??= {}; f.won ??= {}; return f; };
const clamp = (v) => Math.max(0, Math.min(100, v));
export const hasFear = (s, id) => !!s.fears?.now?.[id];
export const beaten = (s, id) => !!s.fears?.won?.[id];
export const facedToday = (s, id) => s.fears?.now?.[id]?.day === s.day;
export const fearsNow = (s) => FEAR_IDS.filter((id) => hasFear(s, id));
// It takes hold. Nothing happens if you have beaten it before, or have enough on your mind.
export function takeFear(s, id, chance = 1, rng = Math.random) {
  const f = book(s); if (f.now[id] || f.won[id] || s.day < 2 || Object.keys(f.now).length >= MOST || f.last && s.day - f.last < REST || rng() >= chance) return null;
  f.now[id] = { left: NEED, since: s.day }; f.last = s.day;
  return `${FEARS[id].icon} New fear: ${FEARS[id].name.replace('Fear of ', '')}. ${FEARS[id].gain}`;
}
// Things that wear you down before they become a fear: how many different days.
export function wear(s, id, days) { const w = (book(s).wear ??= {}), x = (w[id] ??= { n: 0 }); if (x.day !== s.day) { x.day = s.day; x.n += 1; } if (x.n < days) return null; const r = takeFear(s, id); if (r) delete w[id]; return r; }
// Is it time for it to show its face? Once a day each.
export const stirs = (s, id) => hasFear(s, id) && s.fears.now[id].seen !== s.day && !facedToday(s, id);
export const seen = (s, id) => { if (hasFear(s, id)) s.fears.now[id].seen = s.day; };
const step = (F) => Math.max(0, Math.min(2, NEED - F.left));
export const scene = (s, id) => FEARS[id].see[step(s.fears.now[id])];
// Somebody you know well enough comes along, but the last time you must do it yourself.
export function helper(s) { const c = STUDENTS.filter((m) => (s.rel?.[m.name]?.pts || 0) >= 10 && (s.cast?.who?.[m.name]?.feel || 0) > -8).sort((a, b) => s.rel[b.name].pts - s.rel[a.name].pts).slice(0, 4); return c.length ? c[s.day % c.length].name : null; }
export function fearOptions(s, id) {
  const F = FEARS[id], n = s.fears.now[id], who = helper(s);
  return [{ id: 'face', label: F.face, small: n.left === 1 ? 'This can be the end of it' : 'Hard now, smaller tomorrow' }, ...(who && n.left > 1 ? [{ id: 'friend', label: `🫂 ${F.friend.replace('{who}', who)}`, small: 'Easier with somebody', who }] : []), { id: 'run', label: F.run, small: 'Feels better, but it grows' }];
}
export function meetFear(s, id, what) {
  const n = s.fears?.now?.[id], F = FEARS[id]; if (!n || facedToday(s, id)) return null; seen(s, id);
  if (what === 'run') { const grew = n.left < WORST; if (grew) n.left += 1; s.fun = clamp((s.fun ?? 60) + 4); return { ran: true, msg: F.ran, note: grew ? '+4 Fun, but the fear grew' : '+4 Fun', kind: 'bad' }; }
  const who = what === 'friend' ? helper(s) : null; if (what === 'friend' && (!who || n.left < 2)) return null;
  n.day = s.day; n.left -= 1; if (who) mark(s, who, 'stood', 5); else s.fun = clamp((s.fun ?? 60) - 4);
  if (n.left > 0) return { msg: F.faced, note: `${who ? `${who} stayed with you` : '−4 Fun'}. ${n.left} more ${n.left === 1 ? 'day' : 'days'} to beat it`, kind: 'good' };
  const f = book(s); delete f.now[id]; f.won[id] = s.day; s.fun = clamp((s.fun ?? 60) + 25); s.clout = clamp((s.clout || 0) + 3);
  return { won: true, msg: F.end, note: `${F.won} any more! +25 Fun, +3 Clout. For life: ${F.perk}`, kind: 'good' };
}
export const progress = (s, id) => (beaten(s, id) ? 1 : 1 - Math.min(WORST, s.fears.now[id].left) / WORST);
// What a test score loses or gains.
export const testFear = (s) => (beaten(s, 'test') ? { bonus: 3, note: 'Not afraid of tests: +3' } : hasFear(s, 'test') && !facedToday(s, 'test') ? { bonus: -6, note: 'Fear of tests: −6' } : null);
