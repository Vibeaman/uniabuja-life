// Mama Gate: the dress-code inspector at the Main Gate. Students coming in from off campus
// (by keke, okada, car, or the school bus from Gwagwalada) pass her plastic chair. If she does not
// like your hair, you do not enter, and you have to find another way in.
// Pure game logic (no DOM or 3D), testable in Node.

export const MAMA = {
  name: 'Mama Gate', fullName: 'Mrs Felicia Adeyemi-Okoro', age: 54,
  title: 'Dress code inspector',
  blurb: 'Sits on a red plastic chair under a big umbrella at the Main Gate with a whistle, a long cane and a register of "offenders". Calls herself the Chief Decency Officer. Nobody knows who gave her the job.',
  // How she looks (the same format as your own appearance).
  appearance: { gender: 'female',
    hair: 'bun', hairColor: 'black', skin: 'brown', body: 'plus', height: 'short',
    hat: 'gele', glasses: 'square', earrings: 'studs', lips: 'red', brows: 'arched', faceShape: 'round', eyes: 'narrow', nose: 'wide',
    full: 'iro', fullColor: 'maroon', pattern: 'ankara', shoes: 'sandals', shoeColor: 'black', bag: 'handbag', bagColor: 'black',
  },
};

// What she will not allow. Locs are "dada" to her. On girls she allows braids, cornrows,
// twists and afros; dada, freeform and dyed hair are banned for everyone.
export const BANNED_HAIR = { afro: 'afro', locs: 'dada', freeform: 'freeform', braids: 'braids', boxbraids: 'box braids', cornrows: 'cornrows', twists: 'twists', mohawk: 'frohawk', dreadup: 'dada', fulani: 'Fulani braids', curly: 'big curls', puffs: 'afro puffs' };
export const BANNED_FOR_ALL = new Set(['locs', 'freeform', 'dreadup']);
export const BANNED_COLOUR = { blonde: 'blonde dye', burgundy: 'burgundy dye' };
export function hairOffence(a = {}, gender = 'male') {
  if (BANNED_HAIR[a.hair] && (gender !== 'female' || BANNED_FOR_ALL.has(a.hair))) return BANNED_HAIR[a.hair];
  if (BANNED_COLOUR[a.hairColor]) return BANNED_COLOUR[a.hairColor];
  return null;
}

export const SCOLD = [
  (o) => `Young person! Where do you think you are going with this ${o} on your head?`,
  (o) => `Is this a university or a music video? ${o[0].toUpperCase() + o.slice(1)} is not allowed here. Go back!`,
  (o) => `Look at you! ${o[0].toUpperCase() + o.slice(1)}! Did your parents send you to school to look like this?`,
  (o) => `Ehn ehn! Stop there. I can see that ${o} from Gwagwalada. Turn back.`,
  (o) => `My dear, this ${o} cannot pass this gate. Not today, not tomorrow.`,
];
export const GREETINGS = [
  'Good morning ma! Yes, yes, pass. That is how a decent student should look.',
  'Hmm. Your hair is decent. You may pass. Greet your mother for me.',
  'Neat haircut. Pass, pass. Next!',
];
export const GREETINGS_GIRL = [
  'Good morning ma! Your hair is neat, my daughter. Pass.',
  'Hmm. Those braids are decent. You may go. Greet your mother for me.',
  'Neat and tidy. That is how a young lady should come to school. Pass!',
];

