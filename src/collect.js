// The Campus Album (collectible cards that drop while you play) and the Campus Ladder
// (your climb from fresher to graduate). Pure game logic, testable in Node.
import { semesterOf } from './life.js';
import { friendsCount } from './social.js';
import { levelOf } from './academics.js';

// ---------- Album ----------
// Each card: [id, name, icon, rarity, how you get it]. Rarity sets the frame and how often it drops.
export const SETS = [
  { id: 'spots', name: 'Campus Spots', icon: 'classical', reward: 5000, cards: [
    ['library', 'The Library', 'books', 'common', 'Go inside the library'],
    ['cafeteria', 'The Cafeteria', 'plate', 'common', 'Go inside the cafeteria'],
    ['sports', 'Sports Complex', 'stadium', 'common', 'Go inside the sports complex'],
    ['senate', 'Senate Building', 'classical', 'rare', 'Go inside the Senate Building'],
    ['health', 'Health Centre', 'hospital', 'common', 'Go inside the health centre'],
    ['sug', 'SUG Building', 'gist', 'rare', 'Go inside the SUG building'],
    ['hostel', 'Hostel Life', 'house', 'common', 'Go inside any hostel'],
    ['faculty', 'Lecture Hall', 'office', 'common', 'Go inside any faculty'],
  ] },
  { id: 'people', name: 'Campus People', icon: 'whatsapp', reward: 5000, cards: [
    ['lecturer', 'The Lecturer', 'scroll', 'rare', 'Talk to a lecturer'],
    ['cook', 'Mama Put', 'chow', 'common', 'Talk to a cook'],
    ['porter', 'Hostel Porter', 'key', 'common', 'Talk to a porter'],
    ['driver', 'Keke Driver', 'keke', 'common', 'Talk to a keke driver'],
    ['librarian', 'The Librarian', 'books', 'common', 'Talk to the librarian'],
    ['nurse', 'The Nurse', 'hospital', 'common', 'Talk to the nurse'],
    ['coach', 'The Coach', 'ball', 'rare', 'Talk to the coach'],
    ['mamagate', 'Mama Gate', 'crown', 'legendary', 'Talk to Mama Gate at the Main Gate'],
  ] },
  { id: 'moments', name: 'Campus Moments', icon: 'party', reward: 8000, cards: [
    ['first-lecture', 'First Lecture', 'memo', 'common', 'Attend a lecture'],
    ['first-keke', 'First Keke Ride', 'keke', 'common', 'Take a keke'],
    ['blackout', 'NEPA Took Light', 'candle', 'common', 'Be around when NEPA takes light'],
    ['goal', 'Goal!', 'ball', 'rare', 'Watch a goal at the sports complex'],
    ['owambe', 'Owambe Vibes', 'dancer', 'rare', 'Enjoy a party, rag day or faculty week'],
    ['a-grade', 'Straight A', 'trophy', 'legendary', 'Score an A in a test'],
    ['first-friend', 'New Padi', 'heart', 'common', 'Make your first friend'],
    ['fees-paid', 'Fees Paid', 'receipt', 'rare', 'Get your school fees paid'],
  ] },
  { id: 'seasons', name: 'Campus Seasons', icon: 'xmas', reward: 30000, cards: [
    ['season-xmas', 'Christmas on Campus', 'xmas', 'legendary', 'Finish the Christmas on Campus season'],
    ['season-harmattan', 'Harmattan Week', 'wind', 'legendary', 'Finish the Harmattan Week season'],
    ['season-grind', 'Exam Grind', 'pencil', 'legendary', 'Finish the Exam Grind season'],
  ] },
  { id: 'town', name: 'Out & About', icon: 'cityscape', reward: 6000, cards: [
    ['gate', 'The Main Gate', 'flag', 'common', 'Walk through the Main Gate'],
    ['keke', 'Keke Park', 'keke', 'common', 'Visit the keke park'],
    ['giri', 'Giri', 'house', 'common', 'Go to Giri'],
    ['iddo', 'Iddo', 'tree', 'common', 'Go to Iddo'],
    ['gwagwalada', 'Gwagwalada', 'cityscape', 'rare', 'Go to Gwagwalada'],
  ] },
];
export const RARITY = { common: { name: 'Common', chance: 0.55 }, rare: { name: 'Rare', chance: 0.35 }, legendary: { name: 'Legendary', chance: 0.25 } };
const ALL = SETS.flatMap((S) => S.cards.map(([id, name, icon, rarity, how]) => ({ id, name, icon, rarity, how, set: S.id })));
export const cardById = (id) => ALL.find((c) => c.id === id);
export const albumOf = (s) => (s.album ??= { cards: {}, sets: [] });
export const setProgress = (s, S) => { const A = albumOf(s); const have = S.cards.filter(([id]) => A.cards[id]).length; return { have, total: S.cards.length, pct: have / S.cards.length }; };
export const albumTotal = (s) => ({ have: Object.keys(albumOf(s).cards).filter(cardById).length, total: ALL.length });

