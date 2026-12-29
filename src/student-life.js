// How the twenty students treat you: what they remember, their mood today, what they ask you for, and
// what happens after you answer. Pure (no DOM or 3D), kept in the save as s.cast.
//   s.cast.who[name]  { feel -50..50, mem: [{ k, day, what }], owes, lent, ... }
//   s.cast.ask        the one thing somebody is asking you right now, in person ('meet') or by text ('text')
import { STUDENTS, studentBy } from './students.js';
import { addRel, relOf, stageOf, FRIEND_PTS } from './social.js';
import { logTx } from './ledger.js';

const hash = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ h >>> 13) >>> 0; };
const pick = (list, k) => list[hash(k) % list.length];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cash = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const now = (s) => s.day * 1440 + Math.floor(s.minutes || 0);
export const PER_DAY = { meet: 3, text: 3, knock: 2 }, GAP = 25, KEEP = 6, FORGET = 14, TEXT_LIFE = 480, MAX_DEBT = 5000;

export function castOf(s) { const c = (s.cast ??= {}); c.who ??= {}; c.later ??= []; return c; }
export const feelingsOf = (s, name) => (castOf(s).who[name] ??= { feel: 0, mem: [] });
export const feelOf = (s, name) => s.cast?.who?.[name]?.feel || 0;
export const vexed = (s, name) => feelOf(s, name) <= -12;
function shift(s, name, n) { const w = feelingsOf(s, name); w.feel = clamp(w.feel + n, -50, 50); return addRel(s, name, n, relOf(s, name).title || 'Student'); }
// The newest memory of each kind is the one they talk about.
function remember(s, name, k, what) { const w = feelingsOf(s, name); w.mem = [{ k, day: s.day, ...(what ? { what } : {}) }, ...w.mem.filter((m) => m.k !== k)].slice(0, KEEP); }
export const remembers = (s, name, k) => (s.cast?.who?.[name]?.mem || []).find((m) => m.k === k);
// For the things that happen away from a chat: music at night, a knock on the door. `k` may be null.
export const mark = (s, name, k, n = 0) => { if (k) remember(s, name, k); return shift(s, name, n); };
const forget = (s, name, ...ks) => { const w = feelingsOf(s, name); w.mem = w.mem.filter((m) => !ks.includes(m.k)); };

// Once a day: feelings cool a little, old memories go, and anything they left unanswered counts.
export function castDay(s) {
  const c = castOf(s); if (c.day === s.day) return;
  const passed = c.day ? Math.max(1, s.day - c.day) : 0;
  c.day = s.day; c.meet = 0; c.text = 0; c.knock = 0;
  for (const w of Object.values(c.who)) { w.feel = Math.round(w.feel * .93 ** Math.min(30, passed)); w.mem = w.mem.filter((m) => s.day - m.day <= FORGET); }
}

// ---------- Today ----------
const TENSE = ['has a test and has not read', 'did not sleep', 'is broke till Friday', 'had a fight with their roommate', 'missed a lecture', 'has no light in the hostel', 'lost their ID card'];
// Everybody has days. 'low' is the one where asking what is wrong matters.
export function moodOf(name, day) {
  const r = hash(`${name}:mood:${day}`) % 12;
  if (r === 0) return { id: 'low', icon: '😔', text: 'Not themselves today' };
  if (r < 3) return { id: 'tense', icon: '😮‍💨', text: pick(TENSE, `${name}:${day}`).replace(/^./, (x) => x.toUpperCase()) };
  return r > 8 ? { id: 'good', icon: '😄', text: 'In a good mood' } : { id: 'ok', icon: '🙂', text: 'Feeling okay' };
}
export function standing(s, name) {
  const f = feelOf(s, name), pts = s.rel?.[name]?.pts || 0;
  if (s.partner === name) return f < -11 ? 'Vexed with you 💔' : 'Dating ❤️';
  return f <= -25 ? 'Not talking to you' : f <= -12 ? 'Vexed with you' : pts >= FRIEND_PTS ? stageOf(pts) : f >= 15 ? 'Likes you' : pts >= 10 ? stageOf(pts) : 'You just met';
}
// What you know about them: the kind at first, the other side when you have earned it.
export function aboutThem(s, name) {
  const m = studentBy(name); if (!m) return '';
  return `${m.icon} ${m.kind}${feelingsOf(s, name).deep ? `. ${m.side}` : ''}`;
}

