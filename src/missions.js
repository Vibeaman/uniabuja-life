// Daily Hustles (LagosLife style): every game day you get three, one Grind (school and money),
// one Life (home and living) and one Link-up (people). Each pays money and XP (Rep); doing all
// three pays a bonus. One free swap a day. Levels come from Rep, grouped into Bronze, Silver, Gold.
// The check-in streak counts REAL days you come back, with freezes, milestones and a daily chest.
import { ate, bathed, cooked, hungOut, playedSport, printed, studied, wentToClass } from './deeds.js';
export const LEVELS = [[0, 'JJC'], [100, 'Fresher'], [300, 'Stalite'], [650, 'Big Boy / Big Girl'], [1100, 'Correct Person'], [1800, 'Final Year Legend'], [2800, 'Campus Legend'], [4200, 'Alumni Royalty']];
export const TIERS = [['Bronze', '#cd7f32'], ['Silver', '#c0c7d0'], ['Gold', '#f6b800']];
export const STREAK_REWARDS = [500, 700, 1000, 1200, 1500, 2000, 5000];
export const MILESTONES = [[7, 5000, 'One week'], [30, 20000, 'One month'], [100, 50000, 'Hundred days'], [365, 200000, 'One year']];
export const BONUS = { money: 3000, rep: 50 };
export const CATS = { grind: ['GRIND', '#f59e0b'], life: ['LIFE', '#22c55e'], link: ['LINK-UP', '#60a5fa'] };

const isAct = (e) => e.type === 'action';
// where: the place the Go button takes you ('home' = your residence, null = no trip).
const POOL = [
  // Grind
  { id: 'lecture', cat: 'grind', icon: '🎓', label: 'Attend a lecture', desc: 'Your department or GST', how: 'Check Timetable for the current venue, then tap the hall and choose Attend.', where: 'faculty', goal: 1, money: 1500, rep: 30, on: wentToClass, can: (s) => !(s.strike > 0) },
  { id: 'study', cat: 'grind', icon: '📚', label: 'Study for 2 hours', desc: 'Library, faculty or hostel', how: 'Any study action counts. The library is quietest.', where: 'library', goal: 120, unit: 'm', money: 1500, rep: 30, on: (e) => studied(e) && e.mins },
  { id: 'earn', cat: 'grind', icon: '💰', label: 'Make ₦3,000 hustling', desc: 'Any job, shift, gig or business', how: 'Open Hustle or Jobs on your phone, or work at the gate. Only the money you keep counts.', where: null, goal: 3000, unit: '₦', money: 2000, rep: 40, on: (e) => e.type === 'pay' && e.amt },
  { id: 'print', cat: 'grind', icon: '🖨️', label: 'Print or photocopy something', desc: 'Handouts, past questions or an assignment', how: 'Go to the library between 8 am and 10 pm and choose “Photocopy handouts” (₦300). Printing an assignment counts too.', where: 'library', goal: 1, money: 1000, rep: 25, on: printed },
  // Life
  { id: 'eat', cat: 'life', icon: '🍛', label: 'Chop two good meals', desc: 'Cafeteria, mama put or cook', how: 'Any meal counts: the cafeteria, a buka or your own pot.', where: 'cafeteria', goal: 2, money: 1000, rep: 20, on: ate },
  { id: 'bath', cat: 'life', icon: '🚿', label: 'Stay fresh', desc: 'Take a bath at home', how: 'Go home and take a bath (bring water if the taps are dry).', where: 'home', goal: 1, money: 500, rep: 15, on: bathed },
  { id: 'cook', cat: 'life', icon: '🍲', label: 'Cook at home', desc: 'Noodles, stew, anything', how: 'Go home and cook noodles. You need a pack of noodles: the hostel shop sells them.', where: 'home', goal: 1, money: 1200, rep: 25, on: cooked },
  { id: 'sleep', cat: 'life', icon: '😴', label: 'Get a full night\'s sleep', desc: 'Sleep properly at home', how: 'Sleep in your own bed.', where: 'home', goal: 1, money: 800, rep: 20, on: (e) => isAct(e) && e.sleep && (e.mins || 0) >= 300 },
  { id: 'keke', cat: 'life', icon: '🛺', label: 'Take 2 rides', desc: 'Keke, okada, bus or your car', how: 'Pick a place on the Map and choose Keke. It counts when you get down.', where: 'keke', goal: 2, money: 600, rep: 15, on: (e) => e.type === 'ride' },
  { id: 'gear', cat: 'life', icon: '🔦', label: 'Upgrade your room', desc: 'Buy furniture or gear', how: 'My Room on your phone, Decorate at home, or a shop in town. Anything you pay for counts.', where: null, goal: 1, money: 1500, rep: 30, on: (e) => e.type === 'buy' },
  // Link-up
  { id: 'chat', cat: 'link', icon: '💬', label: 'Gist with 3 students', desc: 'Walk up to anyone and talk', how: 'Walk up to any student and tap Chat (or press E).', where: 'cafeteria', goal: 3, money: 800, rep: 20, on: (e) => e.type === 'chat' },
  { id: 'hang', cat: 'link', icon: '🫶', label: 'Hang out with friends', desc: 'Cafeteria, SUG, hostel or off campus', how: 'Choose “Hang out with friends” at the cafeteria. Games and events with people count too.', where: 'cafeteria', goal: 1, money: 800, rep: 20, on: hungOut },
  { id: 'sport', cat: 'link', icon: '⚽', label: 'Five-a-side', desc: 'Football or the gym', how: 'Go to the Sports Complex and play.', where: 'sports', goal: 1, money: 800, rep: 20, on: playedSport },
  { id: 'friend', cat: 'link', icon: '📱', label: 'Check on a friend', desc: 'Send somebody a text', how: 'Phone → Friends, then tap Text. Replying in Chats or messaging a real player counts too. No friends yet? Greet a student first.', where: null, goal: 1, money: 600, rep: 15, on: (e) => e.type === 'text' },
];

