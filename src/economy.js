import { hasPerk } from './perks.js';
// Money side of student life: how your story starts, school fees (hostel accommodation is part
// of them), the NELFUND student loan, small businesses and ways to get around.
// Pure game logic with no DOM or 3D, so it can be tested in Node. Everything lives in plain
// JSON on the save, keyed so a future multiplayer server could own the same state per player.
import { logTx } from './ledger.js';

const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');

// ---------- How your story starts (rolled once, no reroll) ----------
export const BACKGROUNDS = [
  { id: 'bigman', name: 'Big Man Pikin', icon: '💎', chance: 0.15, money: 120000, allowance: 30000, from: 'Daddy',
    fees: 'parents', car: true, perk: "Daddy pays your school fees, sends ₦30,000 every week and you drive Daddy's Camry.",
    blurb: 'Your father is a big man in Maitama. Money is not your problem, but everybody knows it.' },
  { id: 'regular', name: 'Average Family', icon: '🏠', chance: 0.4, money: 15000, allowance: 10000, from: 'Your parents',
    fees: 'parents', perk: 'Your parents pay your school fees (sometimes a little late), send ₦10,000 a week and Mum sends foodstuff.',
    blurb: 'Civil servant father, trader mother. They will pay, but they will remind you how much it cost.' },
  { id: 'scholar', name: 'Scholarship Student', icon: '🎓', chance: 0.2, money: 20000, allowance: 8000, from: 'Your scholarship board',
    fees: 'scholarship', learn: 1.2, perk: 'A scholarship pays your fees and a ₦8,000 weekly stipend while your CGPA stays at 3.50 or above. You learn 20% faster.',
    blurb: 'You came top of your secondary school. Keep your grades up or lose the scholarship.' },
  { id: 'hustler', name: 'Struggling Fresher', icon: '💪', chance: 0.25, money: 6000, allowance: 0, from: null,
    fees: 'self', earn: 1.25, perk: 'No allowance and nobody to pay your fees, but you earn 25% more from jobs and gigs. NELFUND can pay your fees.',
    blurb: 'You sold pure water through secondary school to get here. Nobody is sending you money.' },
];
export const backgroundOf = (s) => BACKGROUNDS.find((b) => b.id === s.background) || BACKGROUNDS[1];
export function rollBackground(r = Math.random()) {
  let acc = 0;
  for (const b of BACKGROUNDS) { acc += b.chance; if (r < acc) return b.id; }
  return BACKGROUNDS[BACKGROUNDS.length - 1].id;
}
export function applyBackground(s, id) {
  const b = BACKGROUNDS.find((x) => x.id === id) || BACKGROUNDS[1];
  s.background = b.id;
  s.money = b.money;
  if (b.car) s.car = 'camry';
  if (b.id === 'scholar') s.scholarship = true;
  return b;
}

// ---------- School fees (accommodation included for hostel residents) ----------
// A session is two 28-day semesters. Fees are due at the start of each session and must be
// paid within 14 days, or you cannot write tests. Amounts are game estimates.
export const SESSION_DAYS = 56, FEE_WINDOW = 14;
export const sessionOf = (day) => Math.floor((day - 1) / SESSION_DAYS) + 1;
export const sessionStart = (n) => (n - 1) * SESSION_DAYS + 1;
const LAB_FACULTIES = new Set(['science', 'engineering', 'envsci', 'agric', 'vet', 'healthsci']);
export const HOSTEL_FEES = { 'hostel-og': 13000, 'hostel-ob': 13000, 'hostel-ng': 25000, 'hostel-nb': 25000, 'hostel-int': 30000, 'hostel-ig': 30000, 'hostel-pg': 30000, 'hostel-pgg': 30000 };
export function feeBill(s) {
  const tuition = LAB_FACULTIES.has(s.faculty) ? 98500 : 86500;
  const accommodation = HOSTEL_FEES[s.residence] || 0;
  return { tuition, accommodation, total: tuition + accommodation };
}
export const feesPaid = (s) => !!s.fees?.paid && s.fees.session === sessionOf(s.day);
// Unpaid after the deadline: no tests until you pay.
export const feesBlocked = (s) => !!s.fees && !feesPaid(s) && s.day > s.fees.deadline;