const AGO = (s, d) => (s.day - d === 0 ? 'today' : s.day - d === 1 ? 'yesterday' : s.day - d < 5 ? 'the other day' : 'last time');
// What they bring up. [warm person, sharp person]; one line is used when both sides would say the same.
const RECALL = {
  helped: ['I never forgot {what} {ago}. You did well.', 'You came through {ago} with {what}. I noticed.'],
  lent: ['You gave me money when I was stuck {ago}. I told my mum about you.', 'You gave me money {ago} without making noise about it. Respect.'],
  listened: ['Thank you for asking about me {ago}. Nobody else saw it.'],
  fed: ['That snack {ago}? It saved my life.'],
  kept: ['I heard you kept that gist to yourself. I like that.'],
  laughed: ['I’m still laughing at what you said {ago}.', 'I have been preparing my reply since {ago}. Be ready.'],
  sorry: ['We’re good. I’m not keeping it in my mind.'],
  refused: ['No wahala about {ago}. I understood.', 'So you had nothing for me {ago}. Okay o.'],
  lied: ['You said you were broke {ago}. Then I saw your account. It’s okay…', 'You told me “I’m broke”. I have eyes. I saw you spending.'],
  aired: ['I texted you {ago}. You read it. I’m not angry.', 'I texted you {ago}. Blue tick. Fine.'],
  hurt: ['What you said {ago} was a bit much, you know.', 'You think I have forgotten your mouth from {ago}?'],
  spread: ['So you carried my matter to people.', 'You have a big mouth. Everybody knows my business now.'],
  heard: ['I heard you did somebody somehow {ago}. I hope it’s not true.', 'They told me what you did {ago}. I’m watching you.'],
  pretend: ['I knocked {ago}. I heard you breathing.', 'You were inside {ago}. I heard your TV. “Asleep” indeed.'],
  reported: ['You reported me to the porter {ago}. Over MUSIC!', 'So it was you that reported me {ago}. I have kept it.'],
  hosted: ['Your place is nice o. I’ve been telling people since {ago}.'],
  danced: ['You can DANCE! I’m still talking about {ago}.'],
  cameout: ['{ago}, at the club! My legs are still paining me.', 'You were good company {ago}. I mean it.'],
  beaten: ['You beat me in that battle {ago}. I want a rematch.', 'You got lucky {ago}. The DJ was on your side.'],
  beatyou: ['The dance champion is greeting you 😌'],
  missed: ['You said you were coming to the club. We kept space for you.', 'I told everybody you were coming to the club. I looked stupid.'],
  stood: ['How is that fear of yours? If it comes back, call me.', 'You held my hand so tight {ago}. I still have the mark 😂'],
  left: ['I was not okay {ago} and you said “bye bye”.'],
  pressed: ['You really chased me for that money.', 'You embarrassed me over small money {ago}.'],
};
const GOOD = ['helped', 'lent', 'listened', 'fed', 'kept', 'laughed', 'sorry', 'hosted', 'danced', 'cameout', 'beaten', 'beatyou', 'stood'];
export const SORE = ['hurt', 'aired', 'lied', 'spread', 'heard', 'pressed', 'pretend', 'reported', 'missed', 'left'];
export function recall(s, name) {
  const m = studentBy(name), mem = s.cast?.who?.[name]?.mem || []; if (!m || !mem.length) return null;
  const x = mem.find((r) => !GOOD.includes(r.k)) && feelOf(s, name) < 0 ? mem.find((r) => !GOOD.includes(r.k)) : mem[0], set = RECALL[x.k]; if (!set) return null;
  const line = (m.temper === 'bite' && set[1]) || set[0];
  return line.replace('{what}', x.what || 'that help').replace('{ago}', AGO(s, x.day)).replace(/^./, (c) => c.toUpperCase());
}
// How somebody introduces themselves, once.
export function intro(s, name) { const w = feelingsOf(s, name), m = studentBy(name), known = w.met || (s.rel?.[name]?.pts || 0) >= 10; w.met = true; return known ? '' : `I’m ${name}, ${m.level} level ${m.course}. `; }
// The first thing they say when you walk up. They bring something up once a day; after that it is just talk.
export function hello(s, name, rng = Math.random) {
  const m = studentBy(name), w = feelingsOf(s, name), mood = moodOf(name, s.day);
  const old = w.said !== s.day && recall(s, name);
  if (w.owes && w.owes.due < s.day && rng() < .5) return 'Ah! I was just about to call you about that money. Honestly.';
  if (old && (w.feel <= -8 || rng() < .75)) { w.said = s.day; return old; }
  if (w.feel <= -25) return m.temper === 'hurt' ? 'I’d rather not talk right now.' : 'You again.';
  if (mood.id === 'low' && w.low !== s.day) return m.low;
  if ((s.clout || 0) >= 70 && rng() < .2) return 'Campus celebrity! You still greet us?';
  return m.hi[Math.floor(rng() * m.hi.length)];
}
export function gist(s, name, rng = Math.random) {
  const w = feelingsOf(s, name), m = studentBy(name), first = w.gist !== s.day; w.gist = s.day;
  if (first) { s.social = clamp((s.social ?? 60) + 6, 0, 100); w.up = shift(s, name, w.feel < -11 ? 1 : 3); }
  return { say: m.hi[Math.floor(rng() * m.hi.length)], up: first ? w.up : null };
}

// ---------- Yabbing ----------
// Never about looks, tribe, religion, money problems or the body.
export const YABS = ['Your shoe has seen three VCs.', 'NEPA is more reliable than you.', 'You have been “on your way” since Monday.', 'If sleeping was a course, you would be the lecturer.',
  'Even Google is tired of your questions.', 'You read all night and still asked if there is a test.', 'Your phone battery and your GP are in the same range.', 'You greet the keke man better than your HOD.',
  'The library has never met you. It has only heard of you.', 'You type “I’m outside” from your bed.', 'Mama Gate asked me if you have graduated.', 'Your voice note is longer than our timetable.',
  'You were in the group project the way salt is in tea.', 'You clap for the lecturer and still don’t know the course.'];
export const yabsFor = (s, name, n = 0) => { const at = hash(`${name}:${s.day}:yab`) + n * 3; return [0, 1, 2].map((i) => YABS[(at + i) % YABS.length]); };
export const canYab = (s, name) => (feelingsOf(s, name).yabs || [0, 0])[0] !== s.day || feelingsOf(s, name).yabs[1] < 2;
export function yab(s, name, rng = Math.random) {
  const m = studentBy(name), w = feelingsOf(s, name), low = moodOf(name, s.day).id === 'low', n = w.yabs?.[0] === s.day ? w.yabs[1] : 0;
  w.yabs = [s.day, n + 1];
  const safe = { laugh: .95, bite: .55, hurt: .5 }[m.temper] + clamp(w.feel, -30, 30) / 100 - (low ? .5 : 0) - n * .12;
  if (rng() < safe) {
    s.fun = clamp((s.fun ?? 60) + 4, 0, 100); remember(s, name, 'laughed');
    return { ok: true, say: m.yabbed[n % m.yabbed.length], up: shift(s, name, 3) };
  }
  shift(s, name, m.temper === 'laugh' ? -3 : -8); remember(s, name, 'hurt');
  return { ok: false, say: m.temper === 'hurt' ? '…That one pained me.' : m.temper === 'bite' ? 'Who are you talking to like that? Respect yourself.' : 'Leave it. Not today.' };
}