function seeded(n) {
  let x = n * 9301 + 49297;
  return () => ((x = (x * 9301 + 49297) % 233280) / 233280);
}

export function level(rep = 0) {
  let i = 0;
  while (i + 1 < LEVELS.length && rep >= LEVELS[i + 1][0]) i++;
  const [base, name] = LEVELS[i];
  const next = LEVELS[i + 1]?.[0] ?? null;
  const [tier, color] = TIERS[Math.min(TIERS.length - 1, Math.floor(i / 3))];
  return { idx: i + 1, name, base, next, pct: next ? (rep - base) / (next - base) : 1, tier, color };
}

export const missionDef = (id) => POOL.find((m) => m.id === id);
export const poolOf = (cat) => POOL.filter((m) => m.cat === cat);

// New hustles for a new game day (one per category).
export function ensureDay(s) {
  s.rep ??= 0;
  if (s.ms?.day !== s.day || s.ms.list.some((m) => !missionDef(m.id))) {
    const r = seeded(s.day * 7 + (s.deptCode || 'X').charCodeAt(0));
    const pick = (cat) => { const p = poolOf(cat).filter((d) => !d.can || d.can(s)); return p[Math.floor(r() * p.length)].id; };
    s.ms = { day: s.day, list: ['grind', 'life', 'link'].map((c) => ({ id: pick(c), prog: 0, done: false })), bonus: false, swapped: false };
  }
  return [];
}

// One free swap a day: trade a hustle for another of the same kind.
export function swapHustle(s, i, rnd = Math.random) {
  const m = s.ms?.list[i];
  if (!m || m.done) return { ok: false, msg: 'You can only swap a hustle you have not finished.' };
  if (s.ms.swapped) return { ok: false, msg: 'You already used today\'s free swap.' };
  const options = poolOf(missionDef(m.id).cat).filter((d) => !s.ms.list.some((x) => x.id === d.id) && (!d.can || d.can(s)));
  if (!options.length) return { ok: false, msg: 'No other hustle to swap for.' };
  const d = options[Math.floor(rnd() * options.length)];
  if (s.ms.follow === m.id) delete s.ms.follow;
  s.ms.list[i] = { id: d.id, prog: 0, done: false };
  s.ms.swapped = true;
  return { ok: true, msg: `New hustle: ${d.label}` };
}

