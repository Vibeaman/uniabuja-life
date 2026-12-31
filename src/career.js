import { hasPerk } from './perks.js';
// Part-time campus careers with levels and promotions, the skills they need, your two
// personality traits and your dream. Pure game logic (no DOM or 3D), testable in Node.
import { netWorth, ownedBiz, backgroundOf } from './economy.js';
import { furnitureById } from './rooms.js';
import { friendsCount, CLOSE_PTS } from './social.js';
import { logTx } from './ledger.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');

// ---------- Skills ----------
export const SKILLS = [
  { id: 'tech', name: 'Tech', icon: '💻' }, { id: 'writing', name: 'Writing', icon: '✍️' }, { id: 'cooking', name: 'Cooking', icon: '🍳' },
  { id: 'creative', name: 'Creative', icon: '🎨' }, { id: 'teaching', name: 'Teaching', icon: '📖' }, { id: 'business', name: 'Business', icon: '📈' },
  { id: 'fitness', name: 'Fitness', icon: '🏃' },
];
export const SKILL_XP = [0, 20, 50, 100, 170, 260, 370, 500, 650, 820]; // XP needed for levels 1–10
export const MAX_SKILL = SKILL_XP.length;
export const skillById = (id) => SKILLS.find((k) => k.id === id);
export function skillLevel(s, id) {
  const xp = s.skills?.[id] || 0;
  let l = 1; while (l < MAX_SKILL && xp >= SKILL_XP[l]) l++;
  return l;
}
export function skillProgress(s, id) {
  const l = skillLevel(s, id), xp = s.skills?.[id] || 0;
  if (l >= MAX_SKILL) return 1;
  return (xp - SKILL_XP[l - 1]) / (SKILL_XP[l] - SKILL_XP[l - 1]);
}
// Returns the new level when you level up, otherwise 0.
export function addSkill(s, id, xp) {
  if (!skillById(id) || !(xp > 0)) return 0;
  s.skills ??= {};
  const before = skillLevel(s, id);
  s.skills[id] = (s.skills[id] || 0) + Math.round(xp * (backgroundOf(s).learn || 1) * (hasPerk(s, 'skill') ? 1.2 : 1));
  const after = skillLevel(s, id);
  return after > before ? after : 0;
}

// ---------- Personality traits (pick two) ----------
export const TRAITS = [
  { id: 'bookworm', name: 'Bookworm', icon: '📖', blurb: 'Learn 15% more from studying and lectures.' },
  { id: 'hustler', name: 'Hustler', icon: '💼', blurb: 'Earn 15% more from jobs, shifts and gigs.' },
  { id: 'butterfly', name: 'Social Butterfly', icon: '🦋', blurb: 'Social drops slower and friendships grow faster.' },
  { id: 'party', name: 'Party Starter', icon: '🎉', blurb: 'Fun activities give 50% more fun.' },
  { id: 'neat', name: 'Neat Freak', icon: '🧼', blurb: 'Hygiene drops slower.' },
  { id: 'fit', name: 'Fitness Freak', icon: '💪', blurb: 'Energy drops slower.' },
  { id: 'owl', name: 'Night Owl', icon: '🦉', blurb: 'Studying between 20:00 and 04:00 counts 25% more.' },
  { id: 'foodie', name: 'Foodie', icon: '🍲', blurb: 'Meals fill you up 20% more and are a little fun.' },
  { id: 'street', name: 'Street-Smart', icon: '🧠', blurb: 'Haggle 15% off rides, the market and foodstuff.' },
];