// Try for a card. Moments always drop the first time; spots and people drop by rarity.
// Returns null, or { card, isNew, msg, reward? } where reward is set money for a finished set.
export function dropCard(s, id, { sure = false, rnd = Math.random() } = {}) {
  const c = cardById(id); if (!c) return null;
  const A = albumOf(s), have = A.cards[id];
  if (!sure && rnd > RARITY[c.rarity].chance * (have ? 0.3 : 1)) return null;
  if (sure && have) return null;
  A.cards[id] = { n: (have?.n || 0) + 1, day: have?.day || s.day || 1 };
  A.last = id;
  if (have) return { card: c, isNew: false, msg: `🃏 Another “${c.name}” card. Duplicates are kept in your album.` };
  const S = SETS.find((x) => x.id === c.set), p = setProgress(s, S);
  const out = { card: c, isNew: true, msg: `🃏 New ${RARITY[c.rarity].name.toLowerCase()} card: “${c.name}” (${S.name} ${p.have}/${p.total})` };
  if (p.have === p.total && !A.sets.includes(S.id)) {
    A.sets.push(S.id);
    s.money = (s.money || 0) + S.reward;
    out.reward = S.reward;
    out.msg += ` Set complete: +₦${S.reward.toLocaleString('en-NG')}!`;
  }
  return out;
}

// ---------- Ladder ----------
const sumSem = (s, k) => Object.values(s.sem || {}).reduce((a, x) => a + (x?.[k] || 0), 0);
export const RUNGS = [
  { id: 'fresher', name: 'Fresher', icon: 'news', blurb: 'You just got admission. Welcome to UniAbuja!', ok: () => true },
  { id: 'settled', name: 'Settled In', icon: 'house', blurb: 'Survive your first two days on campus.', ok: (s) => (s.day || 1) >= 2, go: 'Keep playing', },
  { id: 'registered', name: 'Registered', icon: 'memo', blurb: 'Do your course registration at the Senate Building.', ok: (s) => !!s.registered, guide: 'senate' },
  { id: 'faithful', name: 'Lecture Faithful', icon: 'books', blurb: 'Attend 10 lectures.', ok: (s) => sumSem(s, 'lectures') >= 10, progress: (s) => [sumSem(s, 'lectures'), 10], app: 'timetable' },
  { id: 'known', name: 'Known Face', icon: 'whatsapp', blurb: 'Make 3 friends.', ok: (s) => friendsCount(s) >= 3, progress: (s) => [friendsCount(s), 3], app: 'chats' },
  { id: 'hustler', name: 'Hustler', icon: 'bag', blurb: 'Earn ₦30,000 in total.', ok: (s) => sumSem(s, 'earned') >= 30000, progress: (s) => [sumSem(s, 'earned'), 30000], app: 'hustle' },
  { id: 'celeb', name: 'Campus Celeb', icon: 'star', blurb: 'Reach 40 Clout.', ok: (s) => (s.clout || 0) >= 40, progress: (s) => [Math.round(s.clout || 0), 40], app: 'gist' },
  { id: 'stalite', name: 'Stalite (200L)', icon: 'chart', blurb: 'Make it to 200 Level.', ok: (s) => levelOf(s.day || 1) >= 200 },
  { id: 'final', name: 'Final Year', icon: 'crown', blurb: 'Make it to 400 Level.', ok: (s) => levelOf(s.day || 1) >= 400 },
  { id: 'graduate', name: 'Graduate', icon: 'mortar', blurb: 'Graduate with no carryovers.', ok: (s) => !!s.graduated },
];
// Your rung is the highest one you reached with every rung below it done too.
export function ladderOf(s) {
  let at = 0;
  while (at + 1 < RUNGS.length && RUNGS[at + 1].ok(s)) at++;
  return { at, rung: RUNGS[at], next: RUNGS[at + 1] || null, semester: semesterOf(s.day || 1) };
}