function payFeesBy(s, payer, notify) {
  const f = s.fees;
  f.paid = true; f.payer = payer; f.paidDay = s.day;
  if (payer === 'nelfund') {
    s.nelfund.loan += f.total;
    notify(`NELFUND paid your school fees (${money(f.total)}) straight to the university. It is added to your loan.`, 'good');
  } else if (payer === 'parents') notify(`${backgroundOf(s).from} paid your school fees for session ${f.session} (${money(f.total)}).`, 'good');
  else if (payer === 'scholarship') notify(`Your scholarship board paid your school fees for session ${f.session} (${money(f.total)}).`, 'good');
}

function newSessionBill(s, notify, rng) {
  const n = sessionOf(s.day), bill = feeBill(s);
  s.fees = { session: n, ...bill, paid: false, payer: null, deadline: sessionStart(n) + FEE_WINDOW - 1 };
  const bg = backgroundOf(s);
  // A scholarship is renewed only with a CGPA of 3.50 or above.
  if (s.scholarship && n > 1 && s.grades?.length) {
    const g = s.grades.reduce((a, x) => a + x.points, 0) / s.grades.length;
    if (g < 3.5) { s.scholarship = false; notify(`Your CGPA (${g.toFixed(2)}) fell below 3.50, so your scholarship was not renewed. You must pay fees yourself or apply for NELFUND.`, 'bad'); }
  }
  if (bg.fees === 'parents') {
    if (bg.id === 'bigman') return payFeesBy(s, 'parents', notify);
    s.fees.parentsDay = s.day + Math.floor(rng() * 6); // "I will pay it next week"
    if (s.fees.parentsDay === s.day) return payFeesBy(s, 'parents', notify);
    return notify(`School fees for session ${n} are out: ${money(bill.total)}. Your parents say they will pay it soon.`, 'warn');
  }
  if (s.scholarship) return payFeesBy(s, 'scholarship', notify);
  if (s.nelfund?.status === 'approved') return payFeesBy(s, 'nelfund', notify);
  notify(`School fees for session ${n}: ${money(bill.total)}${bill.accommodation ? ` (including ${money(bill.accommodation)} hostel accommodation)` : ''}. Pay by Day ${s.fees.deadline} in the Portal, or apply for NELFUND.`, 'warn');
}

export function payFeesYourself(s) {
  if (!s.fees || feesPaid(s)) return { ok: false, msg: 'Your fees are already paid.' };
  if (s.money < s.fees.total) return { ok: false, msg: `You need ${money(s.fees.total)} to pay your fees.` };
  s.money -= s.fees.total; logTx(s, `School fees, session ${s.fees.session}`, -s.fees.total, 'school');
  s.fees.paid = true; s.fees.payer = 'self'; s.fees.paidDay = s.day;
  return { ok: true, cost: s.fees.total, msg: `School fees paid: ${money(s.fees.total)}. Print your receipt and keep it safe!` };
}

// ---------- NELFUND student loan ----------
// Interest-free. It pays approved school charges straight to the university and, if you opt in,
// ₦20,000 monthly upkeep into your account. Repayment starts two years after NYSC, at 10% of
// your salary. Upkeep sometimes arrives late, like in real life.
export const NELFUND = { upkeep: 20000, approveDays: 3, monthDays: 28 };
export function applyNelfund(s, withUpkeep = true) {
  s.nelfund ??= { status: 'none', loan: 0 };
  if (s.nelfund.status !== 'none') return { ok: false, msg: s.nelfund.status === 'pending' ? 'Your NELFUND application is still being verified.' : 'You are already a NELFUND beneficiary.' };
  if (!s.registered) return { ok: false, msg: 'Complete your course registration at the Senate Building first. NELFUND checks your matric number with the school.' };
  Object.assign(s.nelfund, { status: 'pending', applied: s.day, upkeep: !!withUpkeep });
  return { ok: true, msg: `NELFUND application submitted${withUpkeep ? ' with monthly upkeep' : ''}. Verification takes about ${NELFUND.approveDays} days.` };
}
export function setUpkeep(s, on) {
  if (s.nelfund?.status !== 'approved') return { ok: false, msg: 'You are not a NELFUND beneficiary yet.' };
  s.nelfund.upkeep = !!on;
  if (on && !s.nelfund.nextUpkeep) s.nelfund.nextUpkeep = s.day + 7;
  return { ok: true, msg: on ? 'Monthly upkeep switched on. ₦20,000 a month, added to your loan.' : 'Monthly upkeep switched off.' };
}
function nelfundDay(s, notify, rng) {
  const N = s.nelfund;
  if (!N || N.status === 'none') return;
  if (N.status === 'pending' && s.day >= N.applied + NELFUND.approveDays) {
    N.status = 'approved'; N.approvedDay = s.day; N.nextUpkeep = s.day + 7;
    notify('Congratulations! Your NELFUND student loan has been approved.', 'good');
    if (s.fees && !feesPaid(s)) payFeesBy(s, 'nelfund', notify);
  }
  if (N.status === 'approved' && N.upkeep && N.nextUpkeep && s.day >= N.nextUpkeep) {
    if (rng() < 0.15) { N.nextUpkeep = s.day + 2 + Math.floor(rng() * 4); notify('NELFUND upkeep is delayed again this month. Students are tweeting about it.', 'warn'); }
    else { s.money += NELFUND.upkeep; logTx(s, 'NELFUND upkeep allowance', NELFUND.upkeep, 'loan'); N.loan += NELFUND.upkeep; N.paidUpkeep = (N.paidUpkeep || 0) + 1; N.nextUpkeep = s.day + NELFUND.monthDays; notify(`NELFUND upkeep alert: +${money(NELFUND.upkeep)}`, 'good'); }
  }
}