// Things only some personalities do. `at` is 'home' (hostel or lodge) or a building's action list.
const once = (id) => ({ cond: (s) => (s.traitDone || {})[id] !== s.day, condMsg: () => 'Once a day', mark: id });
export const TRAIT_ACTIONS = {
  bookworm: [{ at: 'library', label: '📖 Night class: reading marathon at the library', study: true, mins: 150, hours: [19, 22], fx: { knowledge: 18, energy: -14 }, msg: 'Three hours, two highlighters, zero distractions. Bookworm mode.', ...once('bw') }],
  owl: [{ at: 'home', label: '🦉 Overnight reading till daybreak (TDB)', home: true, read: true, mins: 240, fx: { knowledge: 22, energy: -22 }, msg: 'You read till the cocks crowed. The night is your time.', cond: (s) => { const h = s.minutes / 60; return (h >= 22 || h < 3) && (s.traitDone || {}).owl !== s.day; }, condMsg: () => 'Only between 22:00 and 03:00, once a night', mark: 'owl' }],
  street: [{ at: 'gate', label: '🧠 Buy & resell phone accessories at the gate', mins: 120, hours: [9, 19], earn: 2500, skill: { business: 8 }, fx: { energy: -6, social: 4 }, msg: 'You bought chargers cheap in Gwags and sold them at the gate. +₦2,500', ...once('street') }],
  butterfly: [{ at: 'home', label: '🦋 Throw a hangout for your floor', mins: 120, hours: [17, 23], cost: 1000, fx: { social: 25, fun: 15 }, clout: 3, msg: 'Small chops, music and gist. Everybody on your floor now knows your name.', ...once('bf') }],
  party: [{ at: 'home', label: '🎉 Host a room party (Fri & Sat)', mins: 180, hours: [20, 24], cost: 3000, fx: { fun: 40, social: 15, energy: -12 }, clout: 6, msg: 'Speaker, Chapman and fifteen people in one room. Legendary.', cond: (s) => [4, 5].includes((s.day - 1) % 7) && (s.traitDone || {}).party !== s.day, condMsg: () => 'Only on Friday and Saturday nights', mark: 'party' }],
  hustler: [{ at: 'faculty', label: '💼 Sell recharge cards & snacks in class', mins: 60, hours: [8, 16], earn: 1200, fx: { social: 3 }, msg: 'Airtime, gala and plantain chips. Sold out before the lecturer came in.', ...once('hus') }],
  neat: [{ at: 'home', label: '🧼 Run a laundry service for your floor', mins: 120, hours: [8, 18], earn: 1500, fx: { hygiene: -10, energy: -8 }, msg: 'Twelve shirts washed and ironed. Your floor smells like Hypo now. +₦1,500', ...once('neat') }],
  foodie: [{ at: 'home', label: '🍲 Cook for your floor (sell plates)', home: true, mins: 90, cost: 2000, earn: 4000, fx: { social: 10, energy: -6 }, msg: 'Jollof for the whole floor. The plates sold out in ten minutes. +₦4,000', ...once('food') }],
  fit: [{ at: 'sports', label: '💪 Lead the morning jog club', mins: 60, hours: [6, 8], fx: { social: 12, energy: -8, fun: 6 }, clout: 2, msg: 'Twenty students followed you round the track at dawn.', ...once('fit') }],
};
// The trait actions you can do at a place. `key` is the building's action list.
export function traitActions(s, key) {
  const home = key === 'hostel' || key.startsWith('area-');
  return (s.traits || []).flatMap((id) => TRAIT_ACTIONS[id] || []).filter((a) => a.at === key || (a.at === 'home' && home)).map((a) => {
    const base = a.cond || (() => true);
    return { ...a, cond: (st) => base(st) && !(a.home && st.residence !== st.here), condMsg: (st) => (a.home && st.residence !== st.here ? 'Do this at home' : a.condMsg(st)), traitMark: a.mark };
  });
}
export const hasTrait = (s, id) => (s.traits || []).includes(id);
export function setTraits(s, ids) {
  const ok = [...new Set(ids)].filter((id) => TRAITS.some((t) => t.id === id)).slice(0, 2);
  if (ok.length !== 2) return { ok: false, msg: 'Pick two different traits.' };
  s.traits = ok;
  return { ok: true, msg: `Your traits: ${ok.map((id) => TRAITS.find((t) => t.id === id).name).join(' & ')}.` };
}
export function learnMult(s) {
  const h = (s.minutes || 0) / 60;
  return (hasTrait(s, 'bookworm') ? 1.15 : 1) * (hasTrait(s, 'owl') && (h >= 20 || h < 4) ? 1.25 : 1) * (backgroundOf(s).learn || 1);
}
export const earnMult = (s) => (hasTrait(s, 'hustler') ? 1.15 : 1) * (backgroundOf(s).earn || 1);
export const funMult = (s) => (hasTrait(s, 'party') ? 1.5 : 1);
// Multipliers on how fast needs drop.
export const decayMult = (s) => ({ social: hasTrait(s, 'butterfly') ? 0.6 : 1, hygiene: hasTrait(s, 'neat') ? 0.6 : 1, energy: hasTrait(s, 'fit') ? 0.85 : 1 });

