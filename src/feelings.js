// Feelings (moodlets): the reasons behind your mood, each with a score, like LagosLife's
// "Soft Life +10" or "Aunty Wahala −8". Needs and sapa are already part of mood, so they are
// shown for explanation only; situations and recent events also move the mood score (±15 max).
import { powerOn } from './game.js';
import { coolRoom, homeThings } from './upkeep.js';
import { openCarryovers } from './academics.js';
import { beaten, facedToday, hasFear } from './fears.js';

// A short-lived feeling from something that happened (lasts `hours` of game time).
export function addFeeling(s, id, icon, name, line, score, hours = 4) {
  const now = s.day * 1440 + s.minutes;
  s.feelBoosts = (s.feelBoosts || []).filter((f) => f.id !== id && f.until > now);
  s.feelBoosts.push({ id, icon, name, line, score, until: now + hours * 60 });
}

export function feelings(s) {
  const out = [], now = s.day * 1440 + s.minutes, h = s.minutes / 60;
  const need = (cond, icon, name, line, score) => cond && out.push({ icon, name, line, score, need: true });
  const sit = (cond, icon, name, line, score) => cond && out.push({ icon, name, line, score });
  // Needs (explanation only; they already shape the mood).
  need(s.hunger < 25, '😋', 'Hungry', 'Your stomach is making noise in class.', -8);
  need(s.hunger > 85, '🍛', 'Belly full', 'You chopped well. Life is good.', +4);
  need(s.energy < 20, '😵', 'Exhausted', 'Your eyes are closing by themselves.', -10);
  need(s.hygiene < 25, '🥴', 'Feeling rough', 'You need a bath. People are noticing.', -6);
  need(s.hygiene > 85, '🧼', 'Fresh and clean', 'Everything smells like fabric softener.', +5);
  need(s.bladder < 20, '😬', 'Pressed', 'Find a toilet. Now.', -8);
  need((s.fun ?? 70) < 20, '🥱', 'Bored stiff', 'Same thing every day. You need to catch cruise.', -6);
  need(s.social < 20, '😔', 'Lonely', 'Nobody has checked on you today.', -6);
  need(s.social > 80, '🫶', 'Well connected', 'Your people dey. You are not alone.', +4);
  need((s.money ?? 0) < 2000 && !beaten(s, 'broke'), '😩', 'Sapa', 'Your account is crying. Every naira counts.', -8);
  // Situations.
  sit(!!s.sick, s.sick?.kind === 'typhoid' ? '🤒' : '🦟', s.sick?.kind === 'typhoid' ? 'Typhoid' : 'Malaria', s.sick?.stage === 'serious' ? 'It has got worse. Go to the Health Centre now.' : 'Body is weak and hot. Buy drugs or see the nurse.', s.sick?.stage === 'serious' ? -18 : -10);
  sit((s.money ?? 0) >= 100000, '💸', 'Soft life', 'Money dey. Enjoyment dey. Life is sweet.', +8);
  sit(s.debt > 0, '🤝', 'Owing your roommate', 'You still owe them. They have not forgotten.', -3);
  const scared = (id) => hasFear(s, id) && !facedToday(s, id);
  sit(scared('dark') && !powerOn(s) && (h >= 19 || h < 6), '😨', 'Afraid of the dark', 'Did that wardrobe move?', -6);
  sit(scared('test') && s.day % 5 === 0 && !s.examDone && !(s.strike > 0), '😨', 'Afraid of today’s test', 'Your stomach is writing its own exam.', -5);
  sit(scared('broke') && (s.money ?? 0) < 2000, '😨', 'Afraid of sapa', 'You check your balance every ten minutes.', -5);
  sit(!powerOn(s) && (h >= 18 || h < 6) && !beaten(s, 'dark'), '🕯️', 'NEPA took light', 'Dark room, hot night, phone on low battery.', -5);
  sit(powerOn(s) && h >= 12 && h < 16 && !coolRoom(s, true), '🥵', 'Abuja heat', 'Dry, dusty heat. A fan would help.', -3);
  sit(homeThings(s).size >= 5, '🏡', 'Fine house', 'Your place is looking good. You are proud to bring people home.', +5);
  sit((s.fuelScarce || 0) >= s.day, '⛽', 'Fuel scarcity', 'Fares don double. Everybody is complaining.', -3);
  sit((s.strike || 0) > 0, '✊', 'ASUU strike', 'No classes. Is this a holiday or a punishment?', -6);
  const last = (s.grades || [])[s.grades?.length - 1];
  if (last && s.day - last.day <= 3) {
    sit(last.points >= 4, '🏆', 'Aced the test', `You got ${last.grade} (${last.score}%). Your parents will hear.`, +10);
    sit(last.points === 0, '📉', 'Failed a test', 'That F is still paining you.', -10);
  }
  sit(openCarryovers(s).length > 0, '📌', 'Carryover hanging', 'That course is waiting for you next session.', -5);
  sit((s.day || 1) <= 3, '🎒', 'Fresher excitement', 'New school, new people, new everything.', +4);
  sit((s.clout || 0) >= 40, '🌟', 'Campus celeb', 'People know your name on campus.', +6);
  // Recent events (roommate noise, Mama Gate, festivals, fresh food, wants...).
  for (const f of s.feelBoosts || []) if (f.until > now) out.push({ icon: f.icon, name: f.name, line: f.line, score: f.score, event: true });
  return out.sort((a, b) => b.score - a.score);
}

// The part of the mood score that comes from situations and events (needs and sapa are already counted).
export function feelingsMoodBonus(s) {
  const sum = feelings(s).filter((f) => !f.need).reduce((a, f) => a + f.score, 0);
  return Math.max(-15, Math.min(15, Math.round(sum / 2)));
}
