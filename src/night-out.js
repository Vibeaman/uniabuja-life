// A night at the club with the students you know: they invite you, dance with you, battle you, and drag you
// into club wahala. Who goes is decided by the night, so leaving and coming back finds the same people.
// Pure (no DOM or 3D). Memories and feelings are in student-life.js, prices and doors in clubs.js.
import { studentBy } from './students.js';
import { addAsk, feelOf, freeForAsk, mark, start } from './student-life.js';
import { CLUBS, CLUB_IDS, clubOpen, night, nightOf, priceAt } from './clubs.js';
import { isVeil } from './wardrobe.js';
import { logTx } from './ledger.js';

const hash = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const clamp = (v) => Math.max(0, Math.min(100, v)), cash = (n) => '₦' + n.toLocaleString('en-NG');
const feel = (s, fx) => { for (const [k, n] of Object.entries(fx)) s[k] = clamp((s[k] ?? 60) + n); };
// Only these ever go to a club. How well each one dances: 0 (two left feet) to 1.
export const GOERS = { Danjuma: .45, Chidi: .6, Tunde: .5, Emeka: .35, Kemi: .7, Ngozi: .65, Amaka: .8, Funke: .55, Obinna: .3, Segun: .4, Ifeoma: .5 };
const NAMES = Object.keys(GOERS);
const plan = (s) => (s.outing?.night === nightOf(s) ? s.outing : null);
// Who is in this club tonight: the ones who planned it with you, then whoever came by themselves.
export function crewAt(s, id) {
  if (!clubOpen(s.minutes)) return [];
  const n = nightOf(s), P = plan(s), busy = P && P.said === 'yes' ? P.who : [];
  const own = NAMES.filter((x) => !busy.includes(x) && hash(`${x}:${n}:out`) % 5 === CLUB_IDS.indexOf(id));
  return [...(busy.length && P.club === id ? busy : []), ...own].slice(0, 5);
}

// ---------- “Are you coming?” ----------
const weekend = (s) => [4, 5].includes((s.day - 1) % 7);
export function invite(s, rng = Math.random) {
  const n = s.day; if (s.minutes < 960 || s.minutes >= 1290 || s.outing?.night === n || isVeil(s.appearance?.hat)) return null;
  if (!weekend(s) && hash(`${n}:midweek`) % 4) return null;
  if (!freeForAsk(s, 'text')) return null;
  const known = NAMES.filter((x) => (s.rel?.[x]?.pts || 0) >= 3 && feelOf(s, x) > -12); if (!known.length) return null;
  const from = known[Math.floor(rng() * known.length)], club = CLUB_IDS[hash(`${from}:${n}:where`) % CLUB_IDS.length];
  const mates = NAMES.filter((x) => x !== from).sort((a, b) => hash(`${a}:${n}`) - hash(`${b}:${n}`)).slice(0, 2);
  s.outing = { night: n, club, who: [from, ...mates], said: '' };
  return start(s, from, 'night', 'text', { club, mates, treat: from === 'Danjuma' || rng() < .2 }, rng);
}
addAsk('night', { icon: '🪩', follow: true,
  say: (s, n, x) => `We’re going to ${CLUBS[x.club].name} tonight, from 8. Me, ${x.mates.join(' and ')}. Are you coming or are you coming?${x.treat ? ' Your entry is on me.' : ''}`,
  opts: () => [{ id: 'yes', label: '“I’m coming!”', small: 'They will wait for you' }, { id: 'maybe', label: '“Let me see how it goes”' }, { id: 'no', label: '“Club is not my thing”' }],
  pick(s, n, id, x) {
    if (id === 'yes') { if (s.outing) s.outing.said = 'yes'; if (x.treat) { const N = night(s); if (!N.paid.includes(x.club)) N.paid.push(x.club); } return { up: mark(s, n, null, 3), say: x.treat ? 'Correct! Your name is at the door. Don’t disgrace me with your shoes.' : 'Correct! If you don’t show, I’ll tell everybody.', kind: 'good' }; }
    if (id === 'maybe') return { say: '“Let me see” means no. But we’ll keep space for you.' };
    return { say: 'I respect it. Greet your bed for me.' };
  } });