// ---------- Careers ----------
export const CAREERS = [
  { id: 'cafe', name: 'Cafeteria crew', icon: '🍛', place: 'cafeteria', where: 'Cafeteria', skill: 'cooking', hours: [7, 20],
    levels: ['Dishwasher', 'Server', 'Cook', 'Head Cook', 'Cafeteria Manager'], pay: [1800, 2400, 3200, 4300, 5600],
    tasks: ['Wash the pots', 'Serve the lunch rush', 'Fry the plantain', 'Wipe the tables'] },
  { id: 'lab', name: 'Lab work', icon: '🔬', place: 'faculty', where: 'any faculty', skill: 'tech', hours: [9, 17],
    levels: ['Lab Attendant', 'Lab Assistant', 'Senior Lab Assistant', 'Lab Technologist', 'Chief Technologist'], pay: [2200, 2900, 3800, 5000, 6500],
    tasks: ['Set up the practical', 'Fix a computer', 'Label the samples', 'Lock up the equipment'] },
  { id: 'tutor', name: 'Tutoring', icon: '📖', place: 'library', where: 'Library', skill: 'teaching', hours: [10, 21],
    levels: ['Peer Tutor', 'Tutorial Leader', 'Lead Tutor', 'Tutorial Coordinator', 'Academic Coach'], pay: [2000, 2700, 3600, 4800, 6200],
    tasks: ['Explain past questions', 'Mark the practice test', 'Help a struggling fresher', 'Prepare tomorrow’s notes'] },
  { id: 'registry', name: 'Registry office', icon: '🗂️', place: 'senate', where: 'Senate Building', skill: 'writing', hours: [8, 16],
    levels: ['Messenger', 'Filing Clerk', 'Admin Assistant', 'Executive Officer', 'Registry Head'], pay: [1900, 2500, 3300, 4400, 5800],
    tasks: ['Deliver memos', 'File the transcripts', 'Type the minutes', 'Calm the queue'] },
  { id: 'photo', name: 'Campus photography', icon: '📸', place: 'sug', where: 'SUG Building', skill: 'creative', hours: [10, 22],
    levels: ['Phone Snapper', 'Event Photographer', 'Studio Photographer', 'Brand Photographer', 'Creative Director'], pay: [2000, 2800, 3700, 4900, 6400],
    tasks: ['Shoot the SUG event', 'Edit the pictures', 'Design the flyer', 'Post on the campus page'] },
  { id: 'pos', name: 'POS & agency banking', icon: '💳', place: 'gate', where: 'Main Gate', skill: 'business', hours: [8, 20],
    levels: ['Cash Runner', 'POS Attendant', 'POS Agent', 'Super Agent', 'Agency Banking Boss'], pay: [2000, 2700, 3600, 4700, 6200],
    tasks: ['Count the cash', 'Run the withdrawals', 'Sort a failed transfer', 'Balance the books'] },
  { id: 'coach', name: 'Sports & fitness', icon: '⚽', place: 'sports', where: 'Sports Complex', skill: 'fitness', hours: [6, 19],
    levels: ['Ball Boy/Girl', 'Assistant Trainer', 'Gym Instructor', 'Team Coach', 'Head of Sports'], pay: [1700, 2400, 3300, 4400, 5800],
    tasks: ['Set out the cones', 'Lead the warm-up', 'Train the faculty team', 'Pack up the kit'] },
];
export const JOB_SKILL = [1, 2, 4, 6, 8]; // skill level needed for each job level
export const JOB_SHIFTS = [3, 4, 5, 6]; // shifts at a level before you can be promoted
export const SHIFT_MINS = 180, TASKS = 4, FULL_BONUS = 0.15;
export const careerById = (id) => CAREERS.find((c) => c.id === id);
export const jobTitle = (s) => (s.job ? careerById(s.job.id).levels[s.job.level] : null);

export function applyJob(s, id) {
  const C = careerById(id);
  if (!C) return { ok: false, msg: 'Unknown job.' };
  if (s.job?.id === id) return { ok: false, msg: `You already work as ${jobTitle(s)}.` };
  if (s.job) return { ok: false, msg: `Quit your job as ${jobTitle(s)} first. One job at a time.` };
  s.job = { id, level: 0, shifts: 0, total: 0, lastShift: 0 };
  return { ok: true, msg: `You got the job: ${C.levels[0]}! Work shifts at the ${C.where}, ${String(C.hours[0]).padStart(2, '0')}:00–${C.hours[1]}:00.` };
}
export function quitJob(s) {
  if (!s.job) return { ok: false, msg: 'You do not have a job.' };
  const t = jobTitle(s); s.job = null;
  return { ok: true, msg: `You quit your job as ${t}.` };
}