// ---------- Small things between you ----------
export const SNACK = 800;
export function snack(s, name) {
  const w = feelingsOf(s, name);
  if (w.fed === s.day) return { say: 'You already bought me something today. You want to spoil me?' };
  if (s.money < SNACK) return { say: 'Your money is not enough. The thought counts.' };
  s.money -= SNACK; logTx(s, `Snack for ${name}`, -SNACK, 'food'); w.fed = s.day; remember(s, name, 'fed');
  return { say: name === 'Obinna' ? 'You are the best person in this school. I will say it in court.' : 'For me? Ahh, you too much!', up: shift(s, name, 7) };
}
export function listen(s, name) {
  const w = feelingsOf(s, name), m = studentBy(name); w.low = s.day; w.deep = true; remember(s, name, 'listened');
  return { say: m.deep, up: shift(s, name, 12) };
}
export function sorry(s, name) {
  const w = feelingsOf(s, name), m = studentBy(name);
  if (w.sorry === s.day) return { say: 'I heard you the first time. Give me small time.' };
  w.sorry = s.day; w.feel = Math.min(5, w.feel + (m.temper === 'bite' ? 12 : 18));
  if (w.feel <= -8) return { say: 'I’ve heard you. I’m still vexed, but I’ve heard you.' };
  forget(s, name, 'refused', ...SORE); remember(s, name, 'sorry'); addRel(s, name, 3);
  return { say: m.temper === 'bite' ? 'Okay. It’s gone. Don’t do it again.' : 'It’s fine. We’re good. 🫂' };
}
// You ask them for something. What you owe is kept, and they will come for it.
export const youOwe = (s) => Object.values(s.cast?.who || {}).reduce((n, w) => n + (w.lent?.amt || 0), 0);
export function borrow(s, name, rng = Math.random) {
  const m = studentBy(name), w = feelingsOf(s, name), amt = ['Fatima', 'Danjuma', 'Emeka'].includes(name) ? 3000 : 1500;
  if (w.asked === s.day) return { say: 'You already asked me today. My answer has not changed.' };
  w.asked = s.day;
  if (w.lent) return { say: `You still have my ${cash(w.lent.amt)}. Finish that one first.` };
  if (youOwe(s) + amt > MAX_DEBT) return { say: 'I hear you are owing half of this school. I can’t join them.' };
  if (vexed(s, name)) return { say: 'After what you did? No.' };
  if (m.asks[0] === 'money') return { say: 'Me? Borrow YOU? I was coming to ask you!' };
  if ((s.rel?.[name]?.pts || 0) < 10 || rng() > .35 + w.feel / 60 + ((s.rel?.[name]?.pts || 0) / 150)) return { say: 'I don’t have right now. I would have given you.' };
  s.money += amt; logTx(s, `Borrowed from ${name}`, amt, 'in'); w.lent = { amt, day: s.day };
  return { say: `Take ${cash(amt)}. Bring it back this week o. I’m not joking.`, kind: 'good' };
}
export function payBack(s, name) {
  const w = feelingsOf(s, name), d = w.lent; if (!d) return { say: 'You don’t owe me anything.' };
  if (s.money < d.amt) return { say: 'Come back when you have all of it.' };
  s.money -= d.amt; logTx(s, `Paid ${name} back`, -d.amt, 'other'); delete w.lent; remember(s, name, 'helped', 'paying me back');
  return { say: 'You kept your word. Next time, ask me first.', up: shift(s, name, 5) };
}
export function notes(s, name) {
  const w = feelingsOf(s, name), m = studentBy(name);
  if (w.notes === s.day) return { say: 'I already sent you my notes today. Read those ones first.' };
  if (vexed(s, name)) return { say: 'Go to class. That’s my note.' };
  w.notes = s.day; const n = m.asks.includes('notes') || ['Zainab', 'Ibrahim', 'Aisha'].includes(name) ? 5 : 2;
  s.knowledge = clamp((s.knowledge || 0) + n, 0, 100);
  return { say: n > 2 ? 'I’ve sent you everything. It’s arranged by topic.' : 'My notes are not neat, but take them.', note: `+${n} Test prep` };
}
export const canNag = (s, name) => { const o = s.cast?.who?.[name]?.owes; return !!o && o.nag !== s.day; };
export function nag(s, name, rng = Math.random) {
  const w = feelingsOf(s, name), o = w.owes; if (!o) return { say: 'I don’t owe you.' };
  o.nag = s.day;
  if (rng() < (o.will ? .75 : .35)) return repaid(s, name);
  shift(s, name, -3); remember(s, name, 'pressed');
  return { say: pick(['By Friday. I swear.', 'It’s network. I sent it. Check again.', 'You don’t trust me?', 'I’ve not forgotten. How can I forget?'], name + s.day) };
}
function repaid(s, name) {
  const w = feelingsOf(s, name), amt = w.owes.amt; delete w.owes;
  s.money += amt; logTx(s, `${name} paid you back`, amt, 'in');
  return { say: `Your ${cash(amt)}. Complete. I told you I would bring it.`, kind: 'good' };
}

// ---------- What they come to you for ----------
const lend = (s, name, amt, rng) => { const m = studentBy(name), w = feelingsOf(s, name); s.money -= amt; logTx(s, `Lent to ${name}`, -amt, 'other'); w.owes = { amt: (w.owes?.amt || 0) + amt, day: s.day, due: s.day + 2 + Math.floor(rng() * 3), will: rng() < m.pays }; remember(s, name, 'lent'); return shift(s, name, 6); };
const thank = (s, name, rng, p = .5) => { if (rng() < p) castOf(s).later.push({ who: name, id: 'thanks', day: s.day + 1 + Math.floor(rng() * 2) }); };
const help = (s, name, what, n, rng) => { remember(s, name, 'helped', what); thank(s, name, rng); return shift(s, name, n); };
const refuse = (s, name, n = -2) => { remember(s, name, 'refused'); shift(s, name, studentBy(name).temper === 'bite' ? n * 2 : n); };
const other = (s, name, k = '') => pick(STUDENTS.filter((m) => m.name !== name), `${name}:${s.day}:${k}`).name;
// Saying you are broke when you are not. Word gets round, and Kemi is usually why.
function lie(s, name, rng) {
  if (s.money < 20000 || rng() > .4) return 'Ah. It’s hard for everybody. God will do it.';
  remember(s, name, 'lied'); shift(s, name, -6);
  const w = other(s, name, 'heard'); remember(s, w, 'heard'); feelingsOf(s, w).feel = clamp(feelOf(s, w) - 2, -50, 50);
  return 'Broke? With that alert that just entered your phone? Okay o.';
}
const ARGUE = [['jollof', 'Party jollof or cafeteria jollof?', 'Party jollof', 'Cafeteria jollof'], ['garri', 'Garri with groundnut or garri with milk?', 'Groundnut', 'Milk'], ['read', 'Reading at night or reading in the morning?', 'Night', 'Morning'],
  ['seat', 'Front seat or back seat in class?', 'Front', 'Back'], ['keke', 'Keke or trekking when you’re late?', 'Keke', 'Trekking'], ['noodles', 'Noodles: with soup or dry?', 'With soup', 'Dry']];
