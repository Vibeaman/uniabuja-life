// Sapa rescues: a player with ₦0, no food and no energy must never get stuck.
// - Call home for an urgent transfer (once a week, from the phone's OPay app).
// - Borrow from your roommate (paid back automatically, with a small "thank you").
// - Eat from a roommate's pot when you are broke and starving.
// - Doze off on a bench anywhere on campus.
import { logTx } from './ledger.js';

const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
export const SOS_AMOUNT = { bigman: 5000, regular: 2000, scholar: 2000, hustler: 1500 };
export const SOS_FROM = { bigman: 'Mummy', regular: 'your mum', scholar: 'your aunty', hustler: 'your uncle in Lagos' };
export const SOS_DAYS = 7;
export const BROKE = 1000;
export const LOAN = 2000, LOAN_THANKS = 300;

export const canCallHome = (s) => (s.money || 0) < BROKE && !(s.sosDay && s.day - s.sosDay < SOS_DAYS);
export function callHome(s) {
  if ((s.money || 0) >= BROKE) return { ok: false, msg: 'You still have money. Family will say you are wasting it.' };
  if (s.sosDay && s.day - s.sosDay < SOS_DAYS) return { ok: false, msg: `You already begged this week. Try again on Day ${s.sosDay + SOS_DAYS}.` };
  const bg = s.background || 'regular', amt = SOS_AMOUNT[bg] || 2000, who = SOS_FROM[bg] || 'your family';
  s.sosDay = s.day; s.money = (s.money || 0) + amt;
  logTx(s, `Urgent transfer from ${who}`, amt, 'family');
  return { ok: true, amt, msg: `You called ${who}. After a short lecture on "managing money", ${money(amt)} landed in your OPay.` };
}

export const canBorrow = (s) => !(s.debt > 0) && (s.money || 0) < BROKE;
export function borrow(s) {
  if (s.debt > 0) return { msg: `Pay back the ${money(s.debt)} you owe first.`, kind: 'bad' };
  s.debt = LOAN + LOAN_THANKS; s.money = (s.money || 0) + LOAN;
  logTx(s, 'Borrowed from your roommate', LOAN, 'loan');
  return { msg: `Your roommate sent ${money(LOAN)}. "Pay me back with ${money(LOAN_THANKS)} on top when your money lands o." It will come out of your next allowance or pay.`, kind: 'good' };
}
// Called daily and on every income: repays the roommate as soon as you can afford it.
export function repayDebt(s, notify = () => {}) {
  if (!(s.debt > 0) || (s.money || 0) < s.debt + 500) return false;
  const d = s.debt; s.money -= d; s.debt = 0;
  logTx(s, 'Paid back your roommate', -d, 'loan');
  notify(`You paid your roommate back ${money(d)}. Una still dey friends.`, 'good');
  return true;
}

// Actions added to homes and campus buildings by game.js.
export const ROOMMATE_ACTIONS = [
  { label: '🤝 Borrow ₦2,000 from your roommate', home: true, mins: 10, cond: canBorrow,
    condMsg: (s) => (s.debt > 0 ? `You still owe your roommate ${money(s.debt)}` : 'Only when you are almost broke (under ₦1,000)'),
    run: (s) => borrow(s) },
  { label: '🍲 Beg your roommate for food', home: true, mins: 20, fx: { hunger: 35, social: -2 },
    cond: (s) => (s.money || 0) < 500 && s.hunger < 40 && s.begDay !== s.day,
    condMsg: (s) => (s.begDay === s.day ? 'Once a day. They are not your mother.' : 'Only when you are broke and hungry'),
    run: (s) => { s.begDay = s.day; return { msg: 'Your roommate dished you some of their rice. "No finish am o!"', kind: 'good' }; } },
];
export const BENCH_NAP = { label: '😴 Doze off on a bench (free)', mins: 60, sleep: true, fx: { energy: 18, hygiene: -4, social: -2 },
  cond: (s) => s.energy < 30, condMsg: () => 'Only when you are really tired', msg: 'You slept with your mouth open on a bench. Free, but people saw.' };
