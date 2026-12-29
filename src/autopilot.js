// Auto mode: like a Sims character, the student looks after their own needs.
// When a need runs low, pickPlan() chooses the best nearby action that fixes it
// (toilet, food, bath, sleep, fun, company) and main.js walks there and does it.
// Pure logic: no DOM or Three.js, so it is testable in Node.
import { ACTIONS, actionStatus, dynamicActions } from './game.js';

// When each need starts to matter. Lower value = more urgent. `weight` breaks ties:
// an accident on the way to class is worse than being a bit bored.
export const NEEDS = {
  bladder: { at: 32, weight: 1.4, why: 'You are pressed', verb: 'use the toilet' },
  hunger: { at: 32, weight: 1.2, why: 'You are hungry', verb: 'eat' },
  energy: { at: 24, weight: 1.3, why: 'You are tired', verb: 'rest' },
  hygiene: { at: 28, weight: 1.0, why: 'You feel dirty', verb: 'have a bath' },
  fun: { at: 22, weight: 0.7, why: 'You are bored', verb: 'have some fun' },
  social: { at: 20, weight: 0.6, why: 'You are lonely', verb: 'hang out with people' },
};
export const isNight = (s) => { const h = (s.minutes || 0) / 60; return h >= 21.5 || h < 5; };

// The needs that want attention now, most urgent first.
export function urgentNeeds(s) {
  const out = [];
  for (const [need, R] of Object.entries(NEEDS)) {
    const v = s[need] ?? 70;
    // At night a tired student goes to bed well before collapsing.
    const at = need === 'energy' && isNight(s) ? 55 : R.at;
    if (v < at) out.push({ need, value: v, score: ((at - v) / at) * R.weight + (v < 12 ? 1 : 0) });
  }
  return out.sort((a, b) => b.score - a.score);
}

// Actions auto mode will never pick: rides (except going home to sleep), tests, stories,
// jobs, gestures to particular people and anything that needs a decision from you.
const SKIP = (a) => a.ride || a.test || a.storyOpt !== undefined || a.emote || a.shift || a.job || a.friend || a.onceId || a.festival || a.campaign || a.quest;

function candidates(s, need, places) {
  const out = [];
  const night = isNight(s), money = s.money || 0;
  for (const P of places) {
    const list = [...dynamicActions(s, P.key), ...(ACTIONS[P.key] || [])];
    for (const a of list) {
      if (!a || SKIP(a)) continue;
      const gain = a.fx?.[need] || 0;
      if (gain < 12) continue;
      if (need !== 'energy' && a.sleep) continue;
      if (need === 'energy') {
        if (!a.sleep) continue;
        // A full night's sleep at night (or when about to collapse); short naps in the day.
        if (a.mins >= 300 && !night && (s.energy ?? 50) > 10) continue;
        if (a.mins < 300 && night) continue;
      }
      // Don't fix one need by wrecking another that is already low.
      const hurts = Object.entries(a.fx || {}).some(([k, d]) => k !== need && d < -10 && (s[k] ?? 70) + d < 15);
      if (hurts) continue;
      const st = actionStatus({ ...s, here: P.id }, a);
      if (!st.ok) continue;
      const cost = a.cost || 0;
      // Stay out of sapa: skip anything that would take more than half your money.
      if (cost && cost > money * 0.5 && money < 20000) continue;
      const useful = Math.min(gain, 100 - (s[need] ?? 70));
      const rate = money < 5000 ? 30 : money < 20000 ? 120 : 400; // naira per point
      const value = useful - cost / rate - (P.dist || 0) / 6 - (a.mins || 0) / (need === 'energy' ? 120 : 20);
      out.push({ place: P, action: a, value });
    }
  }
  return out.sort((x, y) => y.value - x.value);
}

// places: [{ id, key, dist }] where you can go (dist in metres, 0 = here).
// Returns { need, why, verb, place, action } or { need, why, verb, rideHome: true } or null.
export function pickPlan(s, places, { homeArea = null } = {}) {
  for (const u of urgentNeeds(s)) {
    const R = NEEDS[u.need];
    const best = candidates(s, u.need, places)[0];
    if (best) return { need: u.need, why: R.why, verb: R.verb, place: best.place, action: best.action };
    // No water upstairs: carry the bucket down first, and bath after.
    if (u.need === 'hygiene') for (const P of places) { const a = (ACTIONS[P.key] || []).find((x) => x.water && (!x.cost || s.money > x.cost * 4) && actionStatus({ ...s, here: P.id }, x).ok); if (a) return { need: u.need, why: 'No water upstairs', verb: 'fetch a bucket', place: P, action: a }; }
    // Off-campus students go home to sleep: catch a keke from the Keke Park.
    if (u.need === 'energy' && homeArea && !s.away && isNight(s)) return { need: u.need, why: R.why, verb: 'go home to sleep', rideHome: true };
  }
  return null;
}