const ADVICE = [
  { q: 'Somebody I like wants to borrow ₦10,000 from me. Should I send it?', a: 'Send it', b: 'Don’t send it', good: 'b', win: 'You were right! They asked three other people the same thing.', lose: 'I sent it. I’ve been blocked. I’m crying and laughing.' },
  { q: 'My roommate eats my food and denies it. Should I talk or just hide the food?', a: 'Talk to them', b: 'Hide the food', good: 'a', win: 'I talked. They said sorry and bought me noodles. Can you imagine?', lose: 'I hid it. They found it. Now they’re laughing at me.' },
  { q: 'I want to change my department. Everybody says it’s too late. Should I try?', a: 'Try it', b: 'Stay where you are', good: 'a', win: 'I went to the office. They said I can apply next session! Thank you for pushing me.', lose: 'I stayed. Maybe it’s fine. I still think about it.' },
  { q: 'My ex just said “hi”. It’s 11pm. Should I reply?', a: 'Reply', b: 'Go and sleep', good: 'b', win: 'I slept. In the morning they had deleted it. I dodged something.', lose: 'I replied. It was a wrong number. I want to enter the ground.' },
  { q: 'They want me to be class governor. I’m scared. Should I take it?', a: 'Take it', b: 'Leave it', good: 'a', win: 'I took it! They clapped. I even made a joke.', lose: 'I left it. The person that took it has already collected dues twice.' },
];
const GOODS = [
  { name: 'past questions', cost: 1000, run: (s) => { s.knowledge = clamp((s.knowledge || 0) + 6, 0, 100); return '+6 Test prep'; } },
  { name: 'a bottle of cold zobo', cost: 500, run: (s) => { s.hunger = clamp((s.hunger ?? 60) + 8, 0, 100); s.fun = clamp((s.fun ?? 60) + 4, 0, 100); return '+8 Food, +4 Fun'; } },
  { name: 'body spray', cost: 1500, run: (s) => { s.hygiene = clamp((s.hygiene ?? 60) + 12, 0, 100); return '+12 Hygiene'; } },
  { name: 'a pack of noodles', cost: 550, run: (s) => { s.pantry = (s.pantry || 0) + 1; return '+1 noodles'; } },
];
const TIPS = ['Read the last five years of past questions first. Lecturers get tired too.', 'If the course rep says “class is cancelled”, wait ten minutes before you leave.', 'Pay your fees early. That queue has changed people.', 'Join a reading group before the test, not during it.', 'Greet the clerks at Senate. One day you will need a signature.'];
const GOSSIP = ['is owing half of the hostel', 'slept through the whole test', 'cried in the cafeteria and said it was pepper', 'has been writing love poems', 'failed GST and told everybody “I missed it”', 'is learning to dance in secret'];
const PLANS = ['There’s a small birthday in our block tonight', 'We’re playing five-a-side this evening', 'There’s a film night at the common room', 'We’re going to eat suya and gist'];

