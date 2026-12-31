import { beaten } from './fears.js';
import { sleepLoss } from './noise.js';
import { waterActions, waterNow, dry, canBath, useBucket, NEWS } from './water.js';
import { CLUB_ACTIONS, CLUB_IDS, NO_DRIVING, doorAction, tipsy } from './clubs.js';
import { speechAction } from './class-office.js';
import { hasPerk } from './perks.js';
import { roomLesson, fullMessage } from './lecture-seats.js';
import { campusDay, openVenue } from './campus-day.js';
import { charge, chargeEverything } from './battery.js';
import { townPlaces } from './towns.js';
import { feelingsMoodBonus } from './feelings.js';
import { ROOMMATE_ACTIONS, BENCH_NAP, repayDebt } from './rescue.js';
import { AREAS, lectureNow } from './campus.js';
import { myCar } from './cars.js';
import { economyDay, businessPayout, feesBlocked, payFeesYourself, feesPaid, rideQuote, RIDE_MODES } from './economy.js';
import { sickDay, sickMult, sickCap, cure } from './campus-life3.js';
import { TRAINING, shiftAction, addSkill, skillById, learnMult, earnMult, funMult, decayMult, hasTrait, checkDream, skillLevel } from './career.js';
import { SALON, restyle, hairOffence } from './gate.js';
import { isVisitor } from './wardrobe.js';
import { lectureStatus, testModifier, addCarryover, hasHandouts, buyHandouts, currentAssignment, printAssignment, submitAssignment, payCarryover, writeCarryover, openCarryovers, weekOf, isFacultyWeek, PRINT_COST, VENUE_NAMES } from './academics.js';
import { GEAR, buyGear, hasGear, lightSource, useLamp, tickPower, cooker, useCooker, refillGas, potMeals, runGenerator, atHomeHas, payRent, payNepa, rentLocked, upkeepDay, offCampus, GEN_FUEL, homePower } from './upkeep.js';
import { addClout, festivalsToday, festivalAction, fuelScarce } from './festivals.js';
import { graduationDay } from './graduation.js';
import { traitActions } from './career.js';
import { socialDay, addRel, markRel, campaignAction, officeHoursAction, dateAction, isElectionDay } from './social.js';
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const fmtMoney = (n) => { const v = Math.round(n) || 0; return (v < 0 ? '-₦' : '₦') + Math.abs(v).toLocaleString('en-NG'); };
const pad2 = (n) => String(n).padStart(2, '0');
export const fmtTime = (m) => `${pad2(Math.floor(m / 60) % 24)}:${pad2(Math.floor(m % 60))}`;
export const fmtDur = (m) => (m >= 60 ? `${+(m / 60).toFixed(1)}h` : `${m}m`);
export const isExamDay = (s) => s.day % 5 === 0 && !(s.strike > 0);

export function gpa(s) {
  if (!s.grades.length) return null;
  return s.grades.reduce((a, g) => a + g.points, 0) / s.grades.length;
}

export function newState(name, o = {}) {
  return { name, faculty: o.faculty || 'science', dept: o.dept || 'Computer Science', deptCode: o.deptCode || 'CSC', residence: o.residence || 'hostel-ob', away: null, inbox: [], tx: [], day: 1, minutes: 7 * 60, money: 5000, energy: 85, hunger: 75, savings: 0, hygiene: 80, bladder: 80, fun: 70, social: 60, knowledge: 0, pantry: 2, grades: [], examDone: false, lastAllowanceDay: 1, strike: 0 };
}

function gradeFor(score) {
  if (score >= 70) return ['A', 5];
  if (score >= 60) return ['B', 4];
  if (score >= 50) return ['C', 3];
  if (score >= 45) return ['D', 2];
  if (score >= 40) return ['E', 1];
  return ['F', 0];
}

function newDay(s, notify) {
  if (isExamDay(s) && !s.examDone) {
    s.grades.push({ day: s.day, score: 0, grade: 'F', points: 0 });
    notify(`You missed the test on Day ${s.day}. That's an F!`, 'bad');
  }
  s.day += 1;
  s.examDone = false;
  repayDebt(s, notify);
  if (s.strike > 0) {
    s.strike -= 1;
    if (!s.strike) notify('ASUU has called off the strike. Lectures resume today!', 'good');
  }
  economyDay(s, notify);
  sickDay(s, notify);
  upkeepDay(s, notify, s.background);
  socialDay(s, notify);
  if (s.clout) s.clout = Math.max(0, s.clout - 0.5);
  const grad = graduationDay(s);
  if (grad === 'graduated') notify('🎓 CONVOCATION! You have graduated from UniAbuja. Open the Me app to see your final scorecard.', 'good');
  if (grad === 'extra-year') notify('You could not graduate with your class: you still have carryovers. Clear them at the Senate Building (extra year!).', 'bad');
  const dream = checkDream(s);
  if (dream) notify(dream, 'good');
  if (s.savings > 0) s.savings += Math.round(s.savings * 0.01);
  campusEvent(s, notify);
  if (s.money < 1000) notify('Sapa don land! You have less than ₦1,000. Time to hustle.', 'bad');
  if (isExamDay(s)) notify(`Day ${s.day} is TEST DAY! Write it at any faculty between 09:00 and 15:00.`, 'warn');
  else if ((s.day + 1) % 5 === 0) notify('Test tomorrow! Hit the library.', 'warn');
}

function campusEvent(s, notify) {
  // Hostels pay less than lodges but suffer more water wahala (water.js).
  if (!offCampus(s) && dry(s)) notify(waterNow(s).empty ? NEWS.empty : NEWS.dry, 'warn');
  if (s.day === 3) {
    s.social = clamp(s.social + 10, 0, 100);
    return notify('Matriculation day! You took the oath as a bonafide UniAbuja student. +10 Social', 'good');
  }
  if (isElectionDay(s.day)) return notify('SUG election day! Vote at the SUG Building. Results come out tomorrow morning.', 'warn');
  if (s.strike > 0) return;
  const r = Math.random();
  if (r < 0.06 && s.day > 5) {
    s.strike = 2;
    notify('ASUU has declared a 2-day warning strike. No lectures and no tests until it is called off.', 'warn');
  } else if (r < 0.1 && !fuelScarce(s) && s.day > 4) {
    s.fuelScarce = s.day + 3;
    notify('⛽ Fuel scarcity! Petrol queues everywhere. Keke, okada and bus fares are up 60% and generator fuel costs double for 4 days.', 'bad');
  } else if (r >= 0.24 && r < 0.3 && s.money >= 1000) {
    s.money -= 1000;
    notify('Departmental dues collected. −₦1,000', 'bad');
  } else if (r >= 0.3 && r < 0.38) {
    s.social = clamp(s.social + 8, 0, 100);
    notify('Departmental week is on! Everyone is wearing their dinner outfits. +8 Social', 'good');
  }
}

// Businesses pay out every evening at 18:00.
function sixPm(s, notify) {
  if (!Object.keys(s.biz || {}).length) return;
  const bonus = 1 + (skillLevel(s, 'business') - 1) * 0.04, dow = (s.day - 1) % 7;
  const r = businessPayout(s, { powerCut: s.cutDay === s.day, testTomorrow: (s.day + 1) % 5 === 0, weekend: dow >= 4, bonus });
  if (r.total) notify(`18:00 business payout: +${fmtMoney(r.total)} · ${r.lines.join(' · ')}`, 'good');
  s.bizEarned = (s.bizEarned || 0) + r.total;
}

export function advance(s, mins, mode = {}, notify = () => {}) {
  let rem = mins;
  while (rem > 1e-6) {
    const step = Math.min(rem, 15);
    rem -= step;
    const hrs = step / 60, dm = decayMult(s);
    const sm = sickMult(s), eRate = mode.sleeping ? 0 : (mode.running ? 7 : 4) * dm.energy * sm;
    s.energy = clamp(s.energy - (eRate + (s.hunger <= 0 ? 6 : 0)) * hrs, 0, sickCap(s));
    s.hunger = clamp(s.hunger - (mode.sleeping ? 2.5 : 5) * hrs, 0, 100);
    s.social = clamp(s.social - (s.hygiene < 20 ? 3.5 : 1.5) * dm.social * hrs, 0, 100);
    s.hygiene = clamp((s.hygiene ?? 80) - (mode.sleeping ? 1 : mode.running ? 5 : 3) * dm.hygiene * hrs, 0, 100);
    s.fun = clamp((s.fun ?? 70) - (mode.sleeping ? 0.5 : 3) * hrs, 0, 100);
    if (!powerOn(s)) s.cutDay = s.day;
    tickPower(s, step, powerOn(s));
    s.bladder = clamp((s.bladder ?? 80) - (mode.sleeping ? 2 : 7) * hrs, 0, 100);
    if (s.bladder <= 0) {
      s.bladder = 100;
      s.hygiene = clamp(s.hygiene - 40, 0, 100);
      s.social = clamp(s.social - 15, 0, 100);
      notify('Ah! You could not hold it any longer. Embarrassing... −15 Social, −40 Hygiene', 'bad');
    }
    const before = s.minutes;
    s.minutes += step;
    if (before < 360 && s.minutes >= 360 && hasPerk(s, 'morning')) {
      s.energy = Math.min(sickCap(s), s.energy + 10);
    }
    if (before < 1080 && s.minutes >= 1080) sixPm(s, notify);
    if (s.minutes >= 1440) {
      s.minutes -= 1440;
      newDay(s, notify);
    }
  }
}