// The "Work your shift" action, offered only at your job's building.
export function shiftAction(s, placeKey) {
  if (!s.job) return null;
  const C = careerById(s.job.id);
  if (!C || C.place !== placeKey) return null;
  return {
    label: `Work your shift: ${C.levels[s.job.level]}`, mins: SHIFT_MINS, hours: C.hours, fx: { energy: -12, hunger: -6 }, shift: true,
    cond: (st) => st.job?.lastShift !== st.day, condMsg: () => 'You already worked today. Come back tomorrow.',
    run: (st, ctx) => workShift(st, ctx.rng, ctx.mood?.score ?? 60),
  };
}

export function workShift(s, rng = Math.random, moodScore = 60) {
  const J = s.job, C = careerById(J.id), sk = skillLevel(s, C.skill);
  const p = clamp(0.5 + 0.05 * sk + (moodScore - 50) / 200, 0.2, 0.95);
  const done = C.tasks.map(() => rng() < p);
  const n = done.filter(Boolean).length;
  const base = C.pay[J.level] * earnMult(s);
  const pay = Math.round(base * (n === TASKS ? 1 + FULL_BONUS : n <= 1 ? 0.8 : 1));
  s.money += pay; logTx(s, `Shift pay: ${C.levels[J.level]}`, pay, 'hustle');
  J.shifts += 1; J.total += pay; J.lastShift = s.day; J.allShifts = (J.allShifts || 0) + 1;
  const up = addSkill(s, C.skill, 6 + 2 * n);
  let msg = `${n}/${TASKS} tasks done: ${C.tasks.map((t, i) => (done[i] ? '✓ ' : '✗ ') + t).join(', ')}. +${money(pay)}` +
    (n === TASKS ? ' (+15% bonus for all tasks!)' : n <= 1 ? ' (your manager docked your pay)' : '');
  if (up) msg += ` ${skillById(C.skill).icon} ${skillById(C.skill).name} is now level ${up}.`;
  let kind = n >= 3 ? 'good' : n <= 1 ? 'bad' : 'warn', promoted = false;
  if (J.level < C.levels.length - 1 && J.shifts >= JOB_SHIFTS[J.level]) {
    const need = JOB_SKILL[J.level + 1];
    if (skillLevel(s, C.skill) >= need) {
      J.level += 1; J.shifts = 0; promoted = true; kind = 'good';
      J.best = Math.max(J.best || 0, J.level);
      msg += ` 🎉 PROMOTED to ${C.levels[J.level]}! Pay is now ${money(Math.round(C.pay[J.level] * earnMult(s)))} a shift.`;
    } else msg += ` Your boss wants ${skillById(C.skill).name} level ${need} before promoting you.`;
  }
  s.topJobLevel = Math.max(s.topJobLevel || 0, J.level);
  return { msg, kind, pay, tasks: n, promoted };
}

// Practice actions that train a skill. Added to the buildings' action lists by the game.
export const TRAINING = {
  library: [{ label: 'Practise coding on the e-library computers', mins: 90, hours: [8, 22], skill: { tech: 12 }, fx: { knowledge: 2, energy: -6 }, msg: 'You built a small website. The e-library Wi-Fi even behaved.' },
    { label: 'Write an article for the campus magazine', mins: 90, hours: [8, 22], skill: { writing: 12 }, fx: { energy: -5 }, msg: 'Your article on hostel water made the editor laugh.' }],
  cafeteria: [{ label: 'Learn to cook in the kitchen', mins: 60, hours: [7, 20], skill: { cooking: 12 }, fx: { hunger: 10, energy: -5 }, msg: 'The cook showed you how to make proper jollof. No more burnt pot.' }],
  sug: [{ label: 'Design flyers on the SUG computer', mins: 90, hours: [9, 21], skill: { creative: 12 }, fx: { energy: -5, fun: 4 }, msg: 'Your flyer design is clean. Even the SUG president liked it.' }],
  gate: [{ label: 'Learn the trade from the POS traders', mins: 60, hours: [8, 20], skill: { business: 10 }, fx: { social: 3, energy: -3 }, msg: 'Buy low, sell high, and never give credit to a friend.' }],
  sports: [{ label: 'Train at the gym', mins: 60, hours: [6, 20], skill: { fitness: 12 }, fx: { energy: -10, hygiene: -15, fun: 5 }, msg: 'Push-ups, squats and a lot of sweat.' }],
  faculty: [{ label: 'Help in the computer lab', mins: 60, hours: [9, 17], skill: { tech: 8 }, fx: { knowledge: 2, energy: -4 }, msg: 'You fixed three computers and learnt a new trick.' }],
  hostel: [{ label: 'Read a business book', home: true, mins: 60, skill: { business: 6 }, fx: { energy: -3 }, msg: '“Rich Dad Poor Dad” again. Small small, you dey learn.' }],
};

