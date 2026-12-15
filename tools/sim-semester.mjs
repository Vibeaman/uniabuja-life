// Plays a semester with the real game rules for a few kinds of student and prints their CGPA.
// node tools/sim-semester.mjs [days] [runs]
import { newState, advance, perform, ACTIONS, gpa, isExamDay } from '../src/game.js';
import { applyBackground } from '../src/economy.js';
import { timetable } from '../src/campus.js';
import { lectureStatus, buyHandouts, currentAssignment, printAssignment, submitAssignment } from '../src/academics.js';

const DAYS = Number(process.argv[2] || 28), RUNS = Number(process.argv[3] || 60);
const quiet = () => {};
const lecture = ACTIONS.faculty.find((a) => a.lecture), testA = ACTIONS.faculty.find((a) => a.test);
const study = ACTIONS.library.find((a) => /Study alone/.test(a.label));
const until = (s, mins) => { const now = s.day * 1440 + s.minutes; if (mins > now) advance(s, mins - now, {}, quiet); };

function play(p, seed) {
  let x = seed * 9301 + 49297; const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const orig = Math.random; Math.random = rnd;
  const s = newState('Sim'); applyBackground(s, 'regular'); s.money = 200000; s.feesPaid = true; s.fees = { paid: true };
  let attended = 0, offered = 0;
  while (s.day <= DAYS) {
    const day = s.day, base = day * 1440;
    // A balanced life: the player eats, baths and relaxes enough (not simulated in detail).
    Object.assign(s, { hunger: 70, hygiene: 70, fun: 65, social: 60, bladder: 80 });
    if (p.handouts && !s.handouts?.sem) buyHandouts(s);
    if (p.handouts) buyHandouts(s);
    const dow = (day - 1) % 7;
    const doTest = () => { if (s.day === day && isExamDay(s) && !s.examDone) { until(s, base + 9 * 60 + 15); s.here = s.faculty; perform(s, testA, quiet); } };
    const a = currentAssignment(s);
    if (p.handouts && a && !a.submitted && s.day <= a.due) { s.money += 0; printAssignment(s); submitAssignment(s); }
    if (dow < 5) for (const slot of timetable(s.deptCode)[dow]) {
      if (slot.start >= 10) doTest();
      until(s, base + slot.start * 60 - 10);
      if (s.day !== day) break;
      const ls = lectureStatus(s, s.faculty);
      if (ls.none || ls.late || (ls.reason || '').includes('cancelled') || ls.reason?.includes('strike')) continue;
      offered++;
      if (rnd() > p.attend) continue;
      s.here = ls.venue || s.faculty; Object.assign(s, { hunger: 70, hygiene: 70 });
      if (perform(s, lecture, quiet).kind !== 'bad') attended++;
    }
    doTest();
    if (s.day === day && p.study && rnd() < p.study) { until(s, base + 17 * 60); s.here = 'library'; perform(s, study, quiet); }
    until(s, base + 23 * 60);
    if (s.day === day) { s.here = s.residence; advance(s, (day + 1) * 1440 + 7 * 60 - (s.day * 1440 + s.minutes), { sleeping: true }, quiet); s.energy = Math.max(s.energy, 80); }
  }
  Math.random = orig;
  return { cgpa: gpa(s) ?? 0, tests: s.grades.length, rate: attended / Math.max(1, offered), scores: s.grades.map((g) => g.score) };
}

const PLAYERS = {
  'All lectures + handouts + study': { attend: 1, handouts: true, study: 0.5 },
  'Most lectures + handouts': { attend: 0.8, handouts: true },
  'Most lectures, no handouts': { attend: 0.8, handouts: false },
  'Half the lectures, no handouts': { attend: 0.5, handouts: false },
  'Skips almost everything': { attend: 0.15, handouts: false },
};
for (const [name, p] of Object.entries(PLAYERS)) {
  const r = Array.from({ length: RUNS }, (_, i) => play(p, i + 1));
  const avg = (k) => r.reduce((a, x) => a + x[k], 0) / r.length;
  const sc = r.flatMap((x) => x.scores), mean = sc.reduce((a, b) => a + b, 0) / sc.length;
  console.log(`${name.padEnd(34)} CGPA ${avg('cgpa').toFixed(2)}  (min ${Math.min(...r.map((x) => x.cgpa)).toFixed(2)}, max ${Math.max(...r.map((x) => x.cgpa)).toFixed(2)})  avg score ${mean.toFixed(0)}%  tests ${avg('tests').toFixed(1)}  attendance ${(avg('rate') * 100).toFixed(0)}%`);
}