// Keke, okada, bus and your own car for one trip. Prices and times are game estimates.
function rideVariants(to, A, dest) {
  const probe = { minutes: 720, car: 'corolla' }, base = { fare: A.fare, mins: A.mins, offCampus: true };
  return RIDE_MODES.filter((M) => M.id !== 'bus' || A.id === 'gwagwalada').map((M) => {
    const q = rideQuote(probe, M.id, base), verb = { keke: 'Keke', okada: 'Okada', bus: 'School bus', car: 'Drive' }[M.id];
    const outsideReturn = M.id === 'okada' && dest === 'keke';
    return { label: outsideReturn ? 'Okada to Outside Keke Park' : `${verb} ${to}`, mins: q.mins, cost: q.fare, ride: outsideReturn ? 'outside-park' : dest, mode: M.id,
      ...(M.id === 'okada' ? { hours: [6, 21] } : M.id === 'bus' ? { hours: [6, 20] } : {}),
      ...(M.id === 'car' ? { show: (s) => !!myCar(s), cond: (s) => !!myCar(s) && !tipsy(s), condMsg: (s) => (tipsy(s) ? NO_DRIVING : 'You need a car (Cars app)') } : {}) };
  });
}

function lectureHint(s) {
  const admission = lectureStatus(s, s.here);
  if (!admission.none) return admission.reason;
  const { next } = campusDay(s);
  if (!next) return 'No more lectures today. Check your timetable for the next class.';
  const where = next.venue === s.here ? 'here' : 'at ' + next.place;
  return `${next.code} starts ${where} at ${fmtTime(next.start * 60)}. Entry opens at ${fmtTime(next.start * 60 - 15)}.`;
}