// ---------- Dreams ----------
// Count existing achievements across semesters, including saves made before these dreams.
const total = (s, key) => Object.values(s.sem || {}).reduce((n, sem) => n + (sem[key] || 0), 0);
const distinct = (s, key) => new Set(Object.values(s.sem || {}).flatMap(sem => Object.keys(sem[key] || {}))).size;
function goal(id, name, icon, blurb, target, read, unit) {
  return { id, name, icon, blurb, progress(s) {
    const value = read(s);
    const text = unit === '₦' ? money(value) + ' / ' + money(target) : value + '/' + target + ' ' + unit;
    return { pct: clamp(value / target, 0, 1), text, done: value >= target };
  } };
}
function mastery(id, name, tip) {
  const skill = skillById(id);
  return goal(id, name, skill.icon, 'Reach level 8 in ' + skill.name + '. ' + tip, 8, s => skillLevel(s, id), skill.name + ' level');
}

export const DREAM_GROUPS = {
  'Academics': [
    { id: 'firstclass', name: 'First Class', icon: '🏅', blurb: 'Reach a CGPA of 4.50 or more after at least 6 tests.' },
    goal('distinction', 'Star Student', '💯', 'Earn an A on 5 tests.', 5, s => (s.grades || []).filter(g => g.points === 5).length, 'A grades'),
    goal('attendance', 'Front Row Regular', '🙋', 'Attend 30 lectures.', 30, s => total(s, 'lectures'), 'lectures'),
    goal('study', 'Library Legend', '📚', 'Log 20 hours of study outside lectures.', 1200, s => total(s, 'studyMins'), 'study minutes'),
    goal('deadlines', 'Deadline Champion', '📝', 'Submit 4 assignments.', 4, s => Object.values(s.assign || {}).filter(a => a.submitted).length, 'assignments'),
    goal('certified', 'Beyond the Degree', '🎓', 'Earn 3 certificates in the Courses app.', 3, s => Object.values(s.courses || {}).filter(c => c.passed).length, 'certificates'),
  ],
  'Skills and talents': [
    mastery('tech', 'Campus Coder', 'Practise coding in the library.'),
    mastery('writing', 'Campus Journalist', 'Write for the campus magazine in the library.'),
    mastery('cooking', 'Jollof Champion', 'Learn to cook at the cafeteria.'),
    mastery('creative', 'Creative Director', 'Design flyers at the SUG Building.'),
    mastery('fitness', 'Varsity Athlete', 'Train at the gym.'),
    goal('versatile', 'All-Rounder', '🎯', 'Reach level 5 in 4 different skills.', 4, s => SKILLS.filter(k => skillLevel(s, k.id) >= 5).length, 'skills at level 5+'),
  ],
  'Money and careers': [
    { id: 'rich', name: 'Big Money', icon: '💰', blurb: 'Build a net worth of ₦20,000,000 (cash, savings and businesses).' },
    { id: 'mogul', name: 'Business Mogul', icon: '🏪', blurb: 'Own 3 businesses at the same time.' },
    { id: 'boss', name: 'Top of the Ladder', icon: '👔', blurb: 'Reach the top level of any job.' },
    goal('saver', 'Rainy Day Fund', '🏦', 'Build up ₦100,000 in UniBank savings.', 100000, s => s.savings || 0, '₦'),
    goal('shifts', 'Working Student', '💼', 'Complete 12 shifts at the same job.', 12, s => s.job?.allShifts || 0, 'shifts'),
    mastery('business', 'Market Strategist', 'Learn from the POS traders at the gate.'),
  ],
  'Friendship and leadership': [
    { id: 'president', name: 'SUG President', icon: '🏛️', blurb: 'Win the SUG presidential election.' },
    { id: 'celeb', name: 'Campus Celebrity', icon: '🌟', blurb: 'Have 8 friends or closer.' },
    goal('office', 'Student Advocate', '🗳️', 'Win an election for any SUG office.', 1, s => Number(!!s.sug?.history?.some(e => e.won)), 'election wins'),
    goal('circle', 'My Day Ones', '🤝', 'Have 4 close friends or best friends.', 4, s => friendsCount(s, CLOSE_PTS), 'close friends'),
    goal('love', 'Campus Sweethearts', '💕', 'Reach 100 friendship points with your partner.', 100, s => s.partner ? s.rel?.[s.partner]?.pts || 0 : 0, 'points with partner'),
    goal('helper', 'Campus Helper', '🫶', 'Complete 15 help requests for people on campus.', 15, s => total(s, 'jobs'), 'help requests'),
  ],
  'Campus life': [
    goal('sleuth', 'Campus Detective', '🔎', 'Solve 4 mysteries in the Mysteries app.', 4, s => s.cases?.solved?.length || 0, 'cases solved'),
    goal('games', 'Hostel Champion', '🎲', 'Win 10 hostel games.', 10, s => s.gameStats?.won || 0, 'wins'),
    goal('collector', 'Memory Keeper', '🃏', 'Collect 15 different album cards.', 15, s => Object.keys(s.album?.cards || {}).length, 'unique cards'),
    goal('explorer', 'Campus Explorer', '🗺️', 'Complete activities at 12 different places.', 12, s => distinct(s, 'places'), 'places'),
    goal('influence', 'Campus Influencer', '📣', 'Reach 80 Clout.', 80, s => s.clout || 0, 'Clout'),
    goal('decor', 'Dream Room', '🛋️', 'Buy 6 different furnishings for one room.', 6, s => Math.max(0, ...Object.values(s.rooms || {}).map(r => (r.owned || []).filter(id => furnitureById(id)?.price > 0).length + new Set(Object.values(r.things || {})).size)), 'furnishings'),
  ],
};
export const DREAMS = Object.values(DREAM_GROUPS).flat();
export const DREAM_REWARD = 50000;
export const dreamById = (id) => DREAMS.find((d) => d.id === id);
export function setDream(s, id) {
  if (!dreamById(id)) return { ok: false, msg: 'Pick a dream.' };
  if (s.dreamDone) return { ok: false, msg: 'You already achieved your dream!' };
  s.dream = id;
  return { ok: true, msg: `Your dream: ${dreamById(id).name}.` };
}
export function dreamProgress(s) {
  const id = s.dream;
  const dream = dreamById(id);
  if (dream && s.dreamDone) return { pct: 1, text: 'Dream achieved', done: true };
  if (dream?.progress) return dream.progress(s);
  const g = s.grades?.length ? s.grades.reduce((a, x) => a + x.points, 0) / s.grades.length : 0;
  switch (id) {
    case 'firstclass': return { pct: Math.min(1, (s.grades?.length || 0) / 6) * Math.min(1, g / 4.5), text: `CGPA ${g ? g.toFixed(2) : '—'} · ${s.grades?.length || 0}/6 tests`, done: (s.grades?.length || 0) >= 6 && g >= 4.5 };
    case 'rich': { const w = netWorth(s); return { pct: Math.min(1, w / 20000000), text: `Net worth ${money(w)} / ₦20,000,000`, done: w >= 20000000 }; }
    case 'president': return { pct: s.sug?.wasPresident ? 1 : s.sug?.run?.office === 'president' ? 0.5 : 0, text: s.sug?.wasPresident ? 'You won!' : 'Declare for president at the SUG Building', done: !!s.sug?.wasPresident };
    case 'celeb': { const f = friendsCount(s); return { pct: Math.min(1, f / 8), text: `${f}/8 friends`, done: f >= 8 }; }
    case 'mogul': { const b = ownedBiz(s).length; return { pct: Math.min(1, b / 3), text: `${b}/3 businesses`, done: b >= 3 }; }
    case 'boss': { const top = s.topJobLevel || 0; return { pct: top / 4, text: s.job || top ? `Best job level ${top + 1}/5` : 'Get a job in the Jobs app', done: top >= 4 }; }
    default: return { pct: 0, text: 'Pick a dream in the Me app', done: false };
  }
}
// Call after actions and every day. Pays the reward once.
export function checkDream(s) {
  if (!s.dream || s.dreamDone) return null;
  if (!dreamProgress(s).done) return null;
  s.dreamDone = s.day; s.money += DREAM_REWARD; logTx(s, 'Dream achieved reward', DREAM_REWARD, 'in');
  return `🌠 DREAM ACHIEVED: ${dreamById(s.dream).name}! +${money(DREAM_REWARD)}. You did it!`;
}