// Feed a game event; returns rewards earned (hustles completed, bonus, level ups).
export function track(s, e) {
  if (!s.ms) return [];
  const out = [];
  const before = level(s.rep).idx;
  for (const m of s.ms.list) {
    if (m.done) continue;
    const d = missionDef(m.id);
    const inc = d?.on(e);
    if (!inc) continue;
    m.prog = Math.max(0, Math.min(d.goal, m.prog + (typeof inc === 'number' ? inc : 1)));
    if (m.prog >= d.goal) {
      m.done = true;
      s.money += d.money;
      s.rep += d.rep;
      out.push({ msg: `Hustle done: ${d.label}! +₦${d.money.toLocaleString()} · +${d.rep} XP`, money: d.money, label: `Hustle: ${d.label}` });
    }
  }
  if (!s.ms.bonus && s.ms.list.every((m) => m.done)) {
    s.ms.bonus = true;
    s.money += BONUS.money;
    s.rep += BONUS.rep;
    out.push({ msg: `All 3 hustles done! Daily bonus +₦${BONUS.money.toLocaleString()} · +${BONUS.rep} XP`, money: BONUS.money, label: 'Daily hustle bonus' });
  }
  const after = level(s.rep);
  if (after.idx > before) out.push({ msg: `Level up! You are now "${after.name}" (Level ${after.idx}, ${after.tier}).`, levelUp: true });
  return out;
}

// ---------- Real-day check-in streak ----------
export const todayISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = (iso) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000);
// Call when the game opens. Returns reward messages (empty if already checked in today).
export function checkIn(s, today = todayISO()) {
  s.rep ??= 0;
  if (typeof s.checkin !== 'object' || !s.checkin) s.checkin = { last: null, count: 0, best: 0, freezes: 1 };
  const c = s.checkin;
  if (c.last === today) return [];
  const gap = c.last ? dayNum(today) - dayNum(c.last) : 99;
  const out = [];
  if (gap === 1) c.count += 1;
  else if (gap === 2 && c.freezes > 0) { c.freezes -= 1; c.count += 1; out.push({ msg: `❄️ A streak freeze saved your ${c.count - 1}-day streak.` }); }
  else c.count = 1;
  c.last = today; c.best = Math.max(c.best, c.count);
  s.streak = c.count;
  const money = STREAK_REWARDS[(c.count - 1) % 7];
  s.money += money; s.rep += 20;
  out.push({ msg: `🔥 Day ${c.count} streak! Check-in reward +₦${money.toLocaleString()} · +20 XP`, money, label: 'Daily check-in' });
  for (const [days, bonus, name] of MILESTONES) if (c.count === days) {
    s.money += bonus; c.freezes = Math.min(2, c.freezes + 1);
    out.push({ msg: `🏅 ${name} streak! +₦${bonus.toLocaleString()} and a streak freeze`, money: bonus, label: `${name} streak` });
  }
  return out;
}
export const tomorrowReward = (s) => STREAK_REWARDS[((s.checkin?.count || 0)) % 7];

// Daily chest: one per real day.
export const chestReady = (s, today = todayISO()) => s.chestDay !== today;
export function openChest(s, today = todayISO(), rnd = Math.random) {
  if (!chestReady(s, today)) return { ok: false, msg: 'Come back tomorrow for another chest.' };
  s.chestDay = today;
  const r = rnd();
  if (r < 0.55) { const amt = [1000, 1500, 2000, 3000, 5000][Math.floor(rnd() * 5)]; s.money += amt; return { ok: true, money: amt, label: 'Daily chest', msg: `🎁 Daily chest: +₦${amt.toLocaleString()}` }; }
  if (r < 0.8) { s.pantry = (s.pantry || 0) + 3; return { ok: true, msg: '🎁 Daily chest: 3 packs of noodles' }; }
  s.rep += 40; return { ok: true, msg: '🎁 Daily chest: +40 XP' };
}