// ---------- Daily money tick (called by the game on every new day) ----------
export function economyDay(s, notify, rng = Math.random) {
  const bg = backgroundOf(s);
  if (!s.fees || s.fees.session !== sessionOf(s.day)) newSessionBill(s, notify, rng);
  else if (!s.fees.paid && s.fees.parentsDay && s.day >= s.fees.parentsDay) payFeesBy(s, 'parents', notify);
  else if (!s.fees.paid && s.day === s.fees.deadline - 3) notify(`School fees deadline is in 3 days (Day ${s.fees.deadline}). Unpaid students cannot write tests.`, 'warn');
  else if (!s.fees.paid && s.day === s.fees.deadline + 1) notify('The school fees deadline has passed. You cannot write tests until you pay.', 'bad');
  nelfundDay(s, notify, rng);
  // Weekly allowance or stipend.
  s.lastAllowanceDay ??= 1;
  if (s.day - s.lastAllowanceDay >= 7) {
    s.lastAllowanceDay = s.day;
    const amt = bg.id === 'scholar' && !s.scholarship ? 0 : bg.allowance;
    if (amt) { s.money += amt; logTx(s, `${bg.id === 'scholar' ? 'Scholarship stipend' : 'Weekly allowance'} from ${bg.from}`, amt, 'family'); notify(`${bg.from} sent your weekly ${bg.id === 'scholar' ? 'stipend' : 'allowance'}: +${money(amt)}`, 'good'); }
  }
  if (bg.id === 'regular' && s.day % 14 === 0) { s.pantry = (s.pantry || 0) + 3; notify('Mum sent foodstuff from home: +3 packs of noodles and garri.', 'good'); }
}