// You walk in. Tells you who is there, and thanks you once for keeping your word.
export function arrive(s, id) {
  const who = crewAt(s, id), P = plan(s); if (!who.length) return null;
  if (P?.said === 'yes' && P.club === id && !P.came) { P.came = true; for (const n of P.who) mark(s, n, 'cameout', 4); return { msg: `🪩 ${P.who[0]}: “YOU CAME! Oya, enter the floor!”`, who }; }
  return { msg: `🪩 ${who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who.at(-1) + ' are' : who[0] + ' is'} here tonight`, who };
}
// The next day, somebody you kept waiting says so.
export function morningAfter(s) {
  const P = s.outing; if (!P || P.night >= nightOf(s)) return null;
  delete s.outing; if (P.said !== 'yes' || P.came) return null;
  mark(s, P.who[0], 'missed', -4); return P.who[0];
}

// ---------- With one of them, inside ----------
const out = (s) => { const N = night(s); return (N.with ??= {}); };
const did = (s, name, k) => (out(s)[name] || []).includes(k), note = (s, name, k) => { (out(s)[name] ??= []).push(k); };
export const DRINK = 6000;
export function clubOptions(s, id, name) {
  const drink = priceAt(id, DRINK), once = (k, o) => (did(s, name, k) ? [] : [{ id: k, ...o }]);
  return [...once('dance', { label: '🕺 Dance with them', small: '+Fun, +Social' }), ...(night(s).battle ? [] : [{ id: 'battle', label: '🔥 Battle them', small: 'Once a night' }]),
    ...once('drink', { label: '🥤 Buy them a Chapman', small: cash(drink), off: s.money < drink }), ...once('photo', { label: '📸 Take a photo', small: '+Fun' })];
}
const DANCE = { bite: 'Is that all you have? …Okay. That last one was good.', laugh: 'AYYY! Who taught you that?! Do it again!', hurt: 'I don’t normally dance with people. This is nice.' };
export function clubDo(s, id, name, what) {
  if (did(s, name, what)) return { say: 'Again? The night is still long.' }; note(s, name, what);
  const m = studentBy(name);
  if (what === 'dance') { feel(s, { fun: 12, social: 6, energy: -5, hygiene: -3 }); return { say: DANCE[m.temper], up: mark(s, name, 'danced', 5), note: '+12 Fun, +6 Social, −5 Energy', kind: 'good', dance: true }; }
  if (what === 'drink') { const c = priceAt(id, DRINK); s.money -= c; night(s).spent += c; logTx(s, `Drink for ${name}`, -c, 'food'); return { say: 'With the cucumber on top! You know what I like.', up: mark(s, name, 'fed', 7), kind: 'good' }; }
  feel(s, { fun: 6 }); const N = night(s), first = !N.snap; N.snap = true; if (first) s.clout = clamp((s.clout || 0) + 1);
  return { say: 'Wait, my eyes were closed. Again. AGAIN. Okay, post that one.', up: mark(s, name, null, 3), note: `+6 Fun${first ? ', +1 Clout' : ''}`, kind: 'good' };
}