// say(s, name, x) is the ask itself. opts() are your answers. pick() returns { say, note?, kind?, up? }.
const ASKS = {
  money: { icon: '💸', when: (s, w) => !w.owes, data: (s, name, rng) => ({ amt: [1000, 1500, 2000, 2000, 3000][Math.floor(rng() * 5)] }),
    say: (s, n, x) => ({ Tunde: `Abeg, urgent ${cash(x.amt)}. I’ll return it on Friday. This Friday. Not another Friday.`, Amaka: `I need ${cash(x.amt)}. If you don’t have it, just say so.`, Danjuma: `My bank app is hanging. Hold me ${cash(x.amt)} till later.` })[n] || `Please, can you borrow me ${cash(x.amt)}? I’ll bring it back this week.`,
    opts: (s, n, x) => [{ id: 'yes', label: `Give ${cash(x.amt)}`, off: s.money < x.amt }, { id: 'half', label: `“I only have ${cash(x.amt / 2)}”`, off: s.money < x.amt / 2 }, { id: 'broke', label: '“I’m broke too”' }, { id: 'no', label: '“Not this time”' }],
    pick(s, n, id, x, rng) {
      if (id === 'yes') return { up: lend(s, n, x.amt, rng), say: 'God bless you! You don’t know what you’ve done for me.', kind: 'good' };
      if (id === 'half') return { up: lend(s, n, x.amt / 2, rng), say: 'Half is better than none. Thank you.', kind: 'good' };
      if (id === 'broke') return { say: lie(s, n, rng) };
      refuse(s, n); return { say: studentBy(n).temper === 'bite' ? 'Okay. I’ve heard you.' : 'No wahala. I’ll ask somebody else.' };
    } },
  food: { icon: '🍲', say: (s, n) => (n === 'Obinna' ? 'I was just passing and something was smelling. What are you cooking? I’m not asking. I’m just asking.' : 'Have you eaten today? …I haven’t. I’m only telling you.'),
    opts: (s) => [{ id: 'noodles', label: 'Share my noodles', small: `You have ${s.pantry || 0}`, off: !(s.pantry > 0) }, { id: 'buy', label: 'Buy them food', small: cash(1000), off: s.money < 1000 }, { id: 'point', label: '“Cafeteria is by the left”' }, { id: 'no', label: '“I haven’t eaten too”' }],
    pick(s, n, id, x, rng) {
      if (id === 'noodles') { s.pantry -= 1; return { up: help(s, n, 'your noodles', 8, rng), say: 'You put egg?! You are my family now.', kind: 'good' }; }
      if (id === 'buy') { s.money -= 1000; logTx(s, `Food for ${n}`, -1000, 'food'); return { up: help(s, n, 'that plate of food', 8, rng), say: 'I’ll never forget this. Until I’m hungry again.', kind: 'good' }; }
      if (id === 'point') { const r = studentBy(n).temper === 'laugh'; shift(s, n, r ? 1 : -3); return { say: r ? 'HA! You are wicked. I’m going.' : 'So that’s how it is.' }; }
      return { say: 'Two hungry people. What a school.' };
    } },
  answers: { icon: '📄', say: () => 'So… the assignment. Have you done it? Can you send yours, just so I can “see the format”?',
    opts: (s) => [{ id: 'send', label: 'Send it', off: (s.knowledge || 0) < 20, small: (s.knowledge || 0) < 20 ? 'Study a little first' : '' }, { id: 'teach', label: 'Explain it to them', off: (s.knowledge || 0) < 20 }, { id: 'none', label: '“I haven’t started”' }, { id: 'no', label: '“Do your own”' }],
    pick(s, n, id, x, rng) {
      if (id === 'send') { if (rng() < .3) castOf(s).later.push({ who: n, id: 'copied', day: s.day + 1 }); return { up: help(s, n, 'that assignment', 6, rng), say: 'You are a life saver. I’ll change some words.', kind: 'good' }; }
      if (id === 'teach') { s.knowledge = clamp(s.knowledge + 2, 0, 100); return { up: help(s, n, 'explaining the assignment', 8, rng), say: 'Wait. That’s ALL it is? Why didn’t the lecturer say it like that?', note: '+2 Test prep', kind: 'good' }; }
      if (id === 'none') return { say: 'Okay good. So we are two.' };
      refuse(s, n, -3); return { say: 'Ah. Okay. No, it’s fine. It’s fine.' };
    } },
  happening: { icon: '❓', say: () => 'What’s going on today? Is there class? Did they say anything? I’ve not seen my phone since.',
    opts: () => [{ id: 'tell', label: 'Tell them everything' }, { id: 'joke', label: '“School has closed”' }, { id: 'no', label: '“Check the group”' }],
    pick(s, n, id, x, rng) {
      if (id === 'tell') return { up: help(s, n, 'telling me what was happening', 4, rng), say: 'You’re the only news station I trust.' };
      if (id === 'joke') { const r = rng() < .6; shift(s, n, r ? 3 : -4); if (r) remember(s, n, 'laughed'); else remember(s, n, 'hurt'); return { say: r ? 'I had already packed my bag! You are not serious 😂' : 'I almost went home because of you. That wasn’t funny.' }; }
      shift(s, n, -1); return { say: 'The group has 412 messages. But okay.' };
    } },
  charger: { icon: '🔌', say: () => 'Do you have a charger? My phone is on 3% and I’m waiting for an important call.',
    opts: (s) => [{ id: 'yes', label: 'Lend your charger' }, { id: 'no', label: '“I’m using it”' }],
    pick(s, n, id, x, rng) { if (id === 'yes') return { up: help(s, n, 'your charger', 5, rng), say: 'I’ll bring it back before night. If I don’t, come and break my door.' }; refuse(s, n, -1); return { say: 'Okay. If I disappear, it’s 3%.' }; } },
  attendance: { icon: '✍🏾', say: () => 'I’m on my way, I promise. But can you sign attendance for me? Just my name. Nobody will know.',
    opts: () => [{ id: 'sign', label: 'Sign for them', small: 'You may be caught' }, { id: 'call', label: '“Run! I’ll delay him”' }, { id: 'no', label: '“I can’t sign for you”' }],
    pick(s, n, id, x, rng) {
      if (id === 'sign') { const up = help(s, n, 'signing for me', 7, rng); if (rng() < .3) { s.social = clamp((s.social ?? 60) - 6, 0, 100); s.fun = clamp((s.fun ?? 60) - 6, 0, 100); return { up, say: 'They called my name and you answered in your own voice?! 😭', note: 'The lecturer caught you and shouted. −6 Social, −6 Fun', kind: 'bad' }; } return { up, say: 'You’re an angel. I owe you one. I really do.', kind: 'good' }; }
      if (id === 'call') { const r = rng() < .5; if (r) remember(s, n, 'helped', 'holding the lecturer for me'); return { up: shift(s, n, r ? 7 : 3), say: r ? 'I MADE IT. What did you even ask him?!' : 'The door closed in my face. But thank you for trying.' }; }
      shift(s, n, -1); return { say: 'It’s fair. I’m running. I’m actually running.' };
    } },
  argue: { icon: '⚖️', data: (s, n) => ({ q: hash(`${n}:${s.day}:arg`) % ARGUE.length, vs: other(s, n, 'vs'), mine: hash(`${n}:side`) % 2 }),
    say: (s, n, x) => `Come and judge this for us. ${ARGUE[x.q][1]} ${x.vs} is talking rubbish.`,
    opts: (s, n, x) => [{ id: '0', label: ARGUE[x.q][2] }, { id: '1', label: ARGUE[x.q][3] }, { id: 'out', label: '“I’m not in this”' }],
    pick(s, n, id, x) {
      if (id === 'out') return { say: 'Politician! You’ll go far.' };
      const right = +id === x.mine; s.fun = clamp((s.fun ?? 60) + 3, 0, 100); shift(s, right ? n : x.vs, 4); shift(s, right ? x.vs : n, -1);
      return { say: right ? `THANK you! ${x.vs}, did you hear? Did you hear?!` : `Ah! So you’re on ${x.vs}’s side. I’ll remember this.`, note: `+3 Fun. ${right ? n : x.vs} is happy with you.` };
    } },
  advice: { icon: '🤔', data: (s, n) => ({ q: hash(`${n}:${Math.floor(s.day / 3)}:adv`) % ADVICE.length }), say: (s, n, x) => `Can I ask you something? Be honest. ${ADVICE[x.q].q}`,
    opts: (s, n, x) => [{ id: 'a', label: ADVICE[x.q].a }, { id: 'b', label: ADVICE[x.q].b }, { id: 'out', label: '“Follow your mind”' }],
    pick(s, n, id, x, rng) {
      if (id === 'out') { shift(s, n, 1); return { say: 'My mind is the problem. But thank you.' }; }
      castOf(s).later.push({ who: n, id: 'result', day: s.day + 1 + Math.floor(rng() * 2), x: { q: x.q, win: (ADVICE[x.q].good === id) } });
      return { up: shift(s, n, 4), say: 'Okay. I’ll do it. If it goes wrong, I know your room.' };
    } },
  invite: { icon: '🎉', data: (s, n) => ({ q: hash(`${n}:${s.day}:inv`) % PLANS.length }), say: (s, n, x) => `${PLANS[x.q]}. Come with me. Don’t say you’re busy.`,
    opts: () => [{ id: 'yes', label: 'Go with them', small: '+Fun, +Social, −Energy' }, { id: 'later', label: '“Next time, I promise”' }, { id: 'no', label: '“I’m reading”' }],
    pick(s, n, id) {
      const w = feelingsOf(s, n);
      if (id === 'yes') { w.put = 0; s.fun = clamp((s.fun ?? 60) + 14, 0, 100); s.social = clamp((s.social ?? 60) + 10, 0, 100); s.energy = clamp((s.energy ?? 60) - 6, 0, 100); remember(s, n, 'helped', 'following me out'); return { up: shift(s, n, 8), say: 'See? You even danced. You said you don’t dance.', note: '+14 Fun, +10 Social, −6 Energy', kind: 'good' }; }
      if (id === 'later') { w.put = (w.put || 0) + 1; if (w.put > 2) { shift(s, n, -4); return { say: 'You’ve said “next time” three times now. I’ve stopped counting on it.' }; } return { say: 'I’m holding you to it.' }; }
      shift(s, n, -1); return { say: 'Reading! On a day like this! Okay.' };
    } },
  gist: { icon: '👀', data: (s, n) => ({ who: other(s, n, 'gist'), q: hash(`${n}:${s.day}:gs`) % GOSSIP.length }), say: (s, n, x) => `You didn’t hear this from me. ${x.who} ${GOSSIP[x.q]}.`,
    opts: (s, n, x) => [{ id: 'more', label: 'Laugh and ask for more' }, { id: 'keep', label: '“Let’s leave it here”' }, { id: 'tell', label: `Go and tell ${x.who}` }, { id: 'spread', label: 'Post it in the group' }],
    pick(s, n, id, x, rng) {
      if (id === 'more') { s.fun = clamp((s.fun ?? 60) + 6, 0, 100); return { up: shift(s, n, 5), say: 'Sit down. SIT DOWN. This is only part one.', note: '+6 Fun' }; }
      if (id === 'keep') { remember(s, x.who, 'kept'); shift(s, x.who, 4); shift(s, n, 1); return { say: 'You’re no fun. But… okay. I respect it.', note: `${x.who} will hear that you kept quiet.` }; }
      if (id === 'tell') { remember(s, x.who, 'helped', 'telling me what they were saying'); shift(s, x.who, 7); remember(s, n, 'hurt'); shift(s, n, -6); return { say: 'You WHAT? I will never tell you anything again. (I will.)', note: `${x.who} thanked you.` }; }
      s.clout = Math.min(100, (s.clout || 0) + 1); shift(s, n, 2); if (rng() < .65) { remember(s, x.who, 'spread'); shift(s, x.who, -10); return { say: 'You posted it?! Even me, I don’t post!', note: `+1 Clout, but ${x.who} knows it was you.`, kind: 'bad' }; }
      return { say: 'You posted it?! Even me, I don’t post!', note: '+1 Clout' };
    } },
  sell: { icon: '🛍️', data: (s, n) => ({ q: hash(`${n}:${s.day}:sell`) % GOODS.length }), say: (s, n, x) => `I have ${GOODS[x.q].name}. ${cash(GOODS[x.q].cost)}, because it’s you.`,
    opts: (s, n, x) => [{ id: 'buy', label: `Buy for ${cash(GOODS[x.q].cost)}`, off: s.money < GOODS[x.q].cost }, { id: 'price', label: `“${cash(GOODS[x.q].cost * .7)}, last”`, off: s.money < GOODS[x.q].cost * .7 }, { id: 'no', label: '“I’m only looking”' }],
    pick(s, n, id, x, rng) {
      const g = GOODS[x.q], buy = (p, say) => { s.money -= p; logTx(s, `${n}: ${g.name}`, -p, 'other'); return { up: shift(s, n, 4), say, note: g.run(s), kind: 'good' }; };
      if (id === 'buy') return buy(g.cost, 'Best customer! Tell your friends.');
      if (id === 'price') return rng() < .45 + feelOf(s, n) / 80 ? buy(Math.round(g.cost * .7), 'You want to finish me! Take it, before I change my mind.') : { say: 'At that price I’ll just give it to my enemies. Come back when you’re serious.' };
      return { say: 'Look very well. Looking is free. Today.' };
    } },
  treat: { icon: '🎁', when: (s, w, n) => (s.rel?.[n]?.pts || 0) >= 6 && (w.gave || -9) < s.day - 3, say: (s, n) => (n === 'Sani' ? 'I cooked too much. Come and eat before you say you’re not hungry.' : 'I’m in a good mood. Let me buy you something. Don’t argue.'),
    opts: () => [{ id: 'yes', label: 'Thank them and eat' }, { id: 'no', label: '“I’m okay, really”' }],
    pick(s, n, id) { if (id === 'no') { shift(s, n, 1); return { say: 'You’re proud o. I like it.' }; } feelingsOf(s, n).gave = s.day; s.hunger = clamp((s.hunger ?? 60) + 25, 0, 100); s.fun = clamp((s.fun ?? 60) + 3, 0, 100); return { up: shift(s, n, 4), say: 'Eat well. You look like exam week.', note: '+25 Food, +3 Fun', kind: 'good' }; } },
  notes: { icon: '📚', say: () => 'I’m reading this evening. I made extra notes. Do you want to read together, or should I just send them?',
    opts: () => [{ id: 'read', label: 'Read together', small: '+Test prep, −Energy' }, { id: 'send', label: '“Just send them”' }, { id: 'no', label: '“I’m tired today”' }],
    pick(s, n, id) { if (id === 'read') { s.knowledge = clamp((s.knowledge || 0) + 6, 0, 100); s.energy = clamp((s.energy ?? 60) - 5, 0, 100); return { up: shift(s, n, 7), say: 'That was good. You ask better questions than the lecturer answers.', note: '+6 Test prep, −5 Energy', kind: 'good' }; } if (id === 'send') { s.knowledge = clamp((s.knowledge || 0) + 3, 0, 100); return { up: shift(s, n, 2), say: 'Sent. Please actually open it.', note: '+3 Test prep' }; } return { say: 'Rest then. Tomorrow.' }; } },
  tip: { icon: '🧓', data: (s, n) => ({ q: hash(`${n}:${s.day}:tip`) % TIPS.length }), say: (s, n, x) => `My junior, come here. ${TIPS[x.q]}`,
    opts: () => [{ id: 'yes', label: 'Thank you, sir' }, { id: 'yab', label: '“When are YOU graduating?”' }],
    pick(s, n, id) { if (id === 'yes') { s.knowledge = clamp((s.knowledge || 0) + 2, 0, 100); return { up: shift(s, n, 4), say: 'You’ll go far. Don’t go as slowly as me.', note: '+2 Test prep' }; } s.fun = clamp((s.fun ?? 60) + 4, 0, 100); remember(s, n, 'laughed'); return { up: shift(s, n, 3), say: 'HA! The school will graduate before me.', note: '+4 Fun' }; } },
  checkin: { icon: '💛', when: (s, w, n) => (s.rel?.[n]?.pts || 0) >= 10, say: (s, n) => (studentBy(n).lead ? 'I don’t need anything. I just wanted to know if you’re okay. …Why are you looking at me like that?' : 'I was thinking about you. How are you, really?'),
    opts: () => [{ id: 'good', label: '“I’m good. Thank you”' }, { id: 'hard', label: '“It’s been hard”' }, { id: 'sus', label: '“What do you want?” 😂' }],
    pick(s, n, id) { if (id === 'hard') { s.fun = clamp((s.fun ?? 60) + 8, 0, 100); s.social = clamp((s.social ?? 60) + 8, 0, 100); return { up: shift(s, n, 7), say: 'Then let’s sit for a while. You don’t have to talk.', note: '+8 Fun, +8 Social', kind: 'good' }; } s.social = clamp((s.social ?? 60) + 5, 0, 100); if (id === 'sus') { remember(s, n, 'laughed'); return { up: shift(s, n, 3), say: 'NOTHING! Can’t a person care?! 😂' }; } return { up: shift(s, n, 4), say: 'Good. I just wanted to hear it from you.', note: '+5 Social' }; } },
  // Things that follow from what you did before.
  back: { icon: '💵', follow: true, say: (s, n) => `Your money. I said I’d bring it, and I’ve brought it. ${cash(feelingsOf(s, n).owes?.amt || 0)}.`,
    opts: (s, n) => [{ id: 'take', label: `Take ${cash(feelingsOf(s, n).owes?.amt || 0)}` }, { id: 'keep', label: '“Keep it. You need it more”' }],
    pick(s, n, id) { if (!feelingsOf(s, n).owes) return { say: 'We’re settled already.' }; if (id === 'take') return { ...repaid(s, n), say: 'Complete. Thank you for trusting me.' }; delete feelingsOf(s, n).owes; remember(s, n, 'lent'); return { up: shift(s, n, 15), say: 'You’re serious? …I don’t know what to say. Thank you.' }; } },
  excuse: { icon: '🙈', follow: true, say: (s, n) => `About that ${cash(feelingsOf(s, n).owes?.amt || 0)}… something came up. Can you give me small time?`,
    opts: () => [{ id: 'ok', label: '“Take your time”' }, { id: 'now', label: '“I want my money”' }, { id: 'free', label: '“Forget it”' }],
    pick(s, n, id, x, rng) {
      const w = feelingsOf(s, n); if (!w.owes) return { say: 'We’re settled already.' };
      if (id === 'now') return nag(s, n, rng);
      if (id === 'free') { delete w.owes; return { up: shift(s, n, 10), say: 'You’re a good person. I’ll not forget it. I mean it this time.' }; }
      w.owes.due = s.day + 3; w.owes.will = rng() < studentBy(n).pays + .2; return { up: shift(s, n, 3), say: 'Thank you. I was scared to even come.' };
    } },
  thanks: { icon: '🍛', follow: true, say: () => 'You helped me, so I came to help you. I brought food, and I did extra notes. Pick one.',
    opts: () => [{ id: 'food', label: 'The food', small: '+20 Food' }, { id: 'notes', label: 'The notes', small: '+5 Test prep' }, { id: 'no', label: '“You don’t have to”' }],
    pick(s, n, id) { if (id === 'food') { s.hunger = clamp((s.hunger ?? 60) + 20, 0, 100); return { up: shift(s, n, 3), say: 'Finish it. I’m watching you.', note: '+20 Food', kind: 'good' }; } if (id === 'notes') { s.knowledge = clamp((s.knowledge || 0) + 5, 0, 100); return { up: shift(s, n, 3), say: 'It’s everything from this week.', note: '+5 Test prep', kind: 'good' }; } return { up: shift(s, n, 6), say: 'I know I don’t have to. That’s why I came.' }; } },
  result: { icon: '📣', follow: true, say: (s, n, x) => `About what I asked you: ${x.win ? ADVICE[x.q].win : ADVICE[x.q].lose}`,
    opts: (s, n, x) => (x.win ? [{ id: 'yay', label: '“I told you!”' }, { id: 'soft', label: '“It was all you”' }] : [{ id: 'sorry', label: '“I’m sorry. My advice was bad”' }, { id: 'laugh', label: 'Laugh 😂' }]),
    pick(s, n, id, x, rng) { if (x.win) { remember(s, n, 'helped', 'that advice'); return { up: shift(s, n, id === 'soft' ? 9 : 6), say: id === 'soft' ? 'See why I like you?' : 'Okay, don’t let it enter your head.' }; } if (id === 'sorry') return { up: shift(s, n, 4), say: 'It’s okay. I’m the one that asked at that hour.' }; const r = rng() < (studentBy(n).temper === 'laugh' ? .9 : .4); if (!r) remember(s, n, 'hurt'); shift(s, n, r ? 3 : -5); return { say: r ? 'Stop laughing! …Okay, it’s funny.' : 'It’s funny to you?' }; } },
  copied: { icon: '😬', follow: true, say: () => 'Please don’t be angry. The lecturer noticed our assignments are the same. I even copied your name.',
    opts: () => [{ id: 'laugh', label: 'Laugh it off' }, { id: 'vex', label: '“Never again”' }],
    pick(s, n, id) { s.knowledge = clamp((s.knowledge || 0) - 2, 0, 100); const r = id === 'laugh'; shift(s, n, r ? 5 : -2); return { say: r ? 'You’re laughing?! I’ve been shaking since morning!' : 'I deserve that. I’m really sorry.', note: '−2 Test prep' }; } },
  collect: { icon: '🧾', follow: true, say: (s, n) => `Hope you’ve not forgotten my ${cash(feelingsOf(s, n).lent?.amt || 0)}.`,
    opts: (s, n) => [{ id: 'pay', label: `Pay ${cash(feelingsOf(s, n).lent?.amt || 0)}`, off: s.money < (feelingsOf(s, n).lent?.amt || 0) }, { id: 'time', label: '“Give me small time”' }, { id: 'dodge', label: '“Which money?”' }],
    pick(s, n, id) { const w = feelingsOf(s, n); if (!w.lent) return { say: 'We’re settled already.' }; if (id === 'pay') return payBack(s, n); w.lent.asks = (w.lent.asks || 0) + 1; shift(s, n, id === 'dodge' ? -9 : w.lent.asks > 1 ? -5 : -1); if (id === 'dodge') { remember(s, other(s, n, 'heard'), 'heard'); return { say: 'Which money?! WHICH MONEY?! Everybody will hear this.', kind: 'bad' }; } return { say: w.lent.asks > 1 ? 'You said that the last time.' : 'Okay. But I’m counting the days.' }; } },
};
export const ASK_IDS = Object.keys(ASKS);
// night-out.js brings its own.
export const addAsk = (id, ask) => { ASKS[id] = ask; };
export const askIcon = (id) => ASKS[id]?.icon || '💬';