// ---------- Small businesses: daily profit at 18:00 ----------
export const BUSINESSES = [
  { id: 'charging', name: 'Phone charging stand', icon: '🔌', price: 25000, base: 1200, blurb: 'Generator and extension boxes. Makes much more on days NEPA takes light.' },
  { id: 'pos', name: 'POS stand', icon: '💳', price: 60000, base: 2400, blurb: 'Withdrawals and transfers at the hostel gate.' },
  { id: 'provision', name: 'Hostel provision shop', icon: '🧃', price: 45000, base: 1900, blurb: 'Noodles, sachet water, biscuits and recharge cards.' },
  { id: 'salon', name: 'Barbing & hair salon', icon: '💈', price: 90000, base: 3700, blurb: 'Clippers, dryer and two stylists. Busy before every party.' },
  { id: 'food', name: 'Mama put food stall', icon: '🍛', price: 150000, base: 6000, blurb: 'Rice, beans, swallow and soup for hungry students.' },
  { id: 'printing', name: 'Printing & photocopy centre', icon: '🖨️', price: 250000, base: 9500, blurb: 'Handouts, projects and passports. Booms before every test.' },
];
export const SELL_BACK = 0.6;
export const bizById = (id) => BUSINESSES.find((b) => b.id === id);
export const ownedBiz = (s) => Object.keys(s.biz || {}).filter((id) => bizById(id));
export function buyBusiness(s, id) {
  const B = bizById(id);
  if (!B) return { ok: false, msg: 'Unknown business.' };
  s.biz ??= {};
  if (s.biz[id]) return { ok: false, msg: `You already own a ${B.name.toLowerCase()}.` };
  if (s.money < B.price) return { ok: false, msg: `You need ${money(B.price)} to start a ${B.name.toLowerCase()}.` };
  s.money -= B.price;
  s.biz[id] = { since: s.day, total: 0, last: 0 };
  return { ok: true, cost: B.price, msg: `You opened a ${B.name.toLowerCase()}! It pays out every day at 18:00.` };
}
export function sellBusiness(s, id) {
  const B = bizById(id);
  if (!B || !s.biz?.[id]) return { ok: false, msg: 'You do not own that business.' };
  const back = Math.round(B.price * SELL_BACK);
  delete s.biz[id];
  s.money += back;
  return { ok: true, gain: back, msg: `You sold your ${B.name.toLowerCase()} for ${money(back)}.` };
}
// ctx: { powerCut: had a power cut today, testTomorrow, bonus: multiplier from your business skill }
export function businessPayout(s, ctx = {}, rng = Math.random) {
  const lines = [];
  let total = 0;
  for (const id of ownedBiz(s)) {
    const B = bizById(id), rec = s.biz[id];
    let k = 0.75 + rng() * 0.5;
    if (id === 'charging' && ctx.powerCut) k *= 1.8;
    if (id === 'printing' && ctx.testTomorrow) k *= 1.5;
    if (id === 'salon' && ctx.weekend) k *= 1.3;
    const slow = rng() < 0.08;
    const basePay = slow ? Math.round(B.base * 0.2) : Math.round(B.base * k * (ctx.bonus || 1));
    const amt = hasPerk(s, 'profit') ? Math.round(basePay * 1.1) : basePay;
    rec.last = amt; rec.total += amt; total += amt;
    lines.push(`${B.icon} ${B.name}: +${money(amt)}${slow ? ' (slow day)' : ''}`);
  }
  s.money += total;
  if (total) logTx(s, '18:00 business payout', total, 'hustle');
  return { total, lines };
}

