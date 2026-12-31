// Campus Mysteries, skill certificates, getting sick, Campus Seasons and parties.
// Pure game logic: actions here plug into building panels through extraActions(s, key).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
import { logTx } from './ledger.js';
import { ate, bathed, partied, studied, wentToClass } from './deeds.js';

const hashS = (k) => { let h = 2166136261; for (const c of String(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const abs = (s) => (s.day - 1) * 1440 + s.minutes;
const PLACE = { library: 'the Library', cafeteria: 'the Cafeteria', sports: 'the Sports Complex', senate: 'the Senate Building', health: 'the Health Centre', sug: 'the SUG Building', hostel: 'your hostel', faculty: 'your faculty', gate: 'the Main Gate', keke: 'the Keke Park' };
export const placeName = (k) => PLACE[k] || k;
const xp = (s, n) => { s.rep = (s.rep || 0) + n; };

// ---------- Campus Mysteries ----------
export const CASES = [
  { id: 'leak', icon: 'scroll', title: 'Who leaked the exam questions?', where: 'Faculty', reward: 15000, xp: 120,
    intro: 'Somebody posted tomorrow\'s test questions in a WhatsApp group. The lecturer is furious and wants names.',
    clues: [['faculty', 'The photocopy machine counter jumped by 300 copies last night. Only staff have the key.'], ['library', 'A librarian saw someone printing late with a staff ID tag hanging from his neck.'], ['cafeteria', 'Mama Put says the departmental secretary\'s nephew was bragging that he "has the paper".'], ['sug', 'The SUG ticket office has a receipt: 300 copies paid for in cash by "Emeka (Admin)".']],
    suspects: [['Emeka', 'The secretary\'s nephew, works in the faculty office'], ['Tola', 'Class rep, always first to share notes'], ['Mr. Bello', 'The photocopy operator']], culprit: 0,
    solved: 'Emeka used his uncle\'s staff tag to print the questions. The test was reset and Emeka is facing a panel.' },
  { id: 'pot', icon: 'chow', title: 'Who stole Mama Put\'s pot?', where: 'Cafeteria', reward: 8000, xp: 90,
    intro: 'Mama Put\'s big jollof pot vanished right after the lunch rush. No pot, no business.',
    clues: [['cafeteria', 'There are orange rice grains on the floor leading out the back door.'], ['hostel', 'A porter saw two boys carrying "something heavy wrapped in a wrapper" at 3pm.'], ['sports', 'Behind the stands: the missing pot, empty, next to plates from a "birthday".']],
    suspects: [['Chuks & Femi', 'Planned a surprise birthday on a budget'], ['The new cook', 'Started work only last week'], ['A stray goat', 'Seen near the cafeteria all day']], culprit: 0,
    solved: 'Chuks and Femi "borrowed" the pot full of jollof for their friend\'s birthday. They paid Mama Put back and washed every plate.' },
  { id: 'scam', icon: 'letter', title: 'The fake admission letter', where: 'Senate', reward: 20000, xp: 150,
    intro: 'Three freshers paid ₦50,000 each for "supplementary admission". Their letters are fake.',
    clues: [['senate', 'The letters use an old logo the university stopped using in 2019.'], ['gate', 'Mama Gate remembers a man in a black suit meeting freshers at the gate every Monday.'], ['keke', 'A keke driver drops the same man at a business centre in Gwagwalada every week.'], ['library', 'The business centre\'s printer leaves a faint blue line on every page, just like the fake letters.']],
    suspects: [['"Barrister" Okon', 'Black suit, says he "knows people at Senate"'], ['Hauwa', 'A final-year student who helped freshers fill forms'], ['The registry clerk', 'Handles real admission letters']], culprit: 0,
    solved: '"Barrister" Okon printed the letters at his business centre. The police recovered most of the money.' },
  { id: 'gen', icon: 'zap', title: 'The missing hostel generator', where: 'Hostel', reward: 12000, xp: 110,
    intro: 'The hostel\'s generator disappeared overnight. NEPA has taken light for two days and everyone is suffering.',
    clues: [['hostel', 'Tyre marks lead from the generator house to the back fence.'], ['gate', 'The night guard logged a pickup truck "for repairs" at 2am.'], ['sug', 'The SUG welfare officer has no record of any repair request.']],
    suspects: [['The night porter', 'Signed the truck out "for repairs"'], ['The SUG welfare officer', 'Wants a new generator budget'], ['A repair man called Kunle', 'Owns a pickup truck']], culprit: 0,
    solved: 'The night porter sold the generator to Kunle. The generator is back, and so is the light.' },
  { id: 'phone', icon: 'phone', title: 'The lost phone at the stadium', where: 'Sports', reward: 7000, xp: 80,
    intro: 'Your coursemate dropped her phone at the inter-faculty match. Somebody picked it up and switched it off.',
    clues: [['sports', 'The coach found an empty phone pouch under the bench.'], ['cafeteria', 'A boy tried to sell a "clean iPhone, no box" for ₦40,000 at lunch.'], ['faculty', 'The phone\'s cracked corner matches one a 200L student is now using.']],
    suspects: [['Damilola', '200L student, has a new phone with a cracked corner'], ['The coach', 'Was near the bench all match'], ['A visiting fan', 'Left before the match ended']], culprit: 0,
    solved: 'Damilola found the phone and decided to keep it. She returned it and apologised.' },
  { id: 'handout', icon: 'books', title: 'The vanished handout money', where: 'Library', reward: 10000, xp: 100,
    intro: 'The class contributed ₦60,000 for handouts. The money is gone and the handouts never came.',
    clues: [['library', 'The handout shop says nobody placed an order this semester.'], ['faculty', 'The class rep\'s new sneakers cost exactly ₦60,000.'], ['cafeteria', 'The class rep has been buying "food for everybody" all week.']],
    suspects: [['The class rep', 'Collected the money'], ['The handout seller', 'Says he never got paid'], ['The lecturer', 'Asked for the handouts']], culprit: 0,
    solved: 'The class rep spent the money. He is paying it back in instalments and a new rep has been elected.' },
];
// Suspect order is shuffled per player so the culprit is not always first.
export const suspectsOf = (s, C) => C.suspects.map((x, i) => ({ name: x[0], blurb: x[1], i })).sort((a, b) => hashS(`${s.name}:${C.id}:${a.i}`) - hashS(`${s.name}:${C.id}:${b.i}`));
export const caseState = (s) => (s.cases ??= { active: null, found: [], solved: [], cold: {} });
export const caseById = (id) => CASES.find((c) => c.id === id);
export const RANKS = [[0, 'Rookie'], [2, 'Sleuth'], [4, 'Detective'], [6, 'Inspector']];
export const detectiveRank = (s) => [...RANKS].reverse().find(([n]) => caseState(s).solved.length >= n)[1];
export function openCase(s, id) {
  const S = caseState(s), C = caseById(id);
  if (!C) return { msg: 'No such case.', kind: 'bad' };
  if (S.solved.includes(id)) return { msg: 'You already solved this case.', kind: 'warn' };
  if (S.cold[id] && S.cold[id] >= s.day) return { msg: 'This case went cold. Try again tomorrow.', kind: 'warn' };
  S.active = id; S.found = [];
  return { msg: `🕵🏾 Case opened: ${C.title} First clue: search ${placeName(C.clues[0][0])}.`, kind: 'good' };
}
export const nextClue = (s) => { const S = caseState(s), C = caseById(S.active); return C ? C.clues.findIndex((_, i) => !S.found.includes(i)) : -1; };
export function accuse(s, idx) {
  const S = caseState(s), C = caseById(S.active); if (!C) return null;
  if (S.found.length < C.clues.length) return { msg: 'Find all the clues before you accuse anybody.', kind: 'warn' };
  S.active = null; S.found = [];
  if (idx === C.culprit) {
    S.solved.push(C.id); s.money += C.reward; xp(s, C.xp); s.clout = Math.min(100, (s.clout || 0) + 5);
    logTx(s, `Case solved: ${C.title}`, C.reward, 'income');
    return { msg: `Case closed! ${C.solved} +₦${C.reward.toLocaleString('en-NG')}, +${C.xp} XP, +5 Clout. You are now: ${detectiveRank(s)}.`, kind: 'good', solved: C.id };
  }
  S.cold[C.id] = s.day;
  return { msg: `Wrong person! ${C.suspects[idx][0]} had an alibi. The case has gone cold. Try again tomorrow.`, kind: 'bad' };
}

// ---------- Skill certificates (short courses) ----------
export const COURSES = [
  { id: 'coding', icon: 'phone', name: 'Coding for beginners', cert: 'Certificate in Web Development', gig: /laptop|website|code|computer|typing|cbt|tech|data|phone repair/i,
    quiz: [['HTML is used to…', ['Structure a web page', 'Cook rice', 'Charge a phone'], 0], ['Which one is a programming language?', ['JavaScript', 'Jollof', 'Jumia'], 0], ['A "bug" in code is…', ['A mistake', 'An insect in your laptop', 'A virus from NEPA'], 0], ['What does a loop do?', ['Repeats steps', 'Deletes files', 'Turns off Wi-Fi'], 0], ['Where do you save code safely?', ['Version control like Git', 'A WhatsApp status', 'Your pocket'], 0]] },
  { id: 'design', icon: 'memo', name: 'Graphic design', cert: 'Certificate in Graphic Design', gig: /design|flyer|print|poster|banner|logo/i,
    quiz: [['Good contrast means…', ['Text is easy to read', 'Everything is red', 'No pictures'], 0], ['A logo should be…', ['Simple and memorable', 'Very long', 'Hidden'], 0], ['Which file keeps a transparent background?', ['PNG', 'TXT', 'MP3'], 0], ['White space helps…', ['Make designs clear', 'Waste paper', 'Save ink only'], 0], ['A brand colour should be used…', ['Consistently', 'Once', 'Never'], 0]] },
  { id: 'photo', icon: 'camera', name: 'Photography', cert: 'Certificate in Photography', gig: /photo|camera|picture|shoot|video/i,
    quiz: [['The rule of thirds helps with…', ['Composition', 'Battery life', 'Data'], 0], ['Golden hour light is…', ['Soft and warm', 'Harsh noon sun', 'Phone torch'], 0], ['To avoid blur…', ['Hold the camera steady', 'Shake it', 'Run while shooting'], 0], ['Portrait photos look best when…', ['Focused on the eyes', 'Focused on the shoes', 'Out of focus'], 0], ['Always back up your photos to…', ['Cloud or a laptop', 'Nowhere', 'A friend\'s memory'], 0]] },
  { id: 'beauty', icon: 'shirt', name: 'Makeup & hair styling', cert: 'Certificate in Beauty & Styling', gig: /makeup|hair|braid|salon|barb|lashes|nail/i,
    quiz: [['Before makeup, you should…', ['Clean the skin', 'Skip washing', 'Use soap on the eyes'], 0], ['Clean brushes stop…', ['Skin infections', 'Good results', 'Customers coming'], 0], ['Foundation should match…', ['The skin tone', 'The dress', 'The weather'], 0], ['Box braids last longer when…', ['The scalp is cared for', 'Never washed', 'Pulled very tight'], 0], ['Happy clients bring…', ['Referrals', 'Problems', 'NEPA'], 0]] },
  { id: 'catering', icon: 'plate', name: 'Catering & small chops', cert: 'Certificate in Catering', gig: /cook|food|snack|chops|cater|bake|cafeteria|server/i,
    quiz: [['Wash your hands…', ['Before cooking', 'After eating only', 'Never'], 0], ['Puff-puff dough needs…', ['Time to rise', 'No yeast', 'Cold oil'], 0], ['Raw chicken should be kept…', ['Away from cooked food', 'On the same plate', 'In the sun'], 0], ['A good price covers…', ['Ingredients, gas and profit', 'Only rice', 'Nothing'], 0], ['Small chops are best served…', ['Fresh and hot', 'A week old', 'Frozen'], 0]] },
];
export const LESSONS = 5, LESSON_FEE = 1000, LESSONS_PER_DAY = 2;
export const courseState = (s) => (s.courses ??= {});
export const certs = (s) => COURSES.filter((c) => courseState(s)[c.id]?.passed);
export function enrol(s, id) { const C = courseState(s); if (!COURSES.some((c) => c.id === id)) return null; C[id] ??= { lessons: 0, passed: false }; C.current = id; return { msg: `Enrolled in ${COURSES.find((c) => c.id === id).name}. Lessons hold at the Library from 4pm to 9pm, two a day.`, kind: 'good' }; }
export function lessonAction(s) {
  const C = courseState(s), cur = COURSES.find((c) => c.id === C.current); if (!cur || C[cur.id].passed || C[cur.id].lessons >= LESSONS) return null;
  return { keep: true, label: `🎓 ${cur.name}: lesson ${C[cur.id].lessons + 1} of ${LESSONS}`, mins: 45, hours: [16, 21], cost: LESSON_FEE, fx: { knowledge: 3, energy: -4 },
    cond: (st) => (courseState(st).day === st.day ? courseState(st).today || 0 : 0) < LESSONS_PER_DAY, condMsg: () => 'Two lessons a day. Come back tomorrow.',
    run: (st) => { const K = courseState(st); if (K.day !== st.day) { K.day = st.day; K.today = 0; } K.today++; K[cur.id].lessons++; xp(st, 15);
      const left = LESSONS - K[cur.id].lessons;
      return { msg: left ? `Lesson done. ${left} more to go for your ${cur.cert}.` : `All lessons done! Take the quiz in the Courses app to get your ${cur.cert}.`, kind: 'good' }; } };
}
export function takeQuiz(s, id, answers) {
  const C = courseState(s), cur = COURSES.find((c) => c.id === id); if (!cur || (C[id]?.lessons || 0) < LESSONS) return null;
  if (C[id].quizDay === s.day && !C[id].passed) return { msg: 'You can retake the quiz tomorrow.', kind: 'warn' };
  const score = cur.quiz.filter((q, i) => answers[i] === q[2]).length;
  C[id].quizDay = s.day;
  if (score >= 3) { C[id].passed = true; xp(s, 100); return { msg: `You scored ${score}/5 and earned your ${cur.cert}! Related gigs now pay 25% more.`, kind: 'good', score }; }
  return { msg: `You scored ${score}/5. You need 3 to pass. Retake the quiz tomorrow.`, kind: 'bad', score };
}
// Extra pay for a gig that matches one of your certificates.
export function certBonus(s, label, earned) { if (earned <= 0) return 0; const c = certs(s).find((x) => x.gig.test(label)); return c ? Math.round(earned * 0.25) : 0; }

// ---------- Getting sick ----------
export const ILLS = { malaria: { name: 'Malaria', icon: '🦟' }, typhoid: { name: 'Typhoid', icon: '🤒' } };
// Checked once a new day starts. rnd is injectable for tests.
export function sickDay(s, notify = () => {}, rnd = Math.random, month = new Date().getMonth()) {
  if (s.sick) {
    if (s.sick.stage === 'mild' && abs(s) - s.sick.since >= 1440) { s.sick.stage = 'serious'; s.sick.since = abs(s); notify(`${ILLS[s.sick.kind].icon} Your ${ILLS[s.sick.kind].name.toLowerCase()} has got worse. Go to the Health Centre now.`, 'bad'); }
    return;
  }
  if ((s.immuneUntil || 0) > s.day) return;
  let p = 0.02;
  if ((s.hygiene ?? 80) < 35) p += 0.08;
  if (s.energy < 25) p += 0.06;
  if (s.hunger < 25) p += 0.06;
  if (month >= 3 && month <= 9) p += 0.03; // rainy season mosquitoes
  if (rnd() < p) {
    const kind = (s.hygiene ?? 80) < 35 || s.hunger < 25 ? 'typhoid' : 'malaria';
    s.sick = { kind, stage: 'mild', since: abs(s) };
    notify(`${ILLS[kind].icon} You woke up feeling sick: ${ILLS[kind].name}. Buy drugs from the chemist (₦1,200) or see the nurse at the Health Centre.`, 'bad');
  }
}
// Needs drop faster and energy is capped while sick.
export const sickMult = (s) => (!s.sick ? 1 : s.sick.stage === 'serious' ? 1.8 : 1.35);
export const sickCap = (s) => (!s.sick ? 100 : s.sick.stage === 'serious' ? 40 : 65);
export function cure(s, how) {
  if (!s.sick) return { msg: 'You are not sick.', kind: 'warn' };
  const fee = how === 'chemist' ? 1200 : s.sick.stage === 'serious' ? 4000 : 1500;
  if (how === 'chemist' && s.sick.stage === 'serious') return { msg: 'This is too serious for the chemist. Go to the Health Centre.', kind: 'bad' };
  if (s.money < fee) return { msg: `You need ₦${fee.toLocaleString('en-NG')}.`, kind: 'bad' };
  const n = ILLS[s.sick.kind].name;
  s.money -= fee; logTx(s, how === 'chemist' ? `Chemist: drugs for ${n.toLowerCase()}` : `Health Centre: ${n.toLowerCase()} treatment`, -fee, 'health');
  s.sick = null; s.immuneUntil = s.day + 3; s.energy = clamp(s.energy + 10, 0, 100);
  return { msg: `${how === 'chemist' ? 'The drugs worked.' : 'The nurse gave you an injection and some tablets.'} You feel much better. Rest well!`, kind: 'good' };
}

// ---------- Campus Seasons ----------
// A season runs between real dates. Steps are done in order by things you do in the game.
const ON = (type, re) => (e) => e.type === type && (!re || re.test(e.label || e.id || ''));
export const SEASONS = [
  { id: 'xmas', name: 'Christmas on Campus', icon: '🎄', from: [12, 10], to: [1, 6], prize: 25000, card: 'season-xmas',
    steps: [['Eat something nice', ate], ['Take a selfie for UniGram', ON('gram')], ['Visit Gwagwalada for Christmas shopping', (e) => (e.type === 'area' && e.id === 'gwagwalada') || (e.type === 'action' && e.here === 'gwagwalada')], ['Gist with 3 people', ON('chat'), 3], ['Play a hostel game', ON('game')], ['Throw or join a party', partied], ['Attend a lecture before the break', wentToClass]] },
  { id: 'harmattan', name: 'Harmattan Week', icon: '🌬️', from: [1, 7], to: [2, 28], prize: 20000, card: 'season-harmattan',
    steps: [['Take a bath (dust everywhere!)', bathed], ['Study twice', studied, 2], ['Eat a hot meal', ate], ['Solve a campus mystery', ON('case')], ['Play a hostel game', ON('game')], ['Post on UniGram', ON('gram')], ['Attend 2 lectures', wentToClass, 2]] },
  { id: 'grind', name: 'Exam Grind Season', icon: '📚', from: [3, 1], to: [12, 9], prize: 20000, card: 'season-grind',
    steps: [['Attend a lecture', wentToClass], ['Study or read', studied], ['Do a lesson for a certificate', ON('action', /lesson/i)], ['Gist with 2 people', ON('chat'), 2], ['Solve a campus mystery', ON('case')], ['Play a hostel game', ON('game')], ['Throw or join a party', partied]] },
];
const inRange = (m, d, [fm, fd], [tm, td]) => { const v = m * 100 + d, a = fm * 100 + fd, b = tm * 100 + td; return a <= b ? v >= a && v <= b : v >= a || v <= b; };
export function seasonNow(ms = Date.now()) {
  const d = new Date(ms + 3600e3), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  const S = SEASONS.find((x) => inRange(m, day, x.from, x.to)) || SEASONS[2];
  // Countdown to the end date (23:59 Lagos).
  let y = d.getUTCFullYear(); if (S.to[0] < m || (S.to[0] === m && S.to[1] < day)) y++;
  const end = Date.UTC(y, S.to[0] - 1, S.to[1], 22, 59);
  return { ...S, endsIn: Math.max(0, end - ms) };
}
export function seasonState(s, ms) { const S = seasonNow(ms); if (s.season?.id !== S.id) s.season = { id: S.id, step: 0, n: 0, done: false }; return { S, st: s.season }; }
// Every mystery solved, or every course passed: there is none left to do, so the step passes by itself.
const nothingLeft = (s, label) => (/mystery/i.test(label) && caseState(s).solved.length >= CASES.length) || (/certificate/i.test(label) && certs(s).length >= COURSES.length);
// Feed every game event in. Returns a message when a step (or the season) is completed.
export function trackSeason(s, e, ms) {
  const { S, st } = seasonState(s, ms); if (st.done) return null;
  const [label, test, need = 1] = S.steps[st.step];
  if (!test(e) && !nothingLeft(s, label)) return null;
  st.n++;
  if (st.n < need) return { msg: `${S.icon} ${label}: ${st.n}/${need}`, kind: 'good' };
  st.step++; st.n = 0;
  if (st.step >= S.steps.length) { st.done = true; s.money += S.prize; xp(s, 200); s.clout = Math.min(100, (s.clout || 0) + 8); logTx(s, `${S.name} prize`, S.prize, 'income'); return { msg: `${S.icon} ${S.name} complete! +₦${S.prize.toLocaleString('en-NG')}, +200 XP, +8 Clout and a legendary album card.`, kind: 'good', card: S.card }; }
  return { msg: `${S.icon} ${S.name}: step ${st.step} of ${S.steps.length} done! Next: ${S.steps[st.step][0]}.`, kind: 'good' };
}

// ---------- Parties ----------
export const PARTIES = [
  { id: 'birthday', name: 'Birthday party', icon: '🎂', cost: 10000, max: 6, fun: 45, social: 45, clout: 8 },
  { id: 'linkup', name: 'Hostel link-up', icon: '🎶', cost: 3000, max: 4, fun: 30, social: 35, clout: 4 },
  { id: 'movie', name: 'Movie night', icon: '🍿', cost: 2000, max: 3, fun: 30, social: 20, clout: 2 },
];
export const PARTY_HOURS = [17, 24];
export function planParty(s, type, guests) {
  const P = PARTIES.find((p) => p.id === type); if (!P) return null;
  if (s.party && !s.party.done && s.party.day >= s.day) return { msg: 'You already have a party planned.', kind: 'warn' };
  if (!guests.length) return { msg: 'Invite at least one friend.', kind: 'warn' };
  if (s.money < P.cost) return { msg: `You need ₦${P.cost.toLocaleString('en-NG')} for drinks, food and a speaker.`, kind: 'bad' };
  s.money -= P.cost; logTx(s, `${P.name}: drinks, food & speaker`, -P.cost, 'fun');
  const day = s.minutes >= 23 * 60 ? s.day + 1 : s.day;
  s.party = { type, guests: guests.slice(0, P.max), day, done: false };
  return { msg: `${P.icon} ${P.name} planned for ${day === s.day ? 'tonight' : 'tomorrow night'} from 5pm in your room. Invites sent to ${s.party.guests.join(', ')}!`, kind: 'good' };
}
export const partyLive = (s) => !!(s.party && !s.party.done && s.party.day === s.day && s.minutes >= PARTY_HOURS[0] * 60);
export function partyAction(s) {
  if (!partyLive(s)) return null;
  const planned = s.party, P = PARTIES.find((p) => p.id === planned.type);
  return { party: true, label: s.party.surprise ? `🎂 Surprise ${s.party.surprise} in your room` : `${P.icon} Start your ${P.name.toLowerCase()} (${s.party.guests.length} guest${s.party.guests.length > 1 ? 's' : ''})`, home: true, seconds: 120, mins: 120,
    cond: st => partyLive(st) && st.party === planned && st.party.type === P.id,
    condMsg: () => 'This party has ended.', fx: { fun: P.fun, social: P.social, energy: -10 },
    run: (st) => { st.party.done = true; st.clout = Math.min(100, (st.clout || 0) + P.clout + st.party.guests.length); xp(st, 40);
      return { msg: st.party.surprise ? `🎂 You turned off the lights and everyone sang for ${st.party.surprise}. “You remembered!”` : `What a night! ${st.party.guests.join(', ')} came through. +${P.clout + st.party.guests.length} Clout.`, kind: 'good', party: true }; } };
}

// ---------- Actions that show up in buildings ----------
export function extraActions(s, key) {
  const out = [];
  const S = caseState(s), C = caseById(S.active), i = nextClue(s);
  if (C && i >= 0 && C.clues[i][0] === key) out.push({ keep: true, label: `🔍 Look for clues: ${C.title}`, mins: 30, fx: { energy: -3 },
    run: (st) => { const K = caseState(st); K.found.push(i); xp(st, 10); const n = nextClue(st);
      return { msg: `Clue found: "${C.clues[i][1]}" ${n >= 0 ? `Next: search ${placeName(C.clues[n][0])}.` : 'That was the last clue. Open Mysteries and name the culprit.'}`, kind: 'good' }; } });
  if (key === 'library') { const L = lessonAction(s); if (L) out.push(L); }
  if (key === 'health' && s.sick) out.push({ label: `🩺 See the nurse about your ${ILLS[s.sick.kind].name.toLowerCase()}`, mins: 30, run: (st) => cure(st, 'nurse') });
  if (key === 'hostel' || key.startsWith?.('area-')) { const P = partyAction(s); if (P) out.push(P); }
  return out;
}