const attendLecture = {
  label: 'Attend your lecture', mins: 120, lecture: true,
  cond: (s) => lectureStatus(s, s.here).ok, condMsg: lectureHint,
  fx: { knowledge: 12, energy: -6, social: 4 },
};
const FACULTY = [
  attendLecture,
  { label: 'Write test', mins: 90, hours: [9, 15], test: true,
    cond: (s) => isExamDay(s) && !s.examDone && s.here === s.faculty, condMsg: (s) => (s.strike > 0 ? 'ASUU strike: no tests' : isExamDay(s) && s.here !== s.faculty ? 'Write it at ' + VENUE_NAMES[s.faculty] : isExamDay(s) ? 'Already written today' : 'Only on test days (every 5th day)') },
  { gst: true, label: 'Attend GST lecture (Use of English)', mins: 90, hours: [8, 16], cond: (s) => !(s.strike > 0), condMsg: () => 'ASUU strike: no lectures', fx: { knowledge: 6, social: 6, energy: -4 }, msg: 'You took a seat and opened your notebook for GST.' },
  { label: 'See your lecturer', mins: 30, hours: [9, 15], cond: (s) => !(s.strike > 0), condMsg: () => 'ASUU strike: no lectures', fx: { knowledge: 3, social: 2 }, msg: 'Your lecturer explained the tricky topic.' },
  { label: "Buy this semester's handouts from the department", mins: 15, hours: [8, 17], cond: (s) => s.here === s.faculty && !hasHandouts(s), condMsg: (s) => (hasHandouts(s) ? 'You have your handouts' : 'Buy them at your own faculty'), run: (s) => { const r = buyHandouts(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  { label: 'Submit your assignment at the faculty office', mins: 20, hours: [8, 16], cond: (s) => { const a = currentAssignment(s); return s.here === s.faculty && !!a && a.printed && !a.submitted && s.day <= a.due; }, condMsg: (s) => { const a = currentAssignment(s); return !a ? 'No assignment right now' : a.submitted ? 'Submitted' : s.day > a.due ? 'Deadline passed' : !a.printed ? 'Print it at a cybercafé first (library or Main Gate)' : 'Submit it at your own faculty'; }, run: (s) => { const r = submitAssignment(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  { label: 'Write your carryover exam', mins: 90, hours: [9, 15], cond: (s) => isExamDay(s) && s.here === s.faculty && openCarryovers(s).some((c) => c.paid), condMsg: (s) => (!openCarryovers(s).length ? 'No carryovers' : !openCarryovers(s).some((c) => c.paid) ? 'Register it at the Senate Building first' : 'Only on test days at your faculty'), fx: { energy: -8 }, run: (s, ctx) => writeCarryover(s, ctx.rng) },
];

// What you can do in a hostel for the other gender: the lobby, the porter and the shop.
export const RESIDENTS_ONLY = 'Residents only. Visitors stop at the lobby';
const visiting = (s) => isVisitor(s.here, s.gender);
const visit = (label, o) => ({ label, visit: true, hours: [8, 21], cond: (s) => visiting(s) && s.visitDay?.[o.key] !== s.day, condMsg: (s) => (visiting(s) ? 'Once a day' : RESIDENTS_ONLY),
  mins: o.mins, seconds: o.seconds, fx: o.fx, run: (s) => { (s.visitDay ||= {})[o.key] = s.day; return { msg: o.msg, kind: 'good' }; } });
export const ACTIONS = {
  faculty: FACULTY,
  hostel: [
    visit("Sign the visitors' book with the porter", { key: 'book', mins: 5, seconds: 8, fx: { social: 3 }, msg: 'Name, department, who you came to see. The porter nods and points you to the bench.' }),
    visit('Ask the porter to call your friend down', { key: 'friend', mins: 45, fx: { social: 16, fun: 8 }, msg: 'Your friend came down and you gisted in the lobby until the porter started coughing.' }),
    { label: 'Sleep', home: true, mins: 480, sleep: true, nepa: true, fx: { energy: 75 } },
    { label: 'Take a nap', home: true, mins: 60, sleep: true, fx: { energy: 14 } },
    { label: 'Take a bath', home: true, bath: true, mins: 20, cond: canBath, condMsg: (s) => (waterNow(s).empty ? 'No water today. Buy a bucket from the mai ruwa in the yard.' : 'No water upstairs. Fetch a bucket from the yard first.'), fx: { hygiene: 70 }, run: (s) => ({ msg: 'Fresh! Bucket bath done.' + useBucket(s) }) },
    { label: 'Use the toilet', home: true, seconds: 8, mins: 10, fx: { bladder: 100 }, msg: 'Relief.' },
    { label: 'Cook noodles', home: true, seconds: 20, mins: 30, pantry: -1, fx: { hunger: 30 }, msg: 'Noodles and egg. A classic.' },
    { label: 'Buy noodles at hostel shop', visitors: true, mins: 10, cost: 600, pantry: 1, msg: 'You bought a pack of noodles.' },
    { label: 'Gist with roommates', mins: 60, fx: { social: 15, fun: 8 }, msg: 'Your roommates had gist for days.' },
    { label: 'Play Ludo with roommates', mins: 45, fx: { fun: 20, social: 5 }, msg: 'You won two games and somebody accused you of cheating.' },
    { label: 'Play chess with a friend', mins: 45, fx: { fun: 16, social: 6, knowledge: 1 }, msg: 'Checkmate! You did not see it coming, but neither did they.' },
    { label: 'Play Whot with roommates', mins: 30, fx: { fun: 18, social: 7 }, msg: '"Pick two!" The whole room shouted when you called check up.' },
    { label: 'Watch Nollywood on your phone', home: true, mins: 60, fx: { fun: 15, energy: -2 }, msg: 'Another village people movie. The twist was wild.' },
    { label: 'Hostel jam session (Fri & Sat nights)', mins: 120, hours: [20, 24], cond: (s) => [4, 5].includes((s.day - 1) % 7), condMsg: () => 'Only on Friday and Saturday nights', fx: { fun: 35, social: 15, energy: -8 }, msg: 'Afrobeats, a speaker and the whole floor dancing in the corridor.' },
    { label: 'Read at your reading table', home: true, read: true, seconds: 180, mins: 90, fx: { knowledge: 8, energy: -5 }, msg: 'Quiet hours at your reading table. A whole chapter done.' },
  ],
  cafeteria: [
    { label: 'Jollof rice & chicken', seconds: 15, mins: 30, hours: [7, 21], cost: 1500, fx: { hunger: 50, social: 3 }, msg: 'That jollof hit different.' },
    { label: 'Rice & beans with dodo', seconds: 15, mins: 30, hours: [7, 21], cost: 1000, fx: { hunger: 45 }, msg: 'Rice, beans and plantain. Correct combo.' },
    { label: 'Amala & ewedu', seconds: 15, mins: 30, hours: [7, 21], cost: 900, fx: { hunger: 40 }, msg: 'Filling and sweet.' },
    { label: 'Puff-puff & zobo', seconds: 10, mins: 15, hours: [7, 21], cost: 400, fx: { hunger: 15, social: 3, fun: 3 }, msg: 'Quick snack, small gist.' },
    { label: 'Hang out with friends', mins: 60, hours: [7, 21], cost: 300, fx: { social: 15, fun: 10 }, msg: 'Good vibes at the cafeteria.' },
  ],
  library: [
    { label: 'Study alone', study: true, mins: 120, hours: [8, 22], fx: { knowledge: 12, energy: -8 }, msg: 'Deep focus. You covered two topics.' },
    { label: 'Group study', study: true, mins: 120, hours: [8, 22], fx: { knowledge: 8, social: 10, energy: -6 }, msg: 'Your study group carried you a bit.' },
    { label: 'Photocopy handouts', mins: 15, hours: [8, 22], cost: 300, fx: { knowledge: 4 }, msg: 'Handouts secured.' },
  ],
  senate: [
    { label: 'Check your results', mins: 5, results: true },
    { label: 'Work-study job', mins: 180, hours: [8, 16], earn: 3000, fx: { energy: -15 }, msg: 'Filing and errands at the registry. +₦3,000' },
    { label: 'Pay school fees at the bursary', mins: 30, hours: [8, 16], cond: (s) => !!s.fees && !feesPaid(s), condMsg: () => 'Your school fees are paid', run: (s) => { const r = payFeesYourself(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
    { label: 'Register a carryover (₦5,000)', mins: 30, hours: [8, 16], cond: (s) => openCarryovers(s).some((c) => !c.paid), condMsg: () => 'No carryover to register', run: (s) => { const r = payCarryover(s); return { msg: r.msg, kind: r.ok ? 'warn' : 'bad' }; } },
    { label: 'Sort out course registration', reg: true, mins: 60, hours: [9, 15], fx: { knowledge: 2, social: -3 }, msg: 'The queue was long, but your courses are registered.' },
  ],
  sug: [
    { label: 'Attend SUG meeting', mins: 60, hours: [16, 20], fx: { social: 20 }, msg: 'Heated debate about hostel water supply.' },
    { label: 'Play table tennis', mins: 60, hours: [8, 22], fx: { social: 10, energy: -5, fun: 15 }, msg: 'You won two out of three games.' },
    { label: 'Play chess in the games room', mins: 45, hours: [8, 22], fx: { fun: 15, social: 7, knowledge: 1 }, msg: 'Your knight did all the work. Two people asked for a rematch.' },
    { label: 'Play draughts in the games room', mins: 30, hours: [8, 22], fx: { fun: 14, social: 7 }, msg: 'Jump, jump, crown! You cleared the board.' },
    { label: 'Movie night at the SUG', mins: 120, hours: [19, 23], cost: 300, fx: { fun: 25, social: 5 }, msg: 'Projector, plastic chairs and popcorn. The whole hall screamed at the jump scare.' },
    { label: 'Departmental dinner night', mins: 180, hours: [18, 23], cost: 3000, cond: (s) => [20, 21].includes(s.day % 28), condMsg: () => 'Departmental dinner holds on Day 20–21 of each semester', fx: { fun: 45, social: 25, hunger: 40, energy: -8 }, msg: 'Dinner outfits, awards and a DJ. Your class won "Most Lively Department".' },
    { label: 'Vote in SUG elections', mins: 45, hours: [9, 17], cond: (s) => s.day % 14 === 10 && s.votedDay !== s.day, condMsg: () => 'Only during SUG election week (Day 10, 24, ...)', vote: true, fx: { social: 10 }, msg: 'You voted. Your candidate promised constant light and water.' },
    { label: 'Tutor junior students', mins: 120, hours: [10, 20], earn: 2500, skill: { teaching: 8 }, fx: { knowledge: 3, energy: -10 }, msg: 'Teaching helps you learn too. +₦2,500' },
  ],
  sports: [
    { label: 'Play football', mins: 90, hours: [6, 20], fx: { energy: -18, hunger: -10, social: 18, hygiene: -25, fun: 15 }, msg: 'You scored a banger!' },
    { label: 'Jog round the track', mins: 45, hours: [6, 20], fx: { energy: -8, social: 2, fun: 3 }, msg: 'You feel fit.' },
    { label: 'Watch a match', mins: 60,
      cond: s => campusDay(s).football,
      condMsg: s => campusDay(s).rain ? 'Match on hold during rain' : 'Five-a-side runs 16:00–18:30 in dry weather', fx: { social: 12, fun: 20 }, msg: 'Faculty of Law vs Engineering. What a game!' },
  ],
  gate: [
    { label: 'Run POS business', mins: 180, hours: [8, 20], earn: 3500, skill: { business: 6 }, fx: { energy: -12, social: 5 }, msg: 'Withdrawals all day. +₦3,500' },
    { label: 'Buy suya from the mallam', seconds: 10, mins: 15, hours: [17, 23], cost: 700, fx: { hunger: 25, fun: 3 }, msg: 'Spicy and perfect.' },
    { label: 'Day out at Jabi Lake (bus to the city)', mins: 300, hours: [8, 15], cost: 4000, fx: { fun: 60, social: 10, energy: -15, hunger: 10 }, msg: 'Boat ride, grilled fish and pictures by the lake. Abuja is sweet.' },
    { label: 'Cinema at a city mall', mins: 240, hours: [10, 19], cost: 5000, fx: { fun: 50, energy: -8 }, msg: 'Big screen, cold drink, and a Nollywood blockbuster.' },
  ],
  market: [
    // Provision shop
    { label: 'Provision shop: foodstuff — rice, beans & garri (6 meals)', mins: 30, hours: [7, 23], cost: 3600, haggle: true, pantry: 6, msg: 'Mama Ngozi threw in extra pepper. Your locker is full again.' },
    { label: 'Provision shop: noodles, milk & Milo (3 meals)', mins: 20, hours: [7, 23], cost: 1700, haggle: true, pantry: 3, msg: 'Provisions sorted for the week.' },
    { label: 'Provision shop: toiletries — soap, toothpaste & sponge', mins: 15, hours: [7, 23], cost: 1500, haggle: true, fx: { hygiene: 15 }, msg: 'Fresh soap and a new sponge. You smell like money.' },
    { label: 'Provision shop: help arrange goods', mins: 120, hours: [7, 18], earn: 1500, skill: { business: 4 }, fx: { energy: -10, social: 8 }, msg: 'Mama Ngozi paid you and said you have good hands. +₦1,500' },
    // Mai shai (the aboki indomie spot)
    { label: 'Mai shai: indomie & egg', seconds: 15, mins: 20, hours: [6, 24], cost: 800, haggle: true, fx: { hunger: 38, fun: 4 }, msg: 'The aboki fried your indomie with two eggs and plenty pepper. Na him sabi.' },
    { label: 'Mai shai: tea & bread', seconds: 10, mins: 15, hours: [6, 11], cost: 500, fx: { hunger: 22, energy: 4 }, msg: 'Hot Lipton with milk and Agege bread. Perfect morning.' },
    // Restaurant (buka)
    { label: 'Buka: rice, stew & beef', seconds: 15, mins: 30, hours: [8, 22], cost: 1300, haggle: true, fx: { hunger: 48, fun: 5 }, msg: 'Mama Put gave you a correct portion. You are satisfied.' },
    { label: 'Buka: amala, ewedu & gbegiri', seconds: 15, mins: 30, hours: [9, 21], cost: 1500, fx: { hunger: 52, fun: 6 }, msg: 'Soft amala and hot gbegiri. You may need a nap now.' },
    { label: 'Buka: catfish pepper soup', seconds: 15, mins: 30, hours: [17, 23], cost: 2500, fx: { hunger: 40, fun: 12, social: 4 }, msg: 'The pepper soup cleared your sinuses and your sorrows.' },
    // Phone repair
    { label: 'Phone repair: charge your phone', seconds: 60, mins: 30, hours: [8, 21], cost: 200, fx: { fun: 4, social: 4 }, msg: 'Phone at 100%. You can go back online.', run: (s) => { chargeEverything(s); } },
    { label: 'Phone repair: fix your cracked screen', mins: 60, hours: [8, 19], cost: 6000, haggle: true, fx: { fun: 10 }, msg: 'New screen, no more cracks. The repair guy even added a screen guard.' },
    { label: 'Phone repair: help the technician', mins: 120, hours: [9, 18], earn: 2000, skill: { tech: 5 }, fx: { energy: -8, knowledge: 1 }, msg: 'You learnt to change a charging port. +₦2,000' },
    // Cyber café
    { label: 'Cyber café: browse & research (1 hour)', mins: 60, hours: [8, 22], cost: 500, fx: { knowledge: 3, fun: 3 }, msg: 'Research done, plus a small YouTube break.' },
    { label: 'Cyber café: photocopy past questions', mins: 20, hours: [8, 21], cost: 400, fx: { knowledge: 2 }, msg: 'You photocopied last year\'s past questions. Gold.' },
    // Jewellery and perfume
    { label: 'Jewellery shop: buy a chain or bracelet', mins: 20, hours: [9, 20], cost: 3500, haggle: true, clout: 2, fx: { fun: 8 }, msg: 'Shining like a star. +2 Clout' },
    { label: 'Perfume shop: buy perfume oil', mins: 15, hours: [9, 21], cost: 2500, haggle: true, clout: 1, fx: { hygiene: 10, social: 6 }, msg: 'Oud oil that people will ask you about. +1 Clout' },
    // Courtyard
    { label: 'Roasted corn & ube from the roadside', seconds: 10, mins: 15, hours: [16, 23], cost: 400, haggle: true, fx: { hunger: 20, fun: 4 }, msg: 'Hot corn and soft ube. Harmattan snack of champions.' },
    { label: 'Buy airtime & data', mins: 10, hours: [7, 23], cost: 1000, fx: { fun: 6, social: 6 }, msg: 'Data loaded. Back online.' },
    { label: 'Buy ankara fabric', mins: 20, hours: [8, 20], cost: 2500, haggle: true, cond: (s) => !(s.ownedItems || []).includes('pattern:ankara'), condMsg: () => 'You already have ankara fabric',
      run: (s) => { (s.ownedItems ??= []).push('pattern:ankara'); return { msg: 'Six yards of bright ankara. It is in your wardrobe now: pick it under Pattern.', kind: 'good' }; } },
  ],
  mosque: [
    { label: 'Make ablution (wudu)', mins: 5, fx: { hygiene: 4 }, msg: 'Cool water on a hot afternoon. You are fresh and ready to pray.' },
    { label: 'Pray (Salah)', mins: 20, fx: { fun: 5, social: 4 }, msg: 'You prayed in the cool of the mosque. Your mind feels calm and clear.' },
    { label: 'Jumu\'ah prayer', mins: 90, hours: [13, 15], cond: (s) => (s.day - 1) % 7 === 4, condMsg: () => 'Jumu\'ah is on Fridays, 1pm to 3pm', fx: { social: 18, fun: 6 }, msg: 'Jumu\'ah done. The khutbah was about patience during exams. You greeted plenty friends after.' },
    { label: 'Join the Qur\'an study circle', mins: 60, hours: [16, 20], fx: { knowledge: 2, social: 10 }, msg: 'Good discussion at the study circle tonight.' },
    { label: 'Help clean the mosque (volunteer)', mins: 45, hours: [7, 18], fx: { social: 8, energy: -5, hygiene: -5 }, clout: 1, msg: 'The imam thanked you. People are noticing your good heart.' },
  ],
  keke: AREAS.flatMap((A) => rideVariants(`to ${A.name}`, A, A.id)).filter(a => a.mode !== 'okada'),
  'outside-park': AREAS.flatMap((A) => rideVariants(`to ${A.name}`, A, A.id)),
  square: [
    { label: 'Take photos at the square', mins: 20, hours: [7, 19], fx: { fun: 8, social: 6 }, msg: 'Golden-hour pictures with the grandstands behind you. Your UniGram is about to eat.' },
    { label: 'Sit in the stands and gist', mins: 45, hours: [7, 22], fx: { social: 12, fun: 6 }, msg: 'The grandstand is the best gist spot on campus.' },
    { label: 'Watch the Saturday night show', mins: 150, hours: [19, 24], cost: 1500, cond: (s) => (s.day - 1) % 7 === 5, condMsg: () => 'Shows hold on Saturday nights',
      fx: { fun: 35, social: 14, energy: -10 }, clout: 2, msg: 'Live band, comedians and a DJ under the floodlights. The square was packed. +2 Clout' },
  ],
  ict: [
    { label: 'Practise for CBT exams', mins: 60, hours: [8, 17], cost: 300, fx: { knowledge: 6, energy: -4 }, msg: 'You did a mock CBT. You now know where the "Next" button hides.' },
    { label: 'Browse on the campus Wi-Fi', mins: 60, hours: [8, 18], fx: { knowledge: 2, fun: 8 }, msg: 'The Wi-Fi was fast today. Small miracle.' },
    { label: 'Fix your portal login at the help desk', mins: 30, hours: [9, 15], fx: { social: 2 }, msg: 'The ICT staff reset your portal password. Write it down this time.' },
    { label: 'Help out at the ICT help desk', mins: 180, hours: [9, 16], earn: 2500, skill: { tech: 5 }, fx: { energy: -12, knowledge: 2 }, msg: 'You helped freshers fix their portal logins. +₦2,500' },
  ],
  halls: [
    FACULTY[0],
    { gst: true, label: 'Attend a GST lecture in the big hall', mins: 90, hours: [8, 16], cond: (s) => !(s.strike > 0), condMsg: () => 'ASUU strike: no lectures', fx: { knowledge: 6, social: 8, energy: -5 }, msg: 'You found a seat in the GST hall and took notes.' },
    { label: 'Read in an empty hall', study: true, mins: 90, hours: [7, 22], fx: { knowledge: 7, energy: -5 }, msg: 'A whole lecture theatre to yourself. You covered a lot.' },
    { label: 'Join an evening tutorial class', mins: 120, hours: [16, 21], cost: 1000, fx: { knowledge: 12, social: 6, energy: -8 }, msg: 'The tutor explained it better than the lecturer. Money well spent.' },
  ],
  press: [
    { label: 'Buy a textbook', mins: 20, hours: [9, 17], cost: 3500, fx: { knowledge: 6 }, msg: 'A fresh textbook with that new-book smell.' },
    { label: 'Buy a past questions booklet', mins: 15, hours: [9, 17], cost: 1500, fx: { knowledge: 5 }, msg: 'Ten years of past questions. Some of them repeat, wink wink.' },
    { label: 'Bind your project or notes', mins: 30, hours: [9, 17], cost: 2000, fx: { fun: 3 }, msg: 'Neatly bound with a clear cover. Looks official.' },
    { label: 'Help in the print room', mins: 180, hours: [9, 16], earn: 2500, skill: { business: 3 }, fx: { energy: -12, knowledge: 1 }, msg: 'You collated exam booklets all afternoon. +₦2,500' },
  ],
  snooker: [
    { label: 'Play a frame of snooker', mins: 30, hours: [10, 24], cost: 300, fx: { fun: 15, social: 8 }, msg: 'You potted the black to win. Small celebration.' },
    { label: 'Watch football on the big screen', mins: 120, hours: [14, 24], cost: 200, fx: { fun: 20, social: 12, energy: -4 }, msg: 'Loud, sweaty and worth it. Somebody almost cried at the penalty.' },
    { label: 'Buy a cold drink', mins: 10, hours: [10, 24], cost: 400, fx: { fun: 4, hunger: 5 }, msg: 'Ice cold. Exactly what the heat needed.' },
  ],
  minimart: [
    { label: 'Buy a meat pie & drink', mins: 10, hours: [7, 23], cost: 1200, fx: { hunger: 25, fun: 4 }, msg: 'Warm meat pie and a cold Malt. Correct.' },
    { label: 'Buy groceries (4 meals)', mins: 20, hours: [7, 23], cost: 4000, pantry: 4, msg: 'Noodles, eggs, bread and tea. Your locker is happy.' },
    { label: 'Buy toiletries', mins: 15, hours: [7, 23], cost: 1800, fx: { hygiene: 15 }, msg: 'Toothpaste, soap and a new bucket sponge.' },
  ],
  cyber: [
    { label: 'Browse & research (1 hour)', mins: 60, hours: [8, 21], cost: 500, fx: { knowledge: 3, fun: 3 }, msg: 'Research done, and you checked the scores too.' },
    { label: 'Type a document', mins: 45, hours: [8, 20], cost: 700, fx: { knowledge: 1 }, msg: 'The typist was fast. Only two typos.' },
    { label: 'Take a computer class', mins: 120, hours: [9, 18], cost: 2000, skill: { tech: 4 }, fx: { knowledge: 6, energy: -6 }, msg: 'Excel formulas today. You feel like a data analyst.' },
  ],
  privatehostel: [
    { label: 'Visit a friend at Adem Baba', mins: 60, hours: [8, 22], fx: { social: 14, fun: 8 }, msg: 'Your friend has light, cold water and a fan. You are considering moving.' },
    { label: 'Ask about a bedspace', mins: 15, hours: [9, 18], fx: { social: 2 }, msg: 'The caretaker says bedspaces cost more than the school hostel, but there is light most nights.' },
    { label: 'Charge your phone on their generator', seconds: 60, mins: 30, hours: [18, 23], cost: 200, fx: { fun: 4 }, msg: 'Phone charged while you gisted with the caretaker.', run: (s) => { chargeEverything(s); } },
  ],
  health: [
    { label: 'See the nurse', mins: 45, cost: 500, fx: { energy: 12 }, msg: 'Checked out. Rest well.' },
    { label: 'Buy vitamins', mins: 10, cost: 300, fx: { energy: 5 }, msg: 'Small boost.' },
  ],
};

const PUBLIC_TOILET = { label: 'Use the public toilet', seconds: 8, mins: 10, fx: { bladder: 100, hygiene: -3 }, msg: 'The toilet was not the cleanest, but you managed.' };
for (const a of ACTIONS.market) a.marketStall = true;
for (const k of ['cafeteria', 'library', 'faculty', 'sug', 'sports', 'keke', 'outside-park', 'market', 'ict', 'halls', 'snooker', 'minimart']) ACTIONS[k]?.push(PUBLIC_TOILET);
for (const [k, list] of Object.entries(TRAINING)) ACTIONS[k].push(...list);
const PRINT = { label: 'Print your assignment at the cybercafé', mins: 20, hours: [8, 20], cond: (s) => { const a = currentAssignment(s); return !!a && !a.printed && !a.submitted && s.day <= a.due; }, condMsg: (s) => { const a = currentAssignment(s); return !a ? 'No assignment right now' : a.submitted ? 'Already submitted' : a.printed ? 'Already printed' : 'Deadline passed'; }, run: (s) => { const r = printAssignment(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } };
ACTIONS.library.push(PRINT); ACTIONS.gate.push(PRINT); ACTIONS.market.push(PRINT); ACTIONS.ict.push(PRINT); ACTIONS.cyber.push(PRINT); ACTIONS.press.push(PRINT);
// Gear, cooking and cheap food at home (hostel and lodge).
const HOME_LIFE = [
  { label: 'Plug in your phone in your room', home: true, seconds: 45, mins: 30, cond: (s) => (homePower(s, powerOn(s)) || (s.genUntil || 0) > s.day * 1440 + s.minutes) && (s.battery ?? 100) < 95, condMsg: (s) => ((s.battery ?? 100) >= 95 ? 'Your phone is full' : 'No light in your room right now'),
    run: (s) => ({ msg: `Phone is at ${charge(s, 50)}%. It keeps charging while you are home and there is light.`, kind: 'good' }) },
  { label: "🔋 Borrow your roommate's power bank", home: true, seconds: 20, mins: 10, cond: (s) => (s.battery ?? 100) <= 30 && s.pbBorrowDay !== s.day, condMsg: (s) => (s.pbBorrowDay === s.day ? 'Once a day. They need it too' : 'Only when your phone is low (30% or less)'),
    run: (s) => { s.pbBorrowDay = s.day; return { msg: `"Bring am back o!" Your phone is at ${charge(s, 40)}%.`, kind: 'good' }; } },
  { label: 'Soak garri with groundnut & sugar', home: true, seconds: 10, mins: 10, cost: 150, fx: { hunger: 25, fun: -2 }, msg: 'Sapa meal of champions. Cold, sweet and filling.' },
  { label: 'Cook indomie & egg in your room', home: true, seconds: 20, mins: 20, pantry: -1, cond: (s) => !!cooker(s, powerOn(s)), condMsg: (s) => (!hasGear(s, 'hotplate') && !hasGear(s, 'gas') ? 'Buy a hotplate or gas (My Room → Gear)' : hasGear(s, 'gas') ? 'Your gas is finished. Refill it.' : 'No light for your hotplate'), fx: { hunger: 35, fun: 3 }, run: (s) => ({ msg: 'Indomie, egg and pepper. Better than any bukka.' + useCooker(s, cooker(s, powerOn(s))), kind: 'good' }) },
  { label: 'Cook a pot of stew & rice (4 meals)', home: true, seconds: 40, mins: 90, cost: 3500, haggle: true, cond: (s) => !!cooker(s, powerOn(s)) && !potMeals(s), condMsg: (s) => (potMeals(s) ? 'You still have stew in the pot' : 'You need a working hotplate or gas'), fx: { hunger: 40, fun: 6, energy: -5 }, run: (s) => { const how = cooker(s, powerOn(s)); s.pot = { meals: 3, day: s.day }; return { msg: `Big pot of stew done. You ate and kept 3 plates${hasGear(s, 'fridge') ? ' in your fridge' : '. Without a fridge it spoils by tomorrow'}.` + useCooker(s, how), kind: 'good' }; } },
  { label: 'Eat from your pot of stew', home: true, seconds: 15, mins: 15, cond: (s) => potMeals(s) > 0, condMsg: () => 'No stew left (or it spoiled)', fx: { hunger: 45, fun: 3 }, run: (s) => { s.pot.meals -= 1; return { msg: `Warm stew and rice. ${s.pot.meals} plate${s.pot.meals === 1 ? '' : 's'} left.`, kind: 'good' }; } },
];
// What the things in your home let you do. They only show when they are standing in the house.
const lit = (s) => homePower(s, powerOn(s)) || (s.genUntil || 0) > s.day * 1440 + s.minutes;
const withThing = (id, a, more = null) => ({ home: true, ...a, show: (s) => atHomeHas(s, id), cond: (s) => atHomeHas(s, id) && lit(s) && (!more || atHomeHas(s, more)), condMsg: (s) => (more && !atHomeHas(s, more) ? 'You need a TV in the house too' : 'No light. Try the generator') });
const THING_ACTIONS = [
  withThing('tv', { label: 'Watch a film on your TV', seconds: 60, mins: 90, fx: { fun: 26, energy: -2 }, msg: 'Nollywood, a cold drink and nobody to share the remote with.' }),
  withThing('console', { label: 'Play a match on your Game console', seconds: 40, mins: 60, fx: { fun: 30, social: 4, energy: -4 }, msg: 'Last-minute goal! You shouted till the neighbours knocked.' }, 'tv'),
  withThing('theatre', { label: 'Blast Afrobeats on your Home theatre', seconds: 20, mins: 30, fx: { fun: 18, social: 3 }, msg: 'The whole street is dancing. One landlord is not.' }),
  withThing('treadmill', { label: 'Workout on your Treadmill', seconds: 26, mins: 40, fx: { fun: 8, energy: -12, hygiene: -12, hunger: -8 }, msg: 'Forty minutes and you did not leave the house.' }),
  withThing('washer', { label: 'Do laundry with your Washing machine', seconds: 30, mins: 45, fx: { hygiene: 20, fun: 2 }, msg: 'No bucket, no sore hands. Your clothes smell like a hotel.' }),
  withThing('microwave', { label: 'Warm a ready meal with your Microwave', seconds: 10, mins: 10, cost: 900, fx: { hunger: 32, fun: 2 }, msg: 'Two minutes and it was hot.' }),
  withThing('dispenser', { label: 'Drink cold water from your Water dispenser', seconds: 10, mins: 5, fx: { energy: 4, fun: 2, bladder: -6 }, msg: 'Ice cold. Abuja heat has no power here.' }),
];
for (const k of ['hostel']) ACTIONS[k].push(...HOME_LIFE, ...THING_ACTIONS, ...ROOMMATE_ACTIONS);
for (const k of ['cafeteria', 'library', 'faculty', 'sug', 'sports', 'senate', 'gate', 'keke', 'outside-park', 'health', 'market']) ACTIONS[k]?.push(BENCH_NAP);

const addFun = (s, n) => { s.fun = clamp((s.fun ?? 70) + n, 0, 100); };
// Your own bathroom and kitchen, or the ones the whole compound shares.
const ownPlace = (s) => ['selfcon', 'mini', 'flat', 'duplex'].includes(s.house?.type) && offCampus(s), sharedPlace = (s) => !ownPlace(s);
const only = (show, a) => ({ ...a, show, cond: a.cond ? (s) => show(s) && a.cond(s) : show, condMsg: a.condMsg || (() => 'Not in this house') });
ACTIONS.hostel.push(...waterActions(only));
const QUEUES = ['Three people were ahead of you with their buckets. You danced on one leg for ten minutes.', '“Who is inside? Come out!” The whole passage was waiting.', 'Your neighbour used your water to flush. You fetched another bucket.'];
const AREA_ACTIONS = [
  only(sharedPlace, { label: 'Bath at your lodge', home: true, bath: true, mins: 20, cost: 100, fx: { hygiene: 70 }, msg: 'You bought water from the mai ruwa and had a bath.' }),
  only(ownPlace, { label: 'Bath at your lodge, in your own bathroom', home: true, bath: true, mins: 15, fx: { hygiene: 80, fun: 2 }, msg: 'Nobody knocked. You even sang.' }),
  only(sharedPlace, { label: 'Use the toilet at your lodge', home: true, seconds: 8, mins: 10, fx: { bladder: 100 }, msg: 'Relief.',
    run: (s, { rng }) => (s.house?.type === 'faceme' && rng() < 0.35 ? (s.hygiene = clamp(s.hygiene - 3, 0, 100), addFun(s, -3), { msg: QUEUES[s.day % QUEUES.length], kind: 'warn' }) : { msg: 'Relief.', kind: 'good' }) }),
  only(ownPlace, { label: 'Use your own toilet at your lodge', home: true, seconds: 8, mins: 5, fx: { bladder: 100, hygiene: 1 }, msg: 'Your own toilet. No queue, no shouting.' }),
  { label: 'Use a public toilet', seconds: 8, mins: 10, cost: 50, fx: { bladder: 100, hygiene: -3 }, msg: 'Paid ₦50 at the public convenience.' },
  { label: 'Sleep at your lodge', mins: 480, sleep: true, nepa: true, home: true, fx: { energy: 75 } },
  only(sharedPlace, { label: 'Cook noodles on the shared stove', seconds: 20, mins: 30, home: true, cost: 200, pantry: -1, fx: { hunger: 30 }, msg: 'You put ₦200 kerosene in the compound stove and made noodles.' }),
  only(ownPlace, { label: 'Cook noodles in your own kitchen', seconds: 20, mins: 20, home: true, cost: 100, pantry: -1, fx: { hunger: 34, fun: 2 }, msg: 'Noodles, egg, onions and peace. Nobody asked for “small”.' }),
  { label: 'Read at your reading table', home: true, read: true, seconds: 180, mins: 90, fx: { knowledge: 8, energy: -5 }, msg: 'You read in your room while the generator hummed next door.' },
  { label: 'Eat at a mama put', seconds: 15, mins: 30, hours: [7, 22], cost: 700, fx: { hunger: 40, social: 3 }, msg: 'Cheap and filling.' },
  { label: 'Buy foodstuff (3 packs of noodles)', seconds: 30, mins: 30, hours: [7, 20], cost: 1800, haggle: true, pantry: 3, msg: 'Foodstuff secured.' },
  { label: 'Hang out with friends', seconds: 60, mins: 120, hours: [10, 23], cost: 500, fx: { social: 20, energy: -5, fun: 15 }, msg: 'Good vibes off campus.' },
  { label: 'Play FIFA at the game centre', seconds: 60, mins: 60, hours: [10, 23], cost: 300, fx: { fun: 25, social: 5 }, msg: 'You scored a last-minute winner. The whole game centre shouted.' },
  { label: 'Bread & egg from the kiosk', seconds: 10, mins: 15, hours: [6, 22], cost: 500, haggle: true, fx: { hunger: 30 }, msg: 'Agege bread and fried egg. Sapa approved.' },
  { label: 'Pay your lodge rent', seconds: 15, mins: 15, cond: (s) => offCampus(s) && s.rent && !s.rent.paid, condMsg: () => 'Your rent is paid', run: (s) => { const r = payRent(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  { label: 'Pay your NEPA bill', seconds: 15, mins: 15, cond: (s) => offCampus(s) && s.nepaBill && !s.nepaBill.paid, condMsg: () => 'Your NEPA bill is paid', run: (s) => { const r = payNepa(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  { label: 'Buy fuel & run your generator (3h)', home: true, seconds: 15, mins: 15, cond: (s) => offCampus(s) && !homePower(s, powerOn(s)), condMsg: () => 'You have light already', run: (s) => { const r = runGenerator(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  { label: 'Refill your gas cylinder', seconds: 15, mins: 30, hours: [8, 19], cond: (s) => hasGear(s, 'gas') && (s.gasMeals || 0) < 12, condMsg: (s) => (hasGear(s, 'gas') ? 'Your gas is full' : 'You do not own a gas cylinder'), run: (s) => { const r = refillGas(s); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } },
  ...SALON.map((S) => ({ ...S, seconds: Math.min(60, S.mins), restyle: true, cond: (s) => s.appearance?.hair !== S.hair || !!hairOffence(s.appearance, s.gender), condMsg: () => 'Your hair is already like that', run: (s) => { restyle(s, S.hair); return { msg: S.msg, kind: 'good' }; } })),
];
const GWAGS = [
  { label: 'Visit friends at the mini campus', seconds: 60, mins: 90, hours: [8, 18], fx: { social: 15, energy: -4, fun: 10 }, msg: 'You linked up with your guys at the mini campus.' },
  { label: 'Market run (4 packs of noodles)', seconds: 60, mins: 90, hours: [6, 20], cost: 2400, haggle: true, pantry: 4, msg: 'Market run done.' },
  { label: 'Shawarma & Chapman at a Gwags spot', seconds: 15, mins: 40, hours: [12, 24], cost: 3000, fx: { hunger: 40, fun: 15, social: 5 }, msg: 'Double sausage shawarma and a cold Chapman. Allowance well spent.' },
  { label: 'Sunday service at the Chapel of Love (mini campus)', seconds: 90, mins: 120, hours: [8, 13], cond: (s) => (s.day - 1) % 7 === 6, condMsg: () => 'Service is on Sundays, 8am to 1pm', fx: { social: 15, fun: 8 }, msg: 'Praise and worship was on fire at the Chapel of Love. You met coursemates after service.' },
  { label: 'Midweek fellowship at the Chapel of Love', seconds: 90, mins: 90, hours: [17, 20], cond: (s) => (s.day - 1) % 7 === 2, condMsg: () => 'Fellowship is on Wednesdays, 5pm to 8pm', fx: { social: 12, knowledge: 1 }, msg: 'Bible study and small chops at fellowship.' },
];
// Paid work off campus. Each job can be done once a day in each town.
const townJob = (id, label, mins, hours, earn, skill, fx, msg) => ({ label, seconds: 120, mins, hours, earn, skill, fx, gig: `town:${id}`,
  cond: (s) => !(s.gigsDay === s.day && s.gigsDone?.includes(`town:${id}`)), condMsg: () => 'Done for today. Come back tomorrow', msg });
const TOWN_ONLY = {
  giri: [
    townJob('giri-wash', 'Wash kekes at the junction', 120, [7, 18], 1800, { business: 3 }, { energy: -15, hygiene: -12 }, 'Six kekes, all shining. The riders paid you on the spot.'),
    { label: 'Suya & cold malt at the joint', seconds: 15, mins: 30, hours: [16, 24], cost: 1500, fx: { hunger: 30, fun: 10, social: 4 }, msg: 'Hot suya with plenty of onions and yaji. Giri nights!' },
    { label: 'Play street football on the open field', seconds: 60, mins: 60, hours: [7, 19], fx: { fun: 22, social: 10, energy: -14, hygiene: -14 }, msg: 'You played till the dust covered your boots. Two goals!' },
  ],
  iddo: [
    townJob('iddo-farm', 'Weed the vegetable farm', 120, [6, 18], 1800, { business: 2 }, { energy: -16, hygiene: -12 }, 'The farmer paid you and praised your ridges.'),
    townJob('iddo-blocks', 'Load blocks at the block industry', 120, [7, 18], 2400, { business: 2 }, { energy: -22, hygiene: -15 }, 'Heavy work, honest money.'),
    { label: 'Watch football at the viewing centre', seconds: 60, mins: 105, hours: [12, 24], cost: 300, fx: { fun: 24, social: 10, energy: -3 }, msg: 'The whole viewing centre jumped when the goal went in.' },
  ],
  gwagwalada: [
    ...GWAGS,
    townJob('gwags-trade', 'Sell goods for a market trader', 150, [7, 18], 2500, { business: 6 }, { energy: -14, social: 5 }, 'You sold out the tomatoes before evening.'),
  ],
};
// Sports betting: three tickets a day, and the shop always has the edge.
export const BET_LIMIT = 3;
const betsToday = (s) => (s.bets?.day === s.day ? s.bets.n : 0);
const ticket = (label, cost, chance, pays) => ({ label: `Betting shop: ${label}`, seconds: 20, mins: 30, hours: [8, 23], cost, cond: (s) => betsToday(s) < BET_LIMIT, condMsg: () => 'Three tickets a day is the limit. Come back tomorrow',
  run: (s, { rng }) => {
    s.bets = { day: s.day, n: betsToday(s) + 1 };
    if (rng() < chance) { s.money += pays; s.fun = clamp(s.fun + 12, 0, 100); return { msg: `Ticket don land! You won ${fmtMoney(pays)}.`, kind: 'good' }; }
    s.fun = clamp(s.fun - 5, 0, 100);
    return { msg: `Ticket don cut. ${fmtMoney(cost)} gone. ${s.bets.n >= BET_LIMIT ? 'That is enough for today.' : 'Most tickets lose, so only stake what you can spare.'}`, kind: 'bad' };
  } });
const gearBuy = (shop, id, what, hours) => { const G = GEAR.find((g) => g.id === id);
  return { buys: id, label: `${shop}: buy ${what} (${fmtMoney(G.price)})`, seconds: 15, mins: 15, hours, cond: (s) => !hasGear(s, id) && s.money >= G.price, condMsg: (s) => (hasGear(s, id) ? 'You already have one' : `Not enough money (${fmtMoney(G.price)})`), run: (s) => { const r = buyGear(s, id); return { msg: r.msg, kind: r.ok ? 'good' : 'bad' }; } }; };
const quick = (label, cost, hours, fx, msg, more = {}) => ({ label, seconds: 15, mins: 15, hours, cost, fx, msg, ...more });
// What each kind of shop sells. A town gets the actions of the places it has (see towns.js).
const SHOPS = {
  grill: () => [
    quick('Fish & grill: roast croaker & chips', 4500, [12, 23], { hunger: 55, fun: 10 }, 'Fresh fish, hot pepper sauce, plantain on the side.', { haggle: true }),
    quick('Fish & grill: catfish pepper soup', 3000, [12, 23], { hunger: 38, fun: 8, energy: 4 }, 'One spoon and your nose started running.'),
  ],
  bet: () => [ticket('2 odds ticket (₦500 pays ₦1,000)', 500, 0.42, 1000), ticket('10 odds accumulator (₦500 pays ₦5,000)', 500, 0.07, 5000), ticket('virtual match (₦200 pays ₦500)', 200, 0.3, 500)],
  phones: (id) => [
    quick('Phone shop: charge your phone', 100, [7, 22], { social: 2 }, 'Phone at 100%.', { run: (s) => { chargeEverything(s); } }),
    quick('Phone shop: airtime & data', 1000, [7, 22], { fun: 6, social: 6 }, 'Data loaded. Back online.'),
    gearBuy('Phone shop', 'powerbank', 'a power bank', [8, 21]), gearBuy('Phone shop', 'lamp', 'a rechargeable lamp', [8, 21]), gearBuy('Phone shop', 'solarfan', 'a solar fan', [8, 21]),
    townJob(`${id}-phones`, 'Phone shop: help repair phones', 120, [9, 19], 2000, { tech: 6 }, { energy: -8 }, 'You changed two screens and a charging port.'),
  ],
  market2: () => [
    quick('Supermarket: carton of noodles (8 packs)', 4200, [8, 22], {}, 'A full carton. You are safe from sapa for a while.', { pantry: 8, haggle: true }),
    quick('Supermarket: soap, toothpaste & sponge', 1500, [8, 22], { hygiene: 15 }, 'Fresh soap and a new sponge.'),
    quick('Supermarket: cold drink & biscuits', 700, [8, 22], { hunger: 15, fun: 5 }, 'Cold and sweet.'),
    gearBuy('Supermarket', 'hotplate', 'a hotplate', [8, 22]), gearBuy('Supermarket', 'gas', 'a gas cylinder & burner', [8, 22]), gearBuy('Supermarket', 'earplugs', 'earplugs', [8, 22]),
  ],
  boutique: () => [
    { label: 'Boutique: join the okrika sale (25% off clothes today)', mins: 15, hours: [8, 20], cond: (s) => s.okrika !== s.day, condMsg: () => 'You are in. Open Wardrobe to shop', fx: { fun: 6 },
      run: (s) => { s.okrika = s.day; return { msg: 'New bale just opened! Everything in Wardrobe is 25% off until midnight.', kind: 'good' }; } },
    quick('Boutique: pick okrika (thrift) clothes', 1500, [8, 20], { fun: 12 }, 'First grade okrika. Nobody will believe the price. +1 Clout', { clout: 1, haggle: true }),
    quick('Boutique: new pair of sneakers', 9000, [8, 20], { fun: 20 }, 'Fresh kicks! Campus will notice. +3 Clout', { clout: 3, haggle: true }),
  ],
  books: () => [
    quick('Bookshop: notebooks & biros', 900, [8, 19], { knowledge: 2 }, 'Five notebooks and a pack of biros.'),
    quick('Bookshop: past questions booklet', 1500, [8, 19], { knowledge: 5 }, 'Ten years of past questions.'),
  ],
  pharmacy: () => [
    { label: 'Chemist: buy drugs for your illness (₦1,200)', seconds: 15, mins: 15, hours: [7, 23], cond: (s) => !!s.sick && s.sick.stage !== 'serious' && s.money >= 1200, condMsg: (s) => (!s.sick ? 'You are not sick' : s.sick.stage === 'serious' ? 'Too serious for the chemist. Go to the Health Centre' : 'Not enough money (₦1,200)'), run: (s) => cure(s, 'chemist') },
    quick('Chemist: plasters, pads & toiletries', 1200, [7, 23], { hygiene: 12 }, 'Sorted for the month.'),
  ],
  cyber: () => [
    quick('Cyber café: charge your phone', 100, [8, 22], { social: 2 }, 'Phone at 100%.', { run: (s) => { chargeEverything(s); } }),
    quick('Cyber café: browse & research', 500, [8, 22], { knowledge: 3, fun: 3 }, 'Research done, plus a small video break.', { seconds: 60, mins: 60 }),
    PRINT,
  ],
  bakery: () => [
    quick('Bakery: hot bread & butter', 600, [6, 21], { hunger: 28, fun: 3 }, 'Straight from the oven.'),
    quick('Bakery: meat pie & cold drink', 900, [8, 21], { hunger: 26, fun: 6 }, 'The meat pie even had meat inside.'),
  ],
  laundry: () => [quick('Laundry: wash & iron your clothes', 800, [8, 20], { hygiene: 25 }, 'Crisp, clean and smelling fresh.')],
  fuel: (id) => [
    townJob(`${id}-fuel`, 'Filling station: attend the pumps', 150, [6, 21], 2600, { business: 4 }, { energy: -14, hygiene: -6 }, 'Long queue, short tempers, but you got paid.'),
    quick('Filling station: ice cream at the mart', 1000, [8, 22], { hunger: 10, fun: 12 }, 'Vanilla and strawberry. Life is good.'),
  ],
  mechanic: (id) => [townJob(`${id}-mechanic`, 'Mechanic yard: help the vulcanizer', 120, [7, 18], 2200, { tech: 5 }, { energy: -15, hygiene: -15 }, 'You patched four tyres. Your hands are black, your pocket is full.')],
  park: () => [quick('Motor park: day trip to Abuja city', 5000, [6, 14], { fun: 45, social: 12, energy: -15 }, 'City Gate, Jabi Lake and plenty of pictures. What a day.', { seconds: 90, mins: 300 })],
};
const ROADSIDE = (id) => [
  quick('Roadside: boiled groundnut & corn', 300, [10, 23], { hunger: 16, fun: 3 }, 'Hot from the pot, wrapped in old newspaper.', { seconds: 10 }),
  quick('Roadside: sausage roll & cold drink', 600, [6, 23], { hunger: 20, fun: 4 }, 'Bought through the window, traffic style.', { seconds: 10 }),
  { label: 'Bus stop: sit and watch the road', seconds: 20, mins: 20, fx: { fun: 5, energy: 3 }, msg: 'Danfo, okada, convoy, goat. The road has everything.' },
  townJob(`${id}-pos`, 'POS stand: run the stand', 120, [8, 20], 1900, { business: 5 }, { energy: -8, social: 4 }, 'No network for ten minutes, but you balanced the cash.'),
];
const townShops = (id) => [...townPlaces(id).flatMap((k) => SHOPS[k]?.(id) || []), ...ROADSIDE(id)];
const townJobs = (id) => [
  townJob(`${id}-mamaput`, 'Serve customers at the mama put', 120, [7, 21], 1800, { business: 3 }, { energy: -12, social: 6 }, 'You served till the pot was empty. Mama added small meat for you.'),
  townJob(`${id}-game`, 'Attend to gamers at the game centre', 120, [10, 22], 1700, { tech: 3 }, { energy: -8, fun: 5 }, 'You collected the fees and settled two arguments.'),
];
for (const A of AREAS) ACTIONS['area-' + A.id] = [doorAction(A.id), ...AREA_ACTIONS, ...TOWN_ONLY[A.id], ...townShops(A.id), ...townJobs(A.id), ...rideVariants('back to campus', A, 'keke'),
  { label: '🚶 Trek back to campus (free)', mins: A.mins * 4, cost: 0, ride: 'keke', mode: 'foot', hours: [6, 19], cond: (s) => (s.money || 0) < A.fare, condMsg: () => 'Only when you cannot afford a ride' }];
for (const A of AREAS) ACTIONS['area-' + A.id].splice(5, 0, ...HOME_LIFE, ...THING_ACTIONS, ...ROOMMATE_ACTIONS);

for (const id of CLUB_IDS) ACTIONS[id] = CLUB_ACTIONS[id];

// Mood: one score from your needs. Very low single needs name the mood (Tired, Hungry…).
// A good mood helps you learn a little more and do slightly better in tests; a bad one hurts.
export function mood(s) {
  const needs = { energy: s.energy, hunger: s.hunger, social: s.social, hygiene: s.hygiene, bladder: s.bladder, fun: s.fun ?? 70 };
  const avg = Object.values(needs).reduce((a, b) => a + b, 0) / 6;
  const [lowKey, low] = Object.entries(needs).sort((a, b) => a[1] - b[1])[0];
  // Sapa (being nearly broke) weighs on everyone.
  const sapa = (s.money ?? 5000) < 2000 && !beaten(s, 'broke');
  const score = Math.round(clamp(avg - Math.max(0, 30 - low) - (sapa ? 8 : 0) + feelingsMoodBonus(s), 0, 100));
  let label, emoji;
  if (sapa && low >= 20 && score < 65) [label, emoji] = ['Sapa', '😩'];
  else if (low < 20) [label, emoji] = { energy: ['Tired', '😴'], hunger: ['Hungry', '😋'], social: ['Lonely', '😔'], hygiene: ['Uncomfortable', '😖'], bladder: ['Pressed', '😬'], fun: ['Bored', '🥱'] }[lowKey];
  else if (score >= 80) [label, emoji] = ['Very Happy', '😄'];
  else if (score >= 65) [label, emoji] = ['Happy', '🙂'];
  else if (score >= 50) [label, emoji] = ['Okay', '😐'];
  else if (score >= 35) [label, emoji] = ['Stressed', '😟'];
  else [label, emoji] = ['Miserable', '😫'];
  // 0.8x (miserable) to 1.2x (very happy) on what you learn; -5 to +5 on test scores.
  return { score, label, emoji, factor: 0.8 + (score / 100) * 0.4, testBonus: Math.round((score - 50) / 10) };
}

// NEPA schedule: on most days the light goes off for a few hours. Same answer for the
// same day and time, so every screen agrees.
// NEPA: most days lose light for a few hours somewhere between 09:00 and 21:00, and on most
// nights it goes at 9:00 PM sharp. Deterministic per day, so a save always sees the same outages.
function outage(day, salt) {
  let x = (Math.imul(day + 7 + salt, 2654435761) >>> 0) || 1;
  return () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
}
export function nightCut(day) { const r = outage(day, 101); return r() < 0.6 ? { start: 21, end: 21 + 2 + Math.floor(r() * 3) } : null; }
export function powerOn(s) {
  const h = s.minutes / 60;
  const n = nightCut(s.day), y = nightCut(s.day - 1);
  if (n && h >= n.start && h < n.end) return false;
  if (y && y.end > 24 && h < y.end - 24) return false;
  const r = outage(s.day, 0);
  if (r() < 0.3) return true;
  const start = 9 + Math.floor(r() * 8), end = start + 2 + Math.floor(r() * 3); // day cuts end by 8 PM
  return !(h >= start && h < end);
}

export function actionCost(s, a) {
  if (!a.haggle) return a.cost;
  const price = hasTrait(s, 'street') ? Math.round(a.cost * 0.85) : a.cost;
  return a.marketStall && hasPerk(s, 'market') ? Math.round(price * 0.9) : price;
}

export function actionStatus(s, a) {
  if (!a.visit && !a.visitors && visiting(s) && ACTIONS.hostel.includes(a)) return { ok: false, reason: RESIDENTS_ONLY };
  if (a.visit && !visiting(s)) return { ok: false, reason: RESIDENTS_ONLY };
  if (a.gst) {
    const lesson = roomLesson(s, campusDay(s).session, s.here, true);
    if (lesson?.seats.full) return { ok: false, reason: fullMessage };
    if (lesson?.until < -30) return { ok: false, reason: 'Doors locked. Wait outside or choose another activity.' };
  }
  if (a.marketStall && !openVenue('market', s.minutes)) return { ok: false, reason: 'Market open 06:40–23:30' };
  const h = s.minutes / 60;
  if (a.hours && (h < a.hours[0] || h >= a.hours[1])) return { ok: false, reason: `Open ${pad2(a.hours[0])}:00–${pad2(a.hours[1])}:00` };
  if (a.cost && s.money < actionCost(s, a)) return { ok: false, reason: `Not enough money (${fmtMoney(actionCost(s, a))})` };
  if (a.pantry < 0 && s.pantry <= 0) return { ok: false, reason: 'No noodles left. Buy some first.' };
  if (a.home && s.residence !== s.here) return { ok: false, reason: "You don't live here" };
  if (a.home && rentLocked(s)) return { ok: false, reason: 'The landlord locked your room. Pay your rent.' };
  if (a.read && !lightSource(s, powerOn(s))) return { ok: false, reason: 'Too dark: NEPA took light. Use a rechargeable lamp, your generator, or read at the library.' };
  if (a.test && feesBlocked(s)) return { ok: false, reason: 'Pay your school fees first (Portal or Senate bursary)' };
  if (a.cond && !a.cond(s)) return { ok: false, reason: a.condMsg(s) };
  if (a.fx?.energy < 0 && s.energy < 8) return { ok: false, reason: 'Too tired. Rest first.' };
  return { ok: true };
}

function resultsText(s) {
  const g = gpa(s);
  if (g === null) return 'No results yet. Your first test is on Day 5.';
  const last = s.grades[s.grades.length - 1];
  return `CGPA ${g.toFixed(2)} / 5.00 · Last test: ${last.score}% (${last.grade})`;
}

export function perform(s, a, notify, opts = {}) {
  const st = opts.force && !a.lecture && !a.gst ? { ok: true } : actionStatus(s, a);
  if (!st.ok) return { msg: st.reason, kind: 'bad', fail: true };
  const h = s.minutes / 60;
  const night = h >= 20 || h < 5;
  const lec = a.lecture ? lectureNow(s) : null;
  const queue = opts.clock !== false && a.bath && h >= 6 && h < 9 ? 30 : 0;
  // In real time the clock is not skipped: the action runs on its own timer.
  if (opts.clock !== false) advance(s, a.mins + queue, { sleeping: !!a.sleep }, notify);
  const fx = { ...(a.fx || {}) };
  const m = mood(s);
  if (fx.knowledge > 0) fx.knowledge = Math.max(1, Math.round(fx.knowledge * m.factor * learnMult(s)));
  if (fx.fun > 0) fx.fun = Math.round(fx.fun * funMult(s));
  if (fx.hunger > 0 && a.cost && hasTrait(s, 'foodie')) { fx.hunger = Math.round(fx.hunger * 1.2); fx.fun = (fx.fun || 0) + 4; }
  let msg = a.msg || (a.sleep ? 'You feel rested.' : `${a.label}: done.`);
  let kind = 'good';
  const light = a.read ? lightSource(s, powerOn(s)) : null;
  const cool = hasGear(s, 'solarfan') || homePower(s, powerOn(s)) || (s.genUntil || 0) > s.day * 1440 + s.minutes;
  if (a.nepa && night && !cool && Math.random() < 0.35) {
    fx.energy = Math.round(fx.energy * 0.6);
    msg = 'NEPA took light! It was too hot to sleep well.';
    kind = 'warn';
  }
  const loud = a.sleep ? sleepLoss(s, powerOn(s)) : 0;
  if (loud) { fx.energy = Math.round(fx.energy * (1 - loud)); msg = 'The music next door did not let you sleep well. You woke up tired.'; kind = 'warn'; }
  if (a.home && a.sleep && kind === 'good' && lit(s) && atHomeHas(s, 'ac')) { fx.energy += 12; fx.fun = (fx.fun || 0) + 4; msg = 'The AC ran all night. You slept like a big man.'; }
  for (const [k, v] of Object.entries(fx)) s[k] = clamp(s[k] + v, 0, 100);
  if (a.cost) s.money -= actionCost(s, a);
  if (a.earn) s.money += Math.round(a.earn * earnMult(s));
  if (light === 'lamp') { useLamp(s, a.mins); msg += ' (by your rechargeable lamp)'; }
  if (a.clout) addClout(s, a.clout);
  if (a.traitMark) (s.traitDone ??= {})[a.traitMark] = s.day;
  if (a.pantry) s.pantry += a.pantry;
  if (a.vote) s.votedDay = s.day;
  if (a.reg) s.registered = true;
  if (a.gig) {
    if (s.gigsDay !== s.day) { s.gigsDay = s.day; s.gigsDone = []; }
    s.gigsDone.push(a.gig);
  }
  for (const [k, xp] of Object.entries(a.skill || {})) {
    const up = addSkill(s, k, xp);
    if (up) msg += ` ${skillById(k).icon} ${skillById(k).name} is now level ${up}!`;
  }
  if (a.rel) { const up = addRel(s, a.rel.name, a.rel.pts, a.rel.title); markRel(s, a); if (up) msg += ' ' + up; }
  if (a.run) { const r = a.run(s, { mood: m, rng: Math.random }) || {}; if (r.msg) msg = r.msg; if (r.kind) kind = r.kind; }
  if (queue) msg += ' The morning bathroom queue cost you 30 extra minutes.';
  if (lec) { s.attended = s.day + '-' + lec.start; msg = `You attended ${lec.code}. Solid notes taken.`; }
  if (a.test) {
    const tm = testModifier(s);
    const score = clamp(Math.round(30 + s.knowledge * 0.6 + (s.energy - 50) * 0.15 + (Math.random() * 16 - 8) + m.testBonus + tm.bonus), 0, 100);
    const [grade, points] = gradeFor(score);
    s.grades.push({ day: s.day, score, grade, points });
    const course = lectureNow(s)?.code || `${s.deptCode} ${100 + (s.grades.length % 4) * 2 + 1}`;
    if (points === 0) addCarryover(s, course);
    s.knowledge = 0;
    s.examDone = true;
    kind = points >= 3 ? 'good' : 'bad';
    msg = `You scored ${score}% (${grade}). CGPA now ${gpa(s).toFixed(2)}` + (m.testBonus >= 3 ? ' Your good mood helped.' : m.testBonus <= -3 ? ' Your mood dragged you down.' : '') +
      (tm.notes.length ? ` (${tm.notes.join(', ')})` : '') + (points === 0 ? ` You failed ${course}: it is now a carryover. Register it at the Senate Building.` : '');
  }
  if (a.results) { msg = resultsText(s); kind = 'warn'; }
  const dream = checkDream(s);
  if (dream) { notify(dream, 'good'); }
  return { msg, kind };
}

// Actions that depend on your life right now: your job shift, SUG campaign and office hours,
// and dates with your partner. `key` is the building's action list (e.g. 'cafeteria').
const DATE_SPOTS = { cafeteria: ['the cafeteria', 2500], gate: ['Jabi Lake', 6000], 'area-gwagwalada': ['a Gwags shawarma spot', 3000], sug: ['movie night', 1500] };
export function dynamicActions(s, key) {
  const out = [shiftAction(s, key), campaignAction(s, key)];
  if (key === 'faculty') out.push(speechAction(s));
  if (key === 'sug') out.push(officeHoursAction(s));
  if (DATE_SPOTS[key]) out.push(dateAction(s, ...DATE_SPOTS[key]));
  // Lectures moved to a building that is not a faculty today.
  if (!ACTIONS[key]?.some(a => a.lecture) && VENUE_NAMES[s.here]) {
    const ls = lectureStatus(s, s.here);
    const lesson = ls.none ? campusDay(s).session : ls.venue === s.here ? ls.lec : null;
    if (lesson && (!ls.none || lesson.venue === s.here && lesson.until > 0)) {
      out.push({ ...attendLecture, label: `Attend ${lesson.code} (moved here today)` });
    }
  }
  if (key === 'faculty' && isFacultyWeek(s.day) && s.here === s.faculty) {
    const W = weekOf(s);
    out.push({ label: `🎉 ${W.name}: ${W.act}`, mins: 150, hours: [10, 17], fx: { fun: 25, social: 15, knowledge: 4 }, clout: 6, cond: (st) => (st.festDone || {}).fweek !== st.day, condMsg: () => 'You already joined today', run: (st) => { (st.festDone ??= {}).fweek = st.day; st.ownedItems ??= []; if (!st.ownedItems.includes('pattern:asooke')) st.ownedItems.push('pattern:asooke'); return { msg: `${W.msg} +6 Clout. Aso-oke fabric was added to your wardrobe for the faculty dinner.`, kind: 'good' }; } });
  }
  for (const F of festivalsToday(s.day)) if (F.at === key) out.push(festivalAction(s, F));
  out.push(...traitActions(s, key));
  return out.filter(Boolean);
}