// Her working hours: Monday to Friday 07:00–16:00 (Fridays she leaves at 14:00),
// with a lunch break from 12:30 to 13:30 when the gate is free.
export const dayOfWeek = (s) => (s.day - 1) % 7; // 0 = Monday
export function mamaStatus(s) {
  const h = (s.minutes || 0) / 60, dow = dayOfWeek(s);
  if (dow >= 5) return { here: false, why: 'She does not come on weekends.' };
  const end = dow === 4 ? 14 : 16;
  if (h < 7) return { here: false, why: 'She resumes at 07:00.' };
  if (h >= end) return { here: false, why: `She went home at ${end}:00.` };
  if (h >= 12.5 && h < 13.5) return { here: false, why: 'She is on her lunch break (12:30–13:30).', lunch: true };
  return { here: true };
}
// One short line on whether she is there, for the map, the Main Gate and anyone about to ride in from town.
export function mamaNote(s) {
  const st = mamaStatus(s), offence = hairOffence(s.appearance, s.gender), until = (s.minutes || 0) < 750 ? '12:30' : dayOfWeek(s) === 4 ? '14:00' : '16:00';
  if (!st.here) return st.lunch ? 'Mama Gate is on her lunch break until 13:30' : 'Mama Gate is not at the gate now';
  const veiled = s.appearance?.hat === 'hijab' || s.appearance?.hat === 'khimar';
  return `Mama Gate is on duty until ${until}${offence && !veiled ? `. She does not like ${offence}` : ''}`;
}
// What she calls out when you walk past her chair.
export function callOut(s, n = 0) {
  const a = s.appearance || {}, girl = s.gender === 'female', dear = girl ? 'my daughter' : 'my son', offence = hairOffence(a, s.gender);
  if (a.hat === 'hijab' || a.hat === 'khimar') return { text: girl ? 'Well done, my daughter. Read your books!' : 'Well done, my son. Read your books!' };
  if (sweetMood(s)) return { text: 'Everybody is my dear today!' };
  if (!offence) return { text: [`Neat hair! Well done, ${dear}.`, 'Decent student. Pass, pass!', 'Good. Greet your mother for me.'][n % 3] };
  return { cross: true, text: [`You! Is that ${offence} I am seeing?`, `Come here with that ${offence}!`, `I am writing your name. ${offence[0].toUpperCase() + offence.slice(1)}!`][n % 3] };
}
// Some days she is in a sweet mood and lets everyone through.
export function sweetMood(s) {
  const x = Math.sin(s.day * 91.7) * 1000;
  return x - Math.floor(x) < 0.12;
}
export const SWEET = ['Her son just got admission into medicine. She is waving everybody in today!', 'It is her birthday. She is dancing to Christian music on her phone and not checking anybody.', 'She won a church raffle this morning. Everyone is "my dear" today.'];
// Becoming close to her (talk to her at the gate) earns you a pass.
export const MAMA_PASS_PTS = 60;

// The check at the gate. Returns { pass, msg, offence? }.
export function gateCheck(s, rng = Math.random) {
  const a = s.appearance || {}, st = mamaStatus(s), offence = hairOffence(a, s.gender), who = s.gender === 'female' ? 'Young lady' : 'Young man';
  if (!offence) return { pass: true, msg: st.here ? (s.gender === 'female' ? GREETINGS_GIRL : GREETINGS)[s.day % 3] : null };
  if (!st.here) return { pass: true, msg: `${st.why} You walk past her empty chair with your ${offence}.` };
  if (sweetMood(s)) return { pass: true, msg: SWEET[s.day % SWEET.length] };
  if ((s.rel?.[MAMA.name]?.pts || 0) >= MAMA_PASS_PTS) return { pass: true, msg: `Mama Gate sighs: "Ah, it is you. Pass before I change my mind. And cut that ${offence}!"` };
  // A hijab or khimar is religious dress: Mama Gate respects it and never asks for it to come off.
  if (a.hat === 'hijab' || a.hat === 'khimar') return { pass: true, msg: s.gender === 'female' ? 'Mama Gate smiles: "Good morning, my daughter. Go and read your books."' : 'Mama Gate nods and lets you through.' };
  if (a.hat && a.hat !== 'none') {
    if (rng() < 0.5) return { pass: true, msg: `Your ${a.hat === 'gele' ? 'gele' : a.hat} hid the ${offence}. She only frowned at you. You are in!` };
    return { pass: false, offence, msg: `"Remove that ${a.hat === 'gele' ? 'gele' : a.hat}!" She saw the ${offence}. ${SCOLD[s.day % SCOLD.length](offence).replace('Young person', who)}` };
  }
  return { pass: false, offence, msg: SCOLD[(s.day + (s.gate?.turned || 0)) % SCOLD.length](offence).replace('Young person', who) };
}
export function recordTurnBack(s) { s.gate ??= {}; s.gate.turned = (s.gate.turned || 0) + 1; s.gate.lastTurned = s.day; }

// Ways past her once you have been stopped.
export function begMama(s, rng = Math.random) {
  s.gate ??= {};
  const tries = s.gate.begDay === s.day ? (s.gate.begs || 0) : 0;
  s.gate.begDay = s.day; s.gate.begs = tries + 1;
  const p = Math.max(0.05, 0.18 + (s.social || 0) / 600 - tries * 0.08);
  if (rng() < p) { s.gate.begged = (s.gate.begged || 0) + 1; return { pass: true, msg: '"Abeg ma, I have a test!" She looked at you for a long time. "Go. If I see that hair tomorrow, you will hear it!"' }; }
  return { pass: false, msg: ['She hissed and pointed back at the road.', '"Don\'t \'abeg ma\' me! Go and barb it."', 'She blew her whistle. Everybody looked at you.'][tries % 3] };
}
// The back fence near Giri: slower and dirty, and security may catch you.
export const SNEAK_MINS = 40;
export function sneakIn(s, rng = Math.random) {
  s.gate ??= {};
  if (rng() < 0.22) { s.gate.caught = (s.gate.caught || 0) + 1; return { pass: false, caught: true, msg: 'Campus security caught you climbing the back fence. They wrote your name and walked you back to the gate. Mama Gate smiled.' }; }
  s.gate.sneaked = (s.gate.sneaked || 0) + 1;
  return { pass: true, msg: 'You squeezed through the gap in the back fence, past the bush and the goats. You are in, but your clothes are dusty.' };
}