// ---------- Getting around ----------
export const CAR = { id:'corolla', name:'Tokunbo Toyota Corolla', price:850000, fuel:400, speed:.5 };
export const CARS = [
  { id:'micra', name:'Nissan Micra', price:420000, fuel:250, speed:.7 },
  CAR,
  { id:'prius', name:'Toyota Prius hybrid', price:1450000, fuel:150, speed:.55 },
  { id:'rx', name:'Lexus RX SUV', price:2300000, fuel:650, speed:.4 },
  { id:'camry', name:"Daddy's Camry", price:0, fuel:400, speed:.5 },
];
export const garage = s => CARS.filter(c => c.id === s.car || (Array.isArray(s.garage) && s.garage.includes(c.id)));
export const carName = s => CARS.find(c => c.id === s.car)?.name || (s.car ? 'Your Toyota Corolla' : null);
export const RIDE_MODES = [
  { id: 'keke', name: 'Keke', icon: '🛺', blurb: 'The usual. Fair price, fair speed.' },
  { id: 'okada', name: 'Okada', icon: '🏍️', blurb: 'Outside Keke Park to town and back only. Runs 06:00–21:00.' },
  { id: 'bus', name: 'School bus', icon: '🚌', blurb: 'Cheapest, slowest. Only from Gwagwalada to the Main Gate, 06:00–20:00. From Iddo and Giri, take a keke.' },
  { id: 'car', name: 'Drive', icon: '🚗', blurb: 'Fastest. You only pay for fuel.' },
];
// base: { fare, mins, offCampus } for the keke trip.
// Morning rush (weekdays 06:30–08:30) slows keke, buses and cars from town; okada weaves through.
// Fuel scarcity pushes fares up 60%. Street-Smart players haggle 15% off.
export const isRush = (s, base) => { const h = (s.minutes || 0) / 60; return !!base.offCampus && (s.day - 1) % 7 < 5 && h >= 6.5 && h < 8.5; };
// The gate separates campus rides from okada trips. Recheck at booking time too.
export function okadaRoute(away, atOutsidePark, dest, areas) {
  return away ? dest === 'outside-park' && areas.some(a => a.id === away)
    : atOutsidePark && areas.some(a => a.id === dest);
}
export function rideQuote(s, mode, base) {
  // Trekking is free and slow: the sapa way back to campus.
  if (mode === 'foot') { const h = (s.minutes || 0) / 60; return h < 6 || h >= 19 ? { ok: false, reason: 'Too dark to trek. Wait for morning.' } : { ok: true, fare: 0, mins: Math.round(base.mins * 4), foot: true }; }
  const q = rawQuote(s, mode, base);
  if (!q.ok) return q;
  const rush = isRush(s, base), scarce = (s.fuelScarce || 0) >= s.day, street = (s.traits || []).includes('street') && mode !== 'car';
  const slow = rush ? { keke: 1.5, bus: 1.8, car: 1.7, okada: 1.05 }[mode] : 1;
  let fare = q.fare * (scarce ? (mode === 'car' ? 2 : 1.6) : 1) * (rush && mode === 'okada' ? 1.2 : 1) * (street ? 0.85 : 1);
  fare = Math.max(50, Math.round(fare / 50) * 50);
  return { ...q, fare, mins: Math.round(q.mins * slow), rush, scarce, street };
}
function rawQuote(s, mode, base) {
  const h = (s.minutes || 0) / 60;
  if (mode === 'okada') {
    if (!base.offCampus) return { ok: false, reason: 'Okada only runs between the Outside Keke Park and town.' };
    if (h < 6 || h >= 21) return { ok: false, reason: 'No okada at night. Take a keke.' };
    return { ok: true, fare: Math.round(base.fare * 1.4 / 50) * 50, mins: Math.max(3, Math.round(base.mins * 0.6)) };
  }
  if (mode === 'bus') {
    if (!base.offCampus) return { ok: false, reason: 'The school bus only runs between Gwagwalada and the Main Gate.' };
    if (base.area && base.area !== 'gwagwalada') return { ok: false, reason: 'No school bus here. Take a keke.' };
    if (h < 6 || h >= 20) return { ok: false, reason: 'The school bus runs 06:00–20:00.' };
    return { ok: true, fare: Math.max(100, Math.round(base.fare * 0.5 / 50) * 50), mins: Math.round(base.mins * 1.7) };
  }
  if (mode === 'car') {
    if (!s.car) return { ok: false, reason: 'You do not have a car.' };
    const car = CARS.find(c => c.id === s.car) || CAR;
    return { ok:true, fare:base.offCampus ? car.fuel : car.fuel * .375, mins:Math.max(2, Math.round(base.mins * car.speed)), fuel:true };
  }
  return { ok: true, fare: base.fare, mins: base.mins };
}
export function buyCar(s, id = CAR.id) {
  const car = CARS.find(c => c.id === id);
  if (!car || s.car === id) return { ok:false, msg:'Choose another vehicle.' };
  const owned = garage(s);
  const cost = owned.includes(car) ? 0 : car.price;
  if (!cost && !owned.includes(car)) return { ok:false, msg:'Family car only.' };
  if (!Number.isFinite(s.money) || s.money < cost) return { ok:false, msg:`You need ${money(cost)} for a ${car.name}.` };
  s.garage = [...new Set([...owned.map(c => c.id), id])];
  s.money -= cost;
  s.car = id;
  return { ok:true, cost, msg:`Now driving ${car.name}.` };
}

export function netWorth(s) {
  const biz = ownedBiz(s).reduce((a, id) => a + bizById(id).price * SELL_BACK, 0);
  return Math.round((s.money || 0) + (s.savings || 0) + biz + garage(s).reduce((sum,c) => sum + c.price * .7, 0));
}

// ---------- Campus keke (inside the school) ----------
// Okada are banned inside UniAbuja, so on campus it is walk or keke. Kekes run 06:30–21:00;
// a drop costs ₦100 for short hops, ₦150 across campus and ₦200 for the far ends (more in fuel scarcity).
export const WALK_SPEED = 4.5, KEKE_SPEED = 11;
export const tripMins = (metres, speed) => Math.max(1, Math.round((metres / speed) * 1.5));
export function campusKekeQuote(s, metres) {
  const h = (s.minutes || 0) / 60;
  if (h < 6.5 || h >= 21) return { ok: false, reason: 'No kekes now (they run 6:30 AM – 9 PM)' };
  if (metres < 45) return { ok: false, reason: 'Too close. Just walk.' };
  let fare = metres < 110 ? 100 : metres < 200 ? 150 : 200;
  const scarce = (s.fuelScarce || 0) >= (s.day || 1);
  if (scarce) fare = Math.round((fare * 1.6) / 50) * 50;
  if ((s.money || 0) < fare) return { ok: false, fare, reason: `You need ₦${fare}`, scarce };
  return { ok: true, fare, mins: tripMins(metres, KEKE_SPEED), scarce };
}