// ---------- Dance battle: three rounds. Listen to the DJ and pick the move that fits ----------
export const MOVES = [{ id: 'low', label: '🦵 Go low with legwork' }, { id: 'fast', label: '⚡ Fast feet' }, { id: 'clean', label: '🧊 Slow and clean' }];
const CUES = {
  low: ['The drums just got heavy. The floor is shaking.', 'The bass dropped and everybody shouted “GET DOWN!”'],
  fast: ['The DJ doubled the speed.', 'The shekere is running. Nobody can stand still.'],
  clean: ['The song went quiet. Only the piano is left.', 'The DJ cut the beat. Everybody is watching your hands.'],
};
export function startBattle(s, name, rng = Math.random) {
  night(s).battle = name; const kinds = MOVES.map((m) => m.id);
  return { name, round: 0, you: 0, them: 0, cues: [0, 1, 2].map(() => { const k = kinds[Math.floor(rng() * 3)]; return { k, text: CUES[k][Math.floor(rng() * 2)] }; }) };
}
export function battleMove(s, B, move, rng = Math.random) {
  const hit = B.cues[B.round].k === move, theirs = rng() < GOERS[B.name]; B.round += 1; B.you += hit; B.them += theirs;
  const say = `${hit ? 'That fit the beat! The crowd screamed.' : 'Wrong move for that beat. Somebody coughed.'} ${B.name} ${theirs ? 'answered it well.' : 'missed a step.'} You ${B.you}, ${B.name} ${B.them}.`;
  if (B.round < 3) return { say };
  feel(s, { energy: -8, hygiene: -6 }); const win = B.you > B.them, draw = B.you === B.them;
  feel(s, { fun: win ? 20 : 10, social: win ? 12 : 6 }); if (win) s.clout = clamp((s.clout || 0) + 2);
  const up = mark(s, B.name, win ? 'beaten' : draw ? null : 'beatyou', win ? 2 : 4);
  return { over: true, win, up, kind: win ? 'good' : '', say: `${say} ${win ? 'YOU WON! They are carrying you.' : draw ? 'The DJ called it a draw. Everybody wants a rematch.' : `${B.name} won this one. Go and practise.`}`, note: win ? '+20 Fun, +12 Social, +2 Clout' : '+10 Fun, +6 Social' };
}