// ---------- Beating around the bush ----------
// Segun and Ifeoma never say it straight in a text. You can play along, or make them say it.
const LEAD = { Segun: ['My personnn! How far? 😁', 'You’ve been scarce o. How’s school?', 'So… have you eaten?'], Ifeoma: ['Hiii 🥹 how is your day?', 'And your health? And your roommate?', 'You looked so nice yesterday sha.'] };
const ALONG = ['I’m good! You?', 'Fine o. And you?', 'Yes… why? 👀'];

// ---------- Who comes to you, and when ----------
export const askNow = (s) => s.cast?.ask || null;
export const textAsk = (s, name) => { const a = askNow(s); return a?.via === 'text' && (!name || a.who === name) ? a : null; };
export const freeForAsk = (s, via) => { const c = castOf(s); castDay(s); return !c.ask && (c[via] || 0) < PER_DAY[via] && now(s) - (c.last ?? -999) >= GAP; };
// Something left over from before comes first; then the people you know; then anybody.
export function nextAsk(s, via, names, rng = Math.random) {
  const c = castOf(s), can = (n) => names.includes(n) && feelOf(s, n) > -25;
  const due = c.later.findIndex((l) => l.day <= s.day && can(l.who));
  if (due >= 0) { const [l] = c.later.splice(due, 1); return start(s, l.who, l.id, via, l.x || {}, rng); }
  for (const n of names) { const w = c.who[n]; if (!w || !can(n)) continue; if (w.owes && w.owes.due <= s.day && w.owes.tried !== s.day) { w.owes.tried = s.day; return start(s, n, w.owes.will ? 'back' : 'excuse', via, {}, rng); } if (w.lent && s.day - w.lent.day >= 2 && w.lent.tried !== s.day) { w.lent.tried = s.day; return start(s, n, 'collect', via, {}, rng); } }
  const pool = names.filter((n) => can(n) && !vexed(s, n) && c.who[n]?.came !== s.day); if (!pool.length) return null;
  const weight = (n) => 1 + Math.min(4, (s.rel?.[n]?.pts || 0) / 20); let r = rng() * pool.reduce((a, n) => a + weight(n), 0);
  return startAny(s, pool.find((n) => (r -= weight(n)) < 0) || pool[0], via, rng);
}
// Something this person would ask you for.
export function startAny(s, who, via, rng = Math.random) {
  const m = studentBy(who), w = feelingsOf(s, who);
  const list = [...m.asks.filter((id) => !(id === w.last && new Set(m.asks).size > 1)), ...(w.feel >= 12 ? ['checkin'] : [])].filter((id) => !ASKS[id].when || ASKS[id].when(s, w, who));
  return list.length ? start(s, who, list[Math.floor(rng() * list.length)], via, null, rng) : null;
}
export function start(s, who, id, via, x = null, rng = Math.random) {
  const c = castOf(s), A = ASKS[id], w = feelingsOf(s, who); castDay(s);
  c.ask = { who, id, via, x: x || A.data?.(s, who, rng) || {}, at: now(s), step: via === 'text' && LEAD[who] && !A.follow && id !== 'checkin' ? 0 : -1 };
  c.last = now(s); c[via] = (c[via] || 0) + 1; w.came = s.day; if (!A.follow) w.last = id;
  relOf(s, who).title ??= 'Student';
  if (via === 'text') say(s, who, lineNow(s));
  return c.ask;
}
export function lineNow(s) { const a = askNow(s); return !a ? '' : a.step >= 0 ? LEAD[a.who][a.step] : ASKS[a.id].say(s, a.who, a.x); }
export function choices(s) {
  const a = askNow(s); if (!a) return [];
  if (a.step >= 0) return [{ id: 'along', label: ALONG[a.step] }, { id: 'straight', label: 'Go straight to the point 😂' }, { id: 'air', label: 'Leave them on read' }];
  return [...ASKS[a.id].opts(s, a.who, a.x), ...(a.via === 'text' ? [{ id: 'air', label: 'Leave them on read' }] : [])];
}
// The text log is the same one the Chats app already keeps.
function say(s, name, text, me = false) { const d = (s.dm ??= { read: {}, log: {}, replied: {} }), log = (d.log[name] ??= []); log.push({ day: s.day, ...(me ? { me: true } : {}), text }); d.log[name] = log.slice(-14); }
// Your answer. Says what they reply, and `more` when they have not reached the point yet.
export function answer(s, id, rng = Math.random) {
  const a = askNow(s); if (!a) return null;
  const o = choices(s).find((x) => x.id === id); if (!o || o.off) return null;
  const c = castOf(s), text = a.via === 'text';
  if (id === 'air') { c.ask = null; remember(s, a.who, 'aired'); shift(s, a.who, -2); return { who: a.who, say: '', aired: true }; }
  if (text) say(s, a.who, o.label.replace(/^“(.*)”$/, '$1'), true);
  if (a.step >= 0) {
    if (id === 'straight') { a.step = -1; say(s, a.who, '😂😂 You know me too well. Okay okay.'); } else { a.step += 1; if (a.step >= LEAD[a.who].length) { a.step = -1; shift(s, a.who, 2); } }
    say(s, a.who, lineNow(s)); return { who: a.who, say: lineNow(s), more: true };
  }
  c.ask = null;
  const r = ASKS[a.id].pick(s, a.who, id, a.x, rng);
  if (text) say(s, a.who, r.say);
  return { who: a.who, ...r };
}
// They got tired of waiting. A text left all day is remembered; walking past somebody is not.
export function giveUp(s) { const a = askNow(s); if (!a) return null; castOf(s).ask = null; if (a.via === 'text') { remember(s, a.who, 'aired'); shift(s, a.who, -2); } return a; }
export const stale = (s) => { const a = askNow(s); return !!a && (now(s) - a.at > (a.via === 'text' ? TEXT_LIFE : 5) || now(s) < a.at); };

