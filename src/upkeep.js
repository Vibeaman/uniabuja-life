// Daily survival at home: useful gear (lamp, power bank, solar fan, hotplate, gas, fridge),
// reading at night without NEPA, cooking, and what it costs to live where you live.
// Hostel accommodation is part of school fees; off-campus lodges pay rent, NEPA bills and
// generator fuel. Pure (no DOM or 3D). Prices are game estimates.
import { logTx } from './ledger.js';
import { thingById } from './decor-catalog.js';

const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const OFF_CAMPUS = ['giri', 'iddo', 'gwagwalada'];
export const offCampus = (s) => OFF_CAMPUS.includes(s.residence);
const abs = (s) => s.day * 1440 + (s.minutes || 0);

// ---------- Gear ----------
export const GEAR = [
  { id: 'lamp', name: 'Rechargeable lamp', icon: '🔦', price: 3500, blurb: 'Read at night when NEPA takes light. Charges whenever there is light.' },
  { id: 'powerbank', name: 'Power bank (20,000 mAh)', icon: '🔋', price: 7000, blurb: 'Brings your phone back when the battery dies. Two charges, then recharge it at home.' },
  { id: 'solarfan', name: 'Solar fan', icon: '🌀', price: 12000, blurb: 'Sleep well on hot nights without light.' },
  { id: 'hotplate', name: 'Hotplate', icon: '♨️', price: 4500, blurb: 'Cook in your room when there is light. Hostel porters seize them sometimes!' },
  { id: 'gas', name: 'Gas cylinder & burner', icon: '🔥', price: 18000, blurb: 'Cook any time. Comes full; a refill (about 12 meals) costs ₦4,500.' },
  { id: 'fridge', name: 'Mini-fridge', icon: '🧊', price: 55000, blurb: 'Cook a pot of stew once and eat it for days.' },
  { id: 'earplugs', name: 'Earplugs', icon: '🎧', price: 300, blurb: 'For when your roommate plays music at 1am.' },
];
export const gearById = (id) => GEAR.find((g) => g.id === id);
export const hasGear = (s, id) => !!s.gear?.[id];
export function buyGear(s, id) {
  const G = gearById(id);
  if (!G) return { ok: false, msg: 'Unknown item.' };
  if (hasGear(s, id)) return { ok: false, msg: `You already have a ${G.name.toLowerCase()}.` };
  if (s.money < G.price) return { ok: false, msg: `A ${G.name.toLowerCase()} costs ${money(G.price)}.` };
  s.money -= G.price; logTx(s, `Bought ${G.name}`, -G.price, 'other');
  (s.gear ??= {})[id] = true;
  if (id === 'lamp') s.lampCharge = 100;
  if (id === 'powerbank') s.pbCharge = 100;
  if (id === 'gas') s.gasMeals = 12;
  return { ok: true, cost: G.price, msg: `You bought a ${G.name.toLowerCase()}. ${G.blurb}` };
}