// ---------- Club wahala: somebody calls you over, twice a night at most ----------
const WAHALA = {
  bill: { who: ['Danjuma'], call: 'is calling you to the table', line: 'My person! I ordered for the whole table… and my wallet is in the car. The car is at home. Hold this bill for me?',
    opts: (id) => [{ id: 'pay', label: 'Pay the bill', cost: priceAt(id, 20000) }, { id: 'split', label: '“Everybody will pay their own”', cost: priceAt(id, 5000) }, { id: 'no', label: '“Big man, carry your bill”' }],
    pick: { pay: [10, 'lent', 'You saved my name tonight. I will not forget it. Don’t tell anybody.', 'good'], split: [1, null, 'Split?! Me? …Okay, split it. Quietly.'], no: [-3, null, 'Shhh! Lower your voice! I’ll… wash plates.'] } },
  door: { who: ['Tunde', 'Segun', 'Obinna'], call: 'is waving at you from the door', line: 'The bouncer says I can’t enter because my pocket is light. Tell him I’m with you!',
    opts: (id) => [{ id: 'pay', label: 'Pay their entry', cost: priceAt(id, 10000) }, { id: 'talk', label: 'Beg the bouncer', small: 'It may not work' }, { id: 'no', label: '“I don’t know this person”' }],
    pick: { pay: [9, 'lent', 'You’re not a friend, you’re a sibling. I’m entering with my shoulder high.', 'good'], talk: (r) => (r < .55 ? [8, 'cameout', 'HE AGREED?! What did you tell him? That I’m your cousin? I’m your cousin!', 'good'] : [4, null, 'He said no to both of us. But you tried. I’ll stay outside and dance.']), no: (r, m) => (m.temper === 'laugh' ? [-2, 'laughed', 'You’re WICKED! I’m telling everybody 😂'] : [-7, 'hurt', 'You looked at my face and said that?', 'bad']) } },
  ex: { who: ['Ngozi', 'Kemi', 'Funke', 'Chidi', 'Emeka'], call: 'is pulling your hand', line: 'Don’t look back. My ex just walked in with a new person. DON’T LOOK. What do I do?',
    opts: () => [{ id: 'dance', label: '“Dance. Look happy”' }, { id: 'hide', label: 'Stand in front of them' }, { id: 'greet', label: 'Go and greet the ex 😂' }],
    pick: { dance: [8, 'helped', 'They saw me laughing. That’s all I wanted. Thank you.', 'good', { fun: 6, energy: -3 }], hide: [5, 'helped', 'You’re a good wall. Tall wall. Are they gone?'], greet: (r, m) => (m.temper === 'bite' || r < .4 ? [-6, 'hurt', 'You shook their HAND?!', 'bad'] : [4, 'laughed', 'You asked about their CGPA?! I’m finished 😂', '', { fun: 8 }]) } },
  home: { who: ['Emeka', 'Ifeoma', 'Chidi', 'Ngozi', 'Amaka'], call: 'doesn’t look too good', line: 'I’m fine. I’m FINE. The floor is the one moving. I’ll just take an okada home alone.',
    opts: (id) => [{ id: 'keke', label: '🛺 Get water and a keke for them', cost: 4000 }, { id: 'sit', label: 'Sit with them till they’re okay', small: '+Social, −Energy' }, { id: 'no', label: '“Okay, bye bye”' }],
    pick: { keke: [12, 'helped', 'I got home. I drank the water. Thank you for not leaving me.', 'good'], sit: [10, 'helped', 'You sat with me when everybody was dancing. I won’t forget it.', 'good', { social: 8, energy: -6 }], no: [-8, 'left', 'Okay. I’ll manage. I’ll manage.', 'bad'] } },
  phone: { who: ['Amaka', 'Kemi', 'Funke', 'Obinna', 'Ifeoma'], call: 'is looking under the table', line: 'I can’t find my phone! It was here! Somebody has carried my phone!',
    opts: () => [{ id: 'look', label: 'Help them look for it' }, { id: 'call', label: 'Call the phone' }, { id: 'no', label: '“Check your hand”' }],
    pick: { look: [6, 'helped', 'It was inside my shoe. INSIDE MY SHOE. We tell nobody.', 'good', { energy: -3, fun: 4 }], call: [7, 'helped', 'It’s ringing… in my pocket. You’re a genius and I’m tired.', 'good'], no: [3, 'laughed', '…It’s in my hand. It has been in my hand. 😂', '', { fun: 5 }] } },
};
export const WAHALA_IDS = Object.keys(WAHALA);
export const MOST = 2;
export function nextWahala(s, id, rng = Math.random) {
  const N = night(s), had = (N.wahala ??= []); if (had.length >= MOST) return null;
  const crew = crewAt(s, id).filter((n) => feelOf(s, n) > -12 && !had.some((h) => h[1] === n)), list = WAHALA_IDS.flatMap((k) => (had.some((h) => h[0] === k) ? [] : WAHALA[k].who.filter((n) => crew.includes(n)).map((n) => [k, n])));
  if (!list.length) return null; const [k, who] = list[Math.floor(rng() * list.length)]; had.push([k, who]);
  return { k, who, call: `${who} ${WAHALA[k].call}`, line: WAHALA[k].line };
}
export const wahalaOptions = (s, id, k) => WAHALA[k].opts(id).map((o) => ({ ...o, small: o.cost ? cash(o.cost) : o.small, off: !!o.cost && s.money < o.cost }));
export function answerWahala(s, id, k, who, pick, rng = Math.random) {
  const W = WAHALA[k], o = W.opts(id).find((x) => x.id === pick); if (!o || o.cost && s.money < o.cost) return null;
  if (o.cost) { s.money -= o.cost; night(s).spent += o.cost; logTx(s, `At the club: ${who}`, -o.cost, 'other'); }
  let r = W.pick[pick]; if (typeof r === 'function') r = r(rng(), studentBy(who));
  const [n, mem, say, kind = '', fx = {}] = r; feel(s, fx); const up = mark(s, who, mem, n);
  const NAMED = { fun: 'Fun', social: 'Social', energy: 'Energy' };
  return { say, up, kind, note: Object.entries(fx).map(([a, b]) => `${b > 0 ? '+' : '−'}${Math.abs(b)} ${NAMED[a]}`).join(', ') };
}
