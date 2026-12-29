import { seatsFor, fullMessage } from './lecture-seats.js';
// Department life: the class WhatsApp group, handouts, assignments, carryovers, venue changes,
// cancelled 8 o'clock classes, the late cutoff and faculty weeks. Pure (no DOM or 3D).
import { facultyOf, timetable, lectureNow } from './campus.js';
import { seededName } from './talk.js';
import { logTx } from './ledger.js';
import { testFear } from './fears.js';

const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const p2 = (n) => String(n).padStart(2, '0');
export const SEM_DAYS = 28;
export const semOf = (day) => Math.floor((day - 1) / SEM_DAYS) + 1;
export const semDay = (day) => ((day - 1) % SEM_DAYS) + 1;
const weekday = (day) => (day - 1) % 7; // 0 = Monday
function rng(seed) {
  let h = 2166136261 ^ seed;
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const strHash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// ---------- Faculty rules ----------
// Handouts cost more in some faculties (thicker notes, drawings, law reports). Game estimates.
export const HANDOUT_COST = { engineering: 2500, law: 3000, science: 2000, envsci: 2200, mgmt: 1800, socsci: 1500, arts: 1200, education: 1200 };
export const PRINT_COST = { engineering: 600, law: 500, science: 400, envsci: 700, mgmt: 400, socsci: 300, arts: 300, education: 300 };
export const COURSES_PER_SEM = 4;
export const handoutTotal = (s) => (HANDOUT_COST[s.faculty] || 1500) * COURSES_PER_SEM;
export const FACULTY_WEEK = {
  science: { name: 'Science Week', act: 'Present at the science fair', msg: 'Your project on water purification won a merit award!' },
  engineering: { name: 'Engineering Week', act: 'Show your robot at the engineering exhibition', msg: 'Your line-following robot actually followed the line. Big win.' },
  law: { name: 'Law Week', act: 'Argue at the moot court', msg: '"My Lord, I humbly submit…" The judges loved your closing argument.' },
  arts: { name: 'Arts Week', act: 'Perform at the cultural night', msg: 'Drums, poetry and a standing ovation for your spoken word.' },
  mgmt: { name: 'Management Week', act: 'Pitch at the business plan competition', msg: 'Your hostel laundry startup pitch got the panel laughing and nodding.' },
  socsci: { name: 'Social Sciences Week', act: 'Speak at the inter-department debate', msg: 'You argued that sapa is a social construct. The crowd agreed.' },
  education: { name: 'Education Week', act: 'Teach a demo class', msg: 'Your demo lesson on fractions was so clear even the lecturer took notes.' },
  agric: { name: 'Agric Week', act: 'Show your harvest at the farm fair', msg: 'Your tomatoes were gone before you finished arranging them.' },
  vet: { name: 'Vet Week', act: 'Help at the free animal clinic', msg: 'You held a very angry goat for its injection. The whole class clapped.' },
  healthsci: { name: 'Health Week', act: 'Check blood pressure at the free health check', msg: 'Forty people came to your table. Even a lecturer waited in line.' },
  pharm: { name: 'Pharmacy Week', act: 'Teach people to use medicine safely', msg: 'You explained why sharing antibiotics is a bad idea. People listened.' },
  comm: { name: 'Media Week', act: 'Present the live campus news', msg: 'You read the news without one mistake. The camera loves you.' },
  life: { name: 'Life Sciences Week', act: 'Show your specimens at the science fair', msg: 'Your microscope table had the longest queue of the day.' },
  envsci: { name: 'Environmental Design Week', act: 'Exhibit your models', msg: 'Your model of a solar-powered hostel drew a crowd.' },
};
export const weekOf = (s) => FACULTY_WEEK[facultyOf(s).id] || FACULTY_WEEK[s.faculty] || FACULTY_WEEK.science;
export const isFacultyWeek = (day) => { const d = semDay(day); return d >= 15 && d <= 17; };

// ---------- Today's lecture notices: venue changes and cancelled 8 o'clock classes ----------
const VENUES = ['library', 'sug', 'senate', 'tetfund', 'education', 'arts', 'socsci', 'mgmt', 'law', 'science', 'engineering', 'envsci', 'agric', 'vet', 'healthsci'];
export const VENUE_NAMES = { tetfund: 'TETFund Lecture Halls', agric: 'Faculty of Agriculture', vet: 'Faculty of Veterinary Medicine', healthsci: 'College of Health Sciences', library: 'University Library (e-library hall)', sug: 'SUG Building hall', senate: 'Senate Building lecture room', education: 'Faculty of Education', arts: 'Faculty of Arts', socsci: 'Faculty of Social Sciences', mgmt: 'Faculty of Management Sciences', law: 'Faculty of Law', science: 'Faculty of Science', engineering: 'Faculty of Engineering', envsci: 'Faculty of Environmental Sciences' };
export function notices(s, day = s.day) {
  const wd = weekday(day);
  if (wd > 4 || s.strike > 0) return { cancelled: [], moved: {} };
  const r = rng(day * 131 + strHash(s.deptCode || 'X')), lecs = timetable(s.deptCode)[wd], out = { cancelled: [], moved: {} };
  const first = lecs[0];
  if (first && first.start === 8 && r() < 0.3) out.cancelled.push(first.start);
  for (const l of lecs) if (!out.cancelled.includes(l.start) && r() < 0.22) { const v = VENUES.filter((x) => x !== s.faculty)[Math.floor(r() * (VENUES.length - 1))]; out.moved[l.start] = v; }
  return out;
}
// Where and whether the current lecture can be attended. Doors lock 30 minutes after it starts.
export function lectureStatus(s, placeId) {
  if (s.strike > 0) return { ok: false, reason: 'ASUU strike: no lectures' };
  const lec = lectureNow(s);
  if (!lec) return { ok: false, reason: 'No lecture right now', none: true };
  const n = notices(s), venue = n.moved[lec.start] || s.faculty, h = s.minutes / 60;
  if (n.cancelled.includes(lec.start)) return { ok: false, reason: `${lec.code} at 8:00 was cancelled (see the class WhatsApp group)`, lec };
  if (s.attended === s.day + '-' + lec.start) return { ok: false, reason: 'You already attended this lecture', lec };
  if (placeId !== venue) return { ok: false, reason: n.moved[lec.start] ? `${lec.code} moved to ${VENUE_NAMES[venue]} today` : 'Your lectures hold at ' + VENUE_NAMES[s.faculty], lec, venue };
  const seats = seatsFor(s, lec);
  if (seats.full) return { ok: false, reason: fullMessage, full: true, late: true, lec, venue };
  if (h > lec.start + 0.5) return { ok: false, reason: `Too late: the lecturer locked the door at ${p2(lec.start)}:30. Marked absent.`, lec, late: true };
  return { ok: true, lec, venue, moved: !!n.moved[lec.start] };
}

// ---------- Handouts ----------
export function buyHandouts(s, { plug = false } = {}) {
  const sem = semOf(s.day);
  if (s.handouts?.sem === sem) return { ok: false, msg: 'You already have this semester\'s handouts.' };
  const late = semDay(s.day) > 10 && !plug;
  const cost = Math.round(handoutTotal(s) * (plug ? 0.6 : 1)) + (late ? 500 : 0);
  if (s.money < cost) return { ok: false, msg: `Handouts cost ${money(cost)}.` };
  s.money -= cost; logTx(s, plug ? 'Photocopied handouts (plug)' : 'Department handouts', -cost, 'school');
  s.handouts = { sem, plug, faulty: plug && Math.random() < 0.3 };
  return { ok: true, cost, msg: plug ? `You bought photocopied handouts for ${money(cost)}. Cheaper… hopefully no missing pages.` : `You bought all ${COURSES_PER_SEM} handouts for ${money(cost)}${late ? ' (₦500 late fee)' : ''}.` };
}
export const hasHandouts = (s) => s.handouts?.sem === semOf(s.day);

// ---------- Assignments ----------
// Two per semester, posted on day 4 and day 16 of the semester, due five days later.
export function currentAssignment(s, day = s.day) {
  const sem = semOf(day), d = semDay(day);
  const slot = d >= 16 ? 2 : d >= 4 ? 1 : 0;
  if (!slot) return null;
  const posted = (sem - 1) * SEM_DAYS + (slot === 1 ? 4 : 16), id = `${sem}-${slot}`;
  const rec = s.assign?.[id] || {};
  const course = timetable(s.deptCode)[0][0]?.code || `${s.deptCode} 101`;
  return { id, posted, due: posted + 5, course: course.replace(/\d+$/, (n) => String(Number(n) + slot * 2)), printed: !!rec.printed, submitted: !!rec.submitted };
}
export function printAssignment(s) {
  const a = currentAssignment(s);
  if (!a || a.submitted) return { ok: false, msg: 'No assignment to print right now.' };
  if (a.printed) return { ok: false, msg: 'Already printed. Submit it at your faculty.' };
  if (s.day > a.due) return { ok: false, msg: 'Too late, the deadline has passed.' };
  const cost = PRINT_COST[s.faculty] || 400;
  if (s.money < cost) return { ok: false, msg: `Printing costs ${money(cost)}.` };
  s.money -= cost; logTx(s, `Printed ${a.course} assignment`, -cost, 'school');
  (s.assign ??= {})[a.id] = { printed: true };
  return { ok: true, cost, msg: `The cybercafé printed your ${a.course} assignment (${money(cost)}). The printer jammed twice.` };
}
export function submitAssignment(s) {
  const a = currentAssignment(s);
  if (!a || !a.printed || a.submitted) return { ok: false, msg: a?.submitted ? 'Already submitted.' : 'Print your assignment first.' };
  if (s.day > a.due) return { ok: false, msg: 'The deadline has passed.' };
  s.assign[a.id].submitted = true; s.assign[a.id].day = s.day;
  return { ok: true, msg: `You submitted your ${a.course} assignment. Your name is on the submission list.` };
}
// Assignments missed this semester (past their deadline, not submitted).
export function missedAssignments(s) {
  let n = 0;
  for (let sem = 1; sem <= semOf(s.day); sem++) for (const slot of [1, 2]) {
    const due = (sem - 1) * SEM_DAYS + (slot === 1 ? 9 : 21);
    if (due < s.day && !s.assign?.[`${sem}-${slot}`]?.submitted) n++;
  }
  return n;
}

// How handouts and assignments move your test score.
export function testModifier(s) {
  let bonus = 0; const notes = [];
  if (!hasHandouts(s)) { bonus -= 12; notes.push('No handouts: −12'); }
  else if (s.handouts.faulty) { bonus -= 3; notes.push('Missing pages in the photocopy: −3'); }
  const a = currentAssignment(s);
  if (a?.submitted) { bonus += 3; notes.push('Assignment submitted: +3'); }
  const missed = missedAssignments(s); if (missed) { bonus -= Math.min(8, missed * 4); notes.push(`Missed assignments: −${Math.min(8, missed * 4)}`); }
  if (s.pastQ === semOf(s.day)) { bonus += 5; notes.push('Past questions: +5'); }
  if (s.hodSigned === semOf(s.day)) { bonus += 2; notes.push('HOD signed your course form: +2'); }
  const fear = testFear(s); if (fear) { bonus += fear.bonus; notes.push(fear.note); }
  return { bonus, notes };
}

// ---------- Carryovers ----------
export const CARRYOVER_FEE = 5000;
export function addCarryover(s, code) { (s.carryovers ??= []).push({ code, day: s.day, paid: false }); }
export const openCarryovers = (s) => (s.carryovers || []).filter((c) => !c.cleared);
export function payCarryover(s) {
  const c = openCarryovers(s).find((x) => !x.paid);
  if (!c) return { ok: false, msg: 'No carryover to register.' };
  if (s.money < CARRYOVER_FEE) return { ok: false, msg: `Carryover registration costs ${money(CARRYOVER_FEE)}.` };
  s.money -= CARRYOVER_FEE; logTx(s, `Carryover registration (${c.code})`, -CARRYOVER_FEE, 'school'); c.paid = true;
  return { ok: true, cost: CARRYOVER_FEE, msg: `You registered your ${c.code} carryover. Write it at your faculty on a test day.` };
}
export function writeCarryover(s, rnd = Math.random) {
  const c = openCarryovers(s).find((x) => x.paid);
  if (!c) return { msg: 'Register your carryover at the Senate Building first.', kind: 'bad' };
  const score = Math.round(35 + s.knowledge * 0.6 + rnd() * 20);
  c.tries = (c.tries || 0) + 1; c.paid = false;
  if (score >= 45) { c.cleared = s.day; return { msg: `Carryover ${c.code}: ${score}%. Cleared! That one is off your neck.`, kind: 'good' }; }
  return { msg: `Carryover ${c.code}: ${score}%. Still a fail. You will have to register it again.`, kind: 'bad' };
}

// Expiry is derived from the date, including when a save catches up offline.
export function classTerm(s, day=s.day) {
  const c = s.classElection;
  return c && c.sem===semOf(day) && c.dept===s.dept && c.faculty===s.faculty &&
    day < GRADUATION_DAY && !s.graduated ? c : null;
}
export function classTeam(s, day=s.day) {
  const c=classTerm(s,day), role=c?.won ? c.role : null;
  const player=s.name || 'You';
  const repName=seededName('rep:'+s.deptCode);
  const rep=role==='rep' ? player : repName===player ? repName+' (rep)' : repName;
  const deputy=seededName('assistant:'+s.deptCode);
  const assistant=role==='assistant' ? player : deputy===rep || deputy===player ? deputy+' (assistant)' : deputy;
  return {rep,assistant,role,contact:role==='rep'?assistant:rep};
}

// ---------- The class WhatsApp group ----------
// Every day has a few messages at set times: notices from the course rep plus class banter.
const BANTER = [
  'Who get the past questions for {c}? 🙏', 'Abeg is the lecturer coming today?', 'Light don go for hostel again 😩', 'Sapa is holding me by the neck this week',
  'Omo this {c} lecturer no dey smile at all', 'Pls who has the note for last class?', 'Good morning great people of {d} 🌞', 'Cafeteria jollof today is 🔥',
  'Make una no forget say test dey Friday o', 'Anybody wan share keke to Gwags after class?', 'Na who dey go library tonight?', 'I don tire for this semester abeg',
];
export function chatFor(s, day = s.day) {
  const r = rng(day * 977 + strHash(s.deptCode || 'X')), team = classTeam(s,day), rep = team.contact, dept = s.dept || 'the department';
  const name = () => seededName(`mate:${s.deptCode}:${Math.floor(r() * 40)}`);
  const msgs = [], add = (min, from, text, kind = 'chat', rep2 = false) => msgs.push({ day, min, from, text, kind, rep: rep2, ...(rep2 && team.role==='rep' ? {office:'Assistant Course Rep'} : {}) });
  const n = notices(s, day), lecs = timetable(s.deptCode)[weekday(day)] || [];
  for (const st of n.cancelled) add(7 * 60 + 52, rep, `📢 ${lecs.find((l) => l.start === st)?.code || 'The 8am'} class is CANCELLED today. The lecturer travelled. Spread the word!`, 'cancel', true);
  for (const [st, v] of Object.entries(n.moved)) add(Math.max(6 * 60 + 30, (Number(st) - 1) * 60 + 30), rep, `📢 VENUE CHANGE: ${lecs.find((l) => l.start === Number(st))?.code || 'Our'} ${p2(st)}:00 class is now holding at the ${VENUE_NAMES[v]}. Not our faculty!`, 'venue', true);
  const d = semDay(day);
  if (d === 2) add(10 * 60, rep, `📚 Handouts for this semester are out: ${money(handoutTotal(s))} for all ${COURSES_PER_SEM} courses. Pay the department by Day ${(semOf(day) - 1) * SEM_DAYS + 10}. After that, ₦500 extra. No story.`, 'handout', true);
  if (d === 9 || d === 10) add(18 * 60, rep, '⏰ Last call for handouts! Tomorrow it attracts ₦500 late fee.', 'handout', true);
  if (d === 4 || d === 16) add(13 * 60, rep, `📝 ASSIGNMENT: ${currentAssignment(s, day)?.course} assignment is out. Print it (cybercafé at the library or Main Gate) and submit at the faculty office by Day ${currentAssignment(s, day)?.due}.`, 'assignment', true);
  if (d === 8 || d === 20) add(19 * 60, rep, '⏰ Assignment deadline is tomorrow! Those who never submit, una dey find carryover.', 'assignment', true);
  if (day % 5 === 4) add(20 * 60, rep, '🧪 Test is TOMORROW at the faculty, 9am to 3pm. Bring your ID card and pen. No phones.', 'test', true);
  if (isFacultyWeek(day) && d === 15) add(9 * 60, rep, `🎉 ${weekOf(s).name} starts today! Exhibitions and events at the faculty until Day ${day + 2}.`, 'event', true);
  if (d === 7) add(16 * 60, rep, '🎭 Rag Day is TOMORROW! Wear your craziest outfit. Parade starts at the SUG by 10am.', 'event', true);
  if (d === 11) add(16 * 60, rep, '🕺 Old School Day tomorrow! Bell-bottoms, afros and Fela vibes at the SUG.', 'event', true);
  if (weekday(day) < 5 && r() < 0.35) add(12 * 60 + Math.floor(r() * 60), rep, '💰 Class dues of ₦500 for the departmental dinner. Pay through Class Group.', 'dues', true);
  const k = 2 + Math.floor(r() * 3);
  for (let i = 0; i < k; i++) add(8 * 60 + Math.floor(r() * 13 * 60), name(), BANTER[Math.floor(r() * BANTER.length)].replace('{c}', lecs[0]?.code || 'GST 111').replace('{d}', dept));
  return msgs.sort((a, b) => a.min - b.min);
}
// Messages that arrived between two moments (absolute minutes = day*1440 + minute).
export function chatBetween(s, fromAbs, toAbs) {
  const out = [];
  for (let day = Math.floor(fromAbs / 1440); day <= Math.floor(toAbs / 1440); day++) {
    if (day < 1) continue;
    for (const m of chatFor(s, day)) { const t = day * 1440 + m.min; if (t > fromAbs && t <= toAbs) out.push(m); }
  }
  return out;
}
export function payDues(s) {
  if (s.duesPaid === semOf(s.day)) return { ok: false, msg: 'You already paid dues this semester.' };
  if (s.money < 500) return { ok: false, msg: 'Dues are ₦500.' };
  s.money -= 500; logTx(s, 'Class dues', -500, 'school'); s.duesPaid = semOf(s.day);
  return { ok: true, cost: 500, msg: 'You paid your class dues. Payment confirmed.' };
}

// ---------- Programme: levels, graduation ----------
export const SESSION_DAYS = 56, PROGRAMME_SESSIONS = 4;
export const levelOf = (day) => Math.min(PROGRAMME_SESSIONS, Math.floor((day - 1) / SESSION_DAYS) + 1) * 100;
export const GRADUATION_DAY = SESSION_DAYS * PROGRAMME_SESSIONS + 1;