// ---------- Light and power at home ----------
// powerOn: whether NEPA has light right now (passed in by the game).
export const nepaCutOff = (s) => offCampus(s) && s.nepaBill && !s.nepaBill.paid && s.day > s.nepaBill.due;
export const homePower = (s, powerOn) => (powerOn && !nepaCutOff(s)) || atHomeHas(s, 'inverter');
// Things standing in the home you live in now; a roommate shares what is in the house.
export function homeThings(s) {
  if (s.house?.host) return new Set(String(s.house.room?.spots || '').split('.').map((p) => p.split('~')).filter((p) => p.length === 6 && thingById(p[1])).map((p) => p[1]));
  const r = s.rooms?.[s.residence]; return new Set(Object.entries(r?.things || {}).filter(([k]) => r.place?.[k]).map(([, id]) => id));
}
export const atHomeHas = (s, id) => homeThings(s).has(id);
// Awake to a cool room: a solar fan always, a standing fan or AC while there is power.
export const coolRoom = (s, power) => hasGear(s, 'solarfan') || (power && (atHomeHas(s, 'standfan') || atHomeHas(s, 'ac')));
export const generatorOn = (s) => (s.genUntil || 0) > abs(s);
export const isNight = (s) => { const h = (s.minutes || 0) / 60; return h >= 19 || h < 6; };
export function lightSource(s, powerOn) {
  if (!isNight(s)) return 'daylight';
  if (homePower(s, powerOn)) return 'nepa';
  if (generatorOn(s)) return 'generator';
  if (hasGear(s, 'lamp') && (s.lampCharge || 0) > 0) return 'lamp';
  return null;
}
// Called as the clock runs: charges the lamp and power bank when there is light at home.
export function tickPower(s, mins, powerOn) {
  if (homePower(s, powerOn) || generatorOn(s)) {
    if (hasGear(s, 'lamp')) s.lampCharge = clamp((s.lampCharge || 0) + mins * 0.7, 0, 100);
    if (hasGear(s, 'powerbank')) s.pbCharge = clamp((s.pbCharge || 0) + mins * 0.5, 0, 100);
  }
}
// After reading by lamp, it loses charge.
export function useLamp(s, mins) { if (hasGear(s, 'lamp')) s.lampCharge = clamp((s.lampCharge || 0) - mins * 0.35, 0, 100); }
export const GEN_FUEL = 1200, GEN_HOURS = 3;
export function runGenerator(s) {
  if (!offCampus(s)) return { ok: false, msg: 'Hostels do not have personal generators.' };
  const cost = GEN_FUEL * (s.fuelScarce >= s.day ? 2 : 1);
  if (s.money < cost) return { ok: false, msg: `Fuel costs ${money(cost)}.` };
  s.money -= cost; logTx(s, 'Generator fuel', -cost, 'bills');
  s.genUntil = Math.max(abs(s), s.genUntil || 0) + GEN_HOURS * 60;
  return { ok: true, cost, msg: `You bought fuel and started the "I better pass my neighbour" generator. Light for ${GEN_HOURS} hours${cost > GEN_FUEL ? ' (fuel scarcity doubled the price)' : ''}.` };
}

// ---------- Cooking ----------
export function cooker(s, powerOn) {
  if (hasGear(s, 'gas') && (s.gasMeals || 0) > 0) return 'gas';
  if (hasGear(s, 'hotplate') && (homePower(s, powerOn) || generatorOn(s))) return 'hotplate';
  return null;
}
// Uses the cooker once. In a hostel a porter may seize a hotplate.
export function useCooker(s, kind, rnd = Math.random) {
  if (kind === 'gas') { s.gasMeals = Math.max(0, (s.gasMeals || 0) - 1); return s.gasMeals === 0 ? ' Your gas just finished.' : ''; }
  if (kind === 'hotplate' && !offCampus(s) && rnd() < 0.08) { delete s.gear.hotplate; return ' The hostel porter caught you and seized your hotplate!'; }
  return '';
}
export function refillGas(s) {
  if (!hasGear(s, 'gas')) return { ok: false, msg: 'You do not have a gas cylinder.' };
  const cost = s.fuelScarce >= s.day ? 6000 : 4500;
  if (s.money < cost) return { ok: false, msg: `A refill costs ${money(cost)}.` };
  s.money -= cost; logTx(s, 'Gas refill', -cost, 'bills'); s.gasMeals = 12;
  return { ok: true, cost, msg: `Gas refilled for ${money(cost)}. Good for about 12 meals.` };
}
// A pot of stew lasts 4 meals with a fridge, otherwise it spoils after a day.
export function potMeals(s) {
  if (!s.pot || s.pot.meals <= 0) return 0;
  if (!hasGear(s, 'fridge') && s.day > s.pot.day + 1) return 0;
  return s.pot.meals;
}

