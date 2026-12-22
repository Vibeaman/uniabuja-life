// Graduation and your final scorecard. The programme is four sessions (100 to 400 level).
// Your dream decides the headline of your scorecard. Pure (no DOM or 3D).
import { GRADUATION_DAY, openCarryovers, levelOf } from './academics.js';
import { dreamById, dreamProgress, jobTitle, careerById } from './career.js';
import { netWorth, ownedBiz } from './economy.js';
import { friendsCount } from './social.js';
import { cloutTier } from './festivals.js';

export const cgpaOf = (s) => (s.grades?.length ? s.grades.reduce((a, g) => a + g.points, 0) / s.grades.length : 0);
export function degreeClass(g) {
  if (g >= 4.5) return 'First Class Honours';
  if (g >= 3.5) return 'Second Class Upper (2:1)';
  if (g >= 2.4) return 'Second Class Lower (2:2)';
  if (g >= 1.5) return 'Third Class';
  return g > 0 ? 'Pass' : 'No results yet';
}
// Titles you have earned, strongest first.
export function titles(s) {
  const t = [];
  if (cgpaOf(s) >= 4.5 && (s.grades?.length || 0) >= 6) t.push('First Class Scholar');
  if (s.sug?.wasPresident) t.push('SUG President');
  else if ((s.sug?.history || []).some((h) => h.won)) t.push('Union Official');
  if (ownedBiz(s).length >= 2) t.push('Campus Entrepreneur');
  if ((s.clout || 0) >= 85) t.push('Campus Celebrity');
  if (netWorth(s) >= 20000000) t.push('Big Money');
  if ((s.topJobLevel || 0) >= 4) t.push('Top of the Ladder');
  if (friendsCount(s) >= 8) t.push('Everybody\'s Friend');
  if ((s.gate?.sneaked || 0) >= 5) t.push('Back Fence Specialist');
  return t;
}
export function scorecard(s) {
  const g = cgpaOf(s), D = dreamById(s.dream), dp = dreamProgress(s);
  const parts = {
    academics: Math.round(Math.min(40, (g / 5) * 40)),
    dream: s.dreamDone ? 25 : Math.round(dp.pct * 20),
    money: Math.round(Math.min(10, netWorth(s) / 50000)),
    social: Math.round(Math.min(15, friendsCount(s) * 1.2 + (s.clout || 0) / 15)),
    record: Math.max(0, 10 - openCarryovers(s).length * 4 - (s.gate?.caught || 0)),
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const headline = s.dreamDone ? `Dream achieved: ${D?.name}` : D ? `Dream not reached: ${D.name} (${Math.round(dp.pct * 100)}%)` : 'No dream chosen';
  return {
    name: s.name, dept: s.dept, level: levelOf(s.day), cgpa: g, degree: degreeClass(g), headline, dream: D, dreamDone: !!s.dreamDone,
    titles: titles(s), parts, total, grade: total >= 85 ? 'A' : total >= 70 ? 'B' : total >= 55 ? 'C' : total >= 40 ? 'D' : 'E',
    job: s.job ? jobTitle(s) : s.topJobLevel ? careerById(s.job?.id)?.levels?.[s.topJobLevel] || null : null,
    clout: cloutTier(s.clout || 0), carryovers: openCarryovers(s).length, graduated: s.graduated || null,
  };
}
// Called on every new day. Returns 'graduated' or 'extra-year' when something happens.
export function graduationDay(s) {
  if (s.graduated || s.day < GRADUATION_DAY) return null;
  if (openCarryovers(s).length) { if (s.day === GRADUATION_DAY || (s.day - GRADUATION_DAY) % 28 === 0) return 'extra-year'; return null; }
  s.graduated = s.day;
  return 'graduated';
}
