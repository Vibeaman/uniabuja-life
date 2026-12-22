import { hasPerk } from './perks.js';
// Clout (how famous you are on campus), the festivals that boost it, the Gist blog's events
// calendar and fuel scarcity. Pure (no DOM or 3D).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SEM = 28, SESSION = 56;
export const semDay = (day) => ((day - 1) % SEM) + 1;
export const sessionDay = (day) => ((day - 1) % SESSION) + 1;

// ---------- Clout ----------
export function addClout(s, n) { s.clout = clamp((s.clout || 0) + n + (n > 0 && hasPerk(s, 'fame') ? 1 : 0), 0, 100); return s.clout; }
export const CLOUT_TIERS = [[0, 'Unknown'], [15, 'Familiar face'], [35, 'Known on campus'], [60, 'Campus big shot'], [85, 'Campus celebrity']];
export const cloutTier = (c = 0) => CLOUT_TIERS.filter(([n]) => c >= n).pop()[1];
export const PRESIDENT_CLOUT = 40;
// Famous students you are ranked against on the Gist blog.
export const CELEBS = [['Kemi the MC', 92], ['DJ Garba', 84], ['Ifeoma (Miss UniAbuja)', 78], ['Tunde Comedy', 66], ['Coach Obinna', 52], ['Hadiza Bakes', 41], ['Femi the Plug', 33], ['Chioma Writes', 24]];
export function cloutRank(s) {
  const list = [...CELEBS, [`${s.name || 'You'} (you)`, Math.round(s.clout || 0), true]].sort((a, b) => b[1] - a[1]);
  return { list, rank: list.findIndex((x) => x[2]) + 1 };
}

// ---------- Festivals ----------
// Each festival has an action at a building, a clout boost and a wardrobe item it unlocks.
export const FESTIVALS = [
  { id: 'matric', name: 'Matriculation', when: (day) => day <= SESSION && sessionDay(day) >= 3 && sessionDay(day) <= 4, at: 'square', hours: [9, 15],
    label: 'Take the matriculation oath at the convocation ground', mins: 180, fx: { social: 15, fun: 20, energy: -8 }, clout: 8, unlock: 'full:suit',
    msg: 'Gown, cap and the oath. You are now officially a UniAbuja student! A free suit was added to your wardrobe for the photos.' },
  { id: 'convocation', name: 'Convocation', when: (day) => sessionDay(day) >= SESSION - 1, at: 'square', hours: [9, 16],
    label: 'Cheer the graduating set at Convocation Square', mins: 150, fx: { social: 18, fun: 22, energy: -6 }, clout: 4,
    msg: 'Gowns, proud parents, talking drums and a whole sea of selfies. One day it will be you on that stage.' },
  { id: 'rag', name: 'Rag Day', when: (day) => semDay(day) === 8, at: 'sug', hours: [10, 16],
    label: 'March in the Rag Day parade', mins: 180, fx: { fun: 40, social: 15, energy: -12, hygiene: -15 }, clout: 10, unlock: 'top:jersey',
    msg: 'Face paint, rags, a talking drum and the whole campus watching. Legendary. A rag jersey was added to your wardrobe.' },
  { id: 'ragparty', name: 'Rag Day after-party', when: (day) => semDay(day) === 8, at: 'sug', hours: [20, 24], cost: 1000,
    label: 'Rag Day after-party at the SUG', mins: 180, fx: { fun: 45, social: 15, energy: -15 }, clout: 4, msg: 'The DJ did not stop until the security came.' },
  { id: 'oldschool', name: 'Old School Day', when: (day) => semDay(day) === 12, at: 'sug', hours: [12, 23],
    label: 'Old School Day jam (bell-bottoms and Fela)', mins: 150, fx: { fun: 35, social: 12, energy: -8 }, clout: 8, unlock: 'full:buba',
    msg: 'Afro wigs, Fela on the speakers and somebody\'s grandfather\'s agbada. A vintage buba was added to your wardrobe.' },
];
export const festivalsToday = (day) => FESTIVALS.filter((f) => f.when(day));
export function festivalAction(s, F) {
  return {
    label: `🎉 ${F.label}`, mins: F.mins, hours: F.hours, cost: F.cost, fx: F.fx, festival: F.id,
    cond: (st) => (st.festDone || {})[F.id] !== st.day && !(F.id === 'matric' && st.matriculated), condMsg: () => 'You already did this today',
    run: (st) => {
      (st.festDone ??= {})[F.id] = st.day;
      if (F.id === 'matric') st.matriculated = st.day;
      addClout(st, F.clout);
      if (F.unlock) { st.ownedItems ??= []; if (!st.ownedItems.includes(F.unlock)) st.ownedItems.push(F.unlock); }
      return { msg: `${F.msg} +${F.clout} Clout`, kind: 'good' };
    },
  };
}

// ---------- Fuel scarcity ----------
export const FUEL_FARE = 1.6;
export const fuelScarce = (s) => (s.fuelScarce || 0) >= s.day;

// ---------- Upcoming events for the Gist blog ----------
export function upcoming(s, n = 6) {
  const out = [];
  for (let d = s.day; d < s.day + 21 && out.length < n; d++) {
    const tag = d === s.day ? 'Today' : d === s.day + 1 ? 'Tomorrow' : `Day ${d}`;
    for (const F of festivalsToday(d)) if (F.id !== 'ragparty' && !(F.id === 'matric' && s.matriculated)) out.push([tag, F.name]);
    if (d % 14 === 10) out.push([tag, 'SUG elections']);
    if (d % 5 === 0) out.push([tag, 'Test day']);
    const sd = semDay(d);
    if (sd === 15) out.push([tag, 'Faculty Week starts']);
    if (sd === 20) out.push([tag, 'Departmental dinner']);
  }
  return out.slice(0, n);
}