// What they answer when you type something yourself.
export function typed(s, name, text) {
  const m = studentBy(name), t = text.toLowerCase(); if (!m) return null;
  if (/sorry|forgive|pele/.test(t) && feelOf(s, name) < 0) return sorry(s, name).say;
  if (vexed(s, name)) return m.temper === 'bite' ? 'Seen.' : 'I’m not in the mood to talk.';
  if (/how are|how far|how you dey|you good/.test(t)) return moodOf(name, s.day).id === 'low' ? 'I’m managing. Come and see me if you’re around.' : 'I’m good o. And you?';
  if (/money|borrow|dash|\b2k\b/.test(t)) return m.asks.includes('money') ? 'You’re asking ME? 😂😂' : 'Come and see me and let’s talk about it.';
  if (/love|miss you/.test(t)) return 'Ah-ah! 🙈';
  if (/good (morning|night|evening|afternoon)/.test(t)) return 'Same to you 😊';
  return pick(m.txt, text + s.day);
}

// Which of them are inside a place now: those whose day brings them there, plus one or two whose favourite spot it is.
const SPOTS = { library: ['Ibrahim', 'Zainab', 'Aisha', 'Ifeoma'], cafeteria: ['Obinna', 'Chidi', 'Kemi', 'Segun', 'Tunde'], sports: ['Yusuf', 'Musa', 'Amaka'], sug: ['Musa', 'Ngozi', 'Chidi'], market: ['Hauwa', 'Emeka', 'Obinna'], ict: ['Aisha', 'Segun'], health: ['Sani'] };
export function inside(place, kind, { day, minute, gender = null }) {
  const h = Math.floor(minute / 120), out = (SPOTS[kind] || []).filter((n) => hash(`${n}:${day}:${h}:in`) % 3);
  const home = STUDENTS.filter((m) => m.home === place && (minute >= 1140 || minute < 480 || hash(`${m.name}:${day}:${h}:home`) % 3 === 0)).map((m) => m.name);
  const any = ['faculty', 'halls', 'senate'].includes(kind) ? STUDENTS.filter((m) => hash(`${m.name}:${place}:${day}:${h}`) % 9 === 0).map((m) => m.name) : [];
  return [...new Set([...out, ...home, ...any])].filter((n) => !gender || studentBy(n).gender === gender).slice(0, 4);
}
