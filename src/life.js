// Semester stats for the end-of-semester "Wrapped" summary, and the in-game phone battery.
// Pure game logic, testable in Node.
import { clamp } from './game.js';

export const SEMESTER_DAYS = 28;
export const semesterOf = (day) => Math.floor((day - 1) / SEMESTER_DAYS) + 1;
export const semesterDays = (n) => [(n - 1) * SEMESTER_DAYS + 1, n * SEMESTER_DAYS];

function blank(n) { return { n, lectures: 0, studyMins: 0, earned: 0, spent: 0, food: {}, friends: {}, places: {}, rides: 0, gists: 0, jobs: 0 }; }
export function semStats(s, n = semesterOf(s.day)) {
  if (!s.sem || typeof s.sem !== 'object') s.sem = {};
  return (s.sem[n] ??= blank(n));
}
const bump = (o, k, by = 1) => { o[k] = (o[k] || 0) + by; };

// Called after every completed action. `place` is where it happened (a readable name).
export function recordAction(s, a, moneyDelta, place) {
  const st = semStats(s);
  if (a.lecture || /lecture/i.test(a.label || '')) st.lectures += 1;
  else if (a.fx?.knowledge > 0) st.studyMins += a.mins || 0;
  if (moneyDelta > 0) st.earned += moneyDelta; else if (moneyDelta < 0) st.spent -= moneyDelta;
  if (a.fx?.hunger > 0 && place) bump(st.food, place);
  if (place) bump(st.places, place, a.mins || 0);
  if (a.onceId?.startsWith('help:')) st.jobs += 1;
}
export function recordFriend(s, name) { const st = semStats(s); st.gists += 1; bump(st.friends, name); }
export function recordRide(s) { semStats(s).rides += 1; }

const top = (o) => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
export function wrapped(s, n = semesterOf(s.day)) {
  const st = semStats(s, n), [from, to] = semesterDays(n);
  const grades = (s.grades || []).filter((g) => g.day >= from && g.day <= to);
  const cgpa = grades.length ? grades.reduce((a, g) => a + g.points, 0) / grades.length : null;
  const studyHours = Math.round(st.studyMins / 6) / 10;
  // A fun title from what you did most.
  const scores = [
    ['Library Rat 📚', studyHours * 2], ['Lecture Faithful 🎓', st.lectures * 3], ['Correct Hustler 💼', st.earned / 1500],
    ['Social Butterfly 🦋', st.gists * 2], ['Keke Regular 🛺', st.rides * 2], ['Campus Helper 🤝', st.jobs * 3],
  ];
  const title = scores.sort((a, b) => b[1] - a[1])[0][1] > 0 ? scores[0][0] : 'Fresh JJC 🌱';
  return {
    semester: n, from, to, done: s.day > to, lectures: st.lectures, studyHours, tests: grades.length, cgpa,
    earned: st.earned, spent: st.spent, favFood: top(st.food), favPlace: top(st.places), bestFriend: top(st.friends),
    gists: st.gists, rides: st.rides, jobs: st.jobs, title,
  };
}

// Phone battery: drains as the day goes on, charges at home when there is light.
export function tickBattery(s, mins, charging) {
  if (!Number.isFinite(s.battery)) s.battery = 100;
  s.battery = clamp(s.battery + (charging ? mins * 0.6 : -mins / 9), 1, 100);
  return Math.round(s.battery);
}