// Salon visits that make your hair "decent" (in town, before you come to school).
export const SALON = [
  { label: 'Barbing salon: cut it low (₦700)', mins: 40, cost: 700, hours: [8, 21], hair: 'short', msg: 'The barber shaved it clean. Mama Gate will be proud. You miss your old hair a little.' },
  { label: 'Salon: take it down into a neat bun (₦1,500)', mins: 90, cost: 1500, hours: [8, 20], hair: 'bun', msg: 'Two hours of unbraiding later, your hair is in a neat bun.' },
];
export function restyle(s, hair) {
  s.appearance = { ...(s.appearance || {}), hair, hairColor: 'black' };
}

// ---------- Talking to her on her chair ----------
export const MAMA_HELLO = ['Good. Somebody that can stop and greet. How are your people at home?', 'Yes, my child? Stand well when you are talking to me.', 'You are not in class? Hmm. Talk.', 'Come under the umbrella. This sun is not for human beings.'];
const TALES = ['In 2011 a boy entered with a bucket on his head. He said it was raining. It was January.', 'One professor came through this gate as a student. I pursued him with a slipper. Today he greets me first.', 'I have six children. This gate is the seventh, and the most stubborn.', 'There was a goat that entered every morning by 8. It had better attendance than you people.'];
const said = (s) => { const g = (s.gate ??= {}); if (g.talkDay !== s.day) { g.talkDay = s.day; g.talk = []; } return g.talk; };
const COLD = 100, veiled = (a) => a?.hat === 'hijab' || a?.hat === 'khimar';
export function mamaActs(s) {
  const did = said(s), once = (id, o) => ({ id, ...o, ...(did.includes(id) ? { off: true, small: 'Done today' } : {}) });
  return [once('greet', { label: '🙇🏾 Greet her well', small: 'Friendship' }), once('water', { label: '💧 Buy her cold water', small: `₦${COLD}`, off: s.money < COLD }),
    // Nobody who covers their hair is ever asked about it.
    ...(veiled(s.appearance) ? [] : [once('hair', { label: '💇🏾 “Is my hair okay, ma?”' })]), once('tale', { label: '📖 Ask for a story', small: '+Fun' }), once('yab', { label: '😂 Yab her', small: 'Are you sure?' })];
}
export function mamaDo(s, id, rng = Math.random) {
  const did = said(s); if (did.includes(id)) return { say: 'You have done that one today.' }; if (id === 'water' && s.money < COLD) return { say: 'Keep your money, my child.' };
  did.push(id); const add = (k, n) => { s[k] = Math.max(0, Math.min(100, (s[k] ?? 60) + n)); };
  if (id === 'greet') { add('social', 3); return { say: 'Good morning, my child. See? It does not cost money.', pts: 3, note: '+3 Social' }; }
  if (id === 'water') { s.money -= COLD; return { say: 'You bought this for ME? With your own small money? God will bless your CGPA.', pts: 5, cost: COLD, note: '+5 with Mama Gate' }; }
  if (id === 'hair') { const o = hairOffence(s.appearance, s.gender); return o ? { say: `With that ${o}? You are asking me? Go to the salon before I finish this sentence.`, kind: 'bad' } : { say: 'It is decent. Your parents tried.', pts: 1 }; }
  if (id === 'tale') { add('fun', 6); return { say: TALES[(s.day + (s.gate.tale = (s.gate.tale || 0) + 1)) % TALES.length], pts: 2, note: '+6 Fun' }; }
  if (rng() < .35) { add('fun', 10); return { say: '…HA! Hahaha! You have mouth! Pass before I remember my work.', pts: 4, note: '+10 Fun' }; }
  add('fun', 3); return { say: 'WHAT did you say? I have seen your face. I have SAVED your face.', pts: -5, note: '+3 Fun, −5 with Mama Gate', kind: 'bad' };
}