// ---------- Rent and NEPA bills (off campus) ----------
export const RENT = { giri: 45000, iddo: 40000, gwagwalada: 60000 }; // per session
export const NEPA_BILL = { giri: 3500, iddo: 3000, gwagwalada: 4000 }; // per semester
export const SESSION = 56;
const SEM = 28;
// Parents who pay school fees help with rent, up to a point.
export const PARENT_RENT = { bigman: 300000, regular: 130000 };
const rentOf = (s) => s.house?.rent ?? RENT[s.residence], nepaOf = (s) => s.house?.nepa ?? NEPA_BILL[s.residence];
export const rentLocked = (s) => offCampus(s) && s.rent && !s.rent.paid && s.day > s.rent.due + 7;
export function payRent(s) {
  if (!s.rent || s.rent.paid) return { ok: false, msg: 'Your rent is paid.' };
  if (s.money < s.rent.amount) return { ok: false, msg: `Rent is ${money(s.rent.amount)}.` };
  s.money -= s.rent.amount; logTx(s, `Lodge rent, session ${s.rent.session}`, -s.rent.amount, 'bills'); s.rent.paid = true;
  return { ok: true, cost: s.rent.amount, msg: 'Rent paid. The landlord smiled for the first time.' };
}
export function payNepa(s) {
  if (!s.nepaBill || s.nepaBill.paid) return { ok: false, msg: 'Your NEPA bill is paid.' };
  if (s.money < s.nepaBill.amount) return { ok: false, msg: `The NEPA bill is ${money(s.nepaBill.amount)}.` };
  s.money -= s.nepaBill.amount; logTx(s, 'NEPA (electricity) bill', -s.nepaBill.amount, 'bills'); s.nepaBill.paid = true;
  return { ok: true, cost: s.nepaBill.amount, msg: 'NEPA bill paid. Your meter is back on.' };
}
// Scholarships and NELFUND do not cover rent.
export function upkeepDay(s, notify, background) {
  if (!offCampus(s) || s.house?.host) return; // a guest pays no rent or bills
  const session = Math.floor((s.day - 1) / SESSION) + 1, sem = Math.floor((s.day - 1) / SEM) + 1;
  if (!s.rent || s.rent.session !== session) {
    s.rent = { session, amount: s.house?.owned ? 0 : rentOf(s), paid: false, due: (session - 1) * SESSION + 14 };
    const help = Math.min(s.rent.amount, PARENT_RENT[background] || 0);
    if (s.house?.owned) { s.rent.paid = true; s.rent.by = 'own'; }
    else if (help && help < s.rent.amount) { s.rent.amount -= help; notify(`Your parents sent ${money(help)} to your landlord. You must pay the other ${money(s.rent.amount)} by Day ${s.rent.due}.`, 'warn'); }
    else if (help) { s.rent.paid = true; s.rent.by = 'parents'; notify(`Your parents paid your ${s.residence[0].toUpperCase() + s.residence.slice(1)} lodge rent for this session (${money(s.rent.amount)}).`, 'good'); }
    else notify(`Lodge rent for this session: ${money(s.rent.amount)}, due by Day ${s.rent.due}. Pay in the OPay app or at your lodge.`, 'warn');
  } else if (!s.rent.paid && s.day === s.rent.due + 8) notify('The landlord changed your padlock! Pay your rent to get back into your room.', 'bad');
  if (!s.nepaBill || s.nepaBill.sem !== sem) {
    s.nepaBill = { sem, amount: nepaOf(s), paid: false, due: (sem - 1) * SEM + 7 };
    notify(`New NEPA bill: ${money(s.nepaBill.amount)}, due by Day ${s.nepaBill.due}, or they will disconnect your room.`, 'warn');
  } else if (!s.nepaBill.paid && s.day === s.nepaBill.due + 1) notify('NEPA disconnected your room for an unpaid bill. No light at home until you pay.', 'bad');
}
