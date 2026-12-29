// The phone battery: it runs down with time and faster with use, and at 0% the phone goes off.
// You bring it back with a power bank (yours, a friend's or a stranger's), light at home, or a paid
// charge at Adelabu Market or a phone shop. Pure (no DOM or 3D).
import { doneToday } from './talk.js';
import { FRIEND_PTS, relOf } from './social.js';
import { hasGear } from './upkeep.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const LOW = 20, VERY_LOW = 10, BOOT = 5;
const IDLE = 0.15, IN_USE = 1, CHARGE = 1.2; // percent per minute: about 11 hours idle, 90 minutes of use
// Your clothes, room, map and real account are not phone apps, so they work with a dead phone.
export const NO_PHONE_NEEDED = ['room', 'map', 'wardrobe', 'style', 'account', 'phonealerts'];

// Saves from before phones could die start with a fair charge.
export function ensureBattery(s) {
  if (!Number.isFinite(s.battery)) s.battery = 100;
  if (!s.phoneRules) { s.phoneRules = 1; s.battery = Math.max(s.battery, 60); }
}
export const phoneDead = (s) => !!s.phoneOff;
export const phonePercent = (s) => (s.battery > 0 ? Math.max(1, Math.round(s.battery)) : 0);
// Goes by the number players see, so the warning comes the moment the phone says 20%.
export const batteryLow = (s) => phonePercent(s) <= LOW;
const warnLevel = (s, slack = 0) => { const p = phonePercent(s) - slack; return s.phoneOff ? 3 : p <= VERY_LOW ? 2 : p <= LOW ? 1 : 0; };
function settle(s) {
  s.battery = clamp(s.battery, 0, 100);
  if (s.battery <= 0) s.phoneOff = true;
  else if (s.phoneOff && s.battery >= BOOT) s.phoneOff = false;
  // Charging re-arms the warnings it climbs back over (2% of slack so they don't flicker).
  s.batWarn = Math.min(s.batWarn || 0, warnLevel(s, 2));
}
export function tickBattery(s, mins, charging, using = false) {
  if (!Number.isFinite(s.battery)) s.battery = 100;
  s.battery += charging ? mins * CHARGE : -mins * (IDLE + (using && !s.phoneOff ? IN_USE : 0));
  settle(s);
  return phonePercent(s);
}
// While the game was closed: after a few hours your character has charged it. A short break never kills it.
export function offlineBattery(s, mins) {
  ensureBattery(s);
  if (mins >= 180) s.battery = Math.max(s.battery, 80);
  else if (!s.phoneOff) s.battery = Math.max(Math.min(s.battery, 8), s.battery - mins * IDLE);
  settle(s);
}
export function charge(s, amount = 100) { ensureBattery(s); s.battery += amount; settle(s); return phonePercent(s); }
export function chargeEverything(s) { charge(s, 100); if (hasGear(s, 'powerbank')) s.pbCharge = 100; }

// Which warning to show now, each one once per discharge: 'low' (20%), 'verylow' (10%) or 'dead'.
export function batteryWarning(s) {
  const level = warnLevel(s);
  if (level <= (s.batWarn || 0)) return null;
  s.batWarn = level;
  return [null, 'low', 'verylow', 'dead'][level];
}

// ---------- Your own power bank ----------
export const canUseBank = (s) => hasGear(s, 'powerbank') && (s.pbCharge || 0) >= 10 && s.battery < 95;
export function usePowerBank(s) {
  if (!hasGear(s, 'powerbank')) return { ok: false, msg: 'You do not have a power bank.' };
  if ((s.pbCharge || 0) < 10) return { ok: false, msg: 'Your power bank is empty. It charges at home when there is light.' };
  const spent = Math.min(40, s.pbCharge), now = (s.pbCharge -= spent, charge(s, spent * 1.5));
  return { ok: true, msg: `Phone is at ${now}%. Your power bank has ${Math.round(s.pbCharge)}% left.` };
}

// ---------- Asking somebody ----------
const REFUSALS = ['Ah, my own don die too.', 'I dey wait for somebody call. No vex.', 'The last person wey borrow am no return am.', 'E remain one bar. I wan use am.'];
export const isFriend = (s, name) => relOf(s, name).pts >= FRIEND_PTS;
export const askChance = (s, name) => (isFriend(s, name) ? 0.9 : 0.5);
export const askedToday = (s, id) => doneToday(s, `power:${id}`);
export function askPowerBank(s, name, rng = Math.random) {
  if (rng() < askChance(s, name)) {
    const now = charge(s, isFriend(s, name) ? 50 : 30);
    return { ok: true, kind: 'good', msg: `${name}: "Oya take, but no finish am o!" Your phone is at ${now}%.` };
  }
  return { ok: false, kind: 'bad', msg: `${name}: "${REFUSALS[Math.floor(rng() * REFUSALS.length) % REFUSALS.length]}" Ask somebody else.` };
}
// Offered first when you talk to someone with a low or dead phone.
export function powerActions(s, npc) {
  if (!batteryLow(s) && !s.phoneOff) return [];
  return [{ label: `🔋 Ask ${npc.name} for a power bank`, seconds: 20, mins: 10, onceId: `power:${npc.id}`, cond: (st) => !askedToday(st, npc.id), condMsg: () => `You already asked ${npc.name} today`,
    run: (st, { rng }) => askPowerBank(st, npc.name, rng) }];
}

// What the switched-off phone shows.
export function deadPhone(s, { light, home, town }) {
  const bank = hasGear(s, 'powerbank'), pb = Math.round(s.pbCharge || 0);
  const row = (id, icon, title, note, off = false) => `<button class="dead-row" data-dead="${id}" ${off ? 'disabled' : ''}><i aria-hidden="true">${icon}</i><span><b>${title}</b><small>${note}</small></span></button>`;
  return `<div class="dead-phone"><div class="dead-top"><span class="dead-cell" aria-hidden="true"></span><h2>Your phone is off</h2><p>Battery finished. No chats, OPay, Rides, food orders or timetable until you charge it.</p></div>` +
    (bank ? row('bank', '🔋', 'Use your power bank', pb >= 10 ? `${pb}% left in it` : 'It is empty too. It charges at home when there is light.', pb < 10) : '') +
    row('ask', '🙏🏾', 'Ask somebody for a power bank', 'Friends say yes more often than strangers. Free.') +
    (home ? row('plug', '🔌', 'Plug it in here', light ? 'Free. You have light.' : 'No light right now. Try another way.', !light) : row('home', '🏠', 'Charge at home', 'Free, but only when there is light.')) +
    (town ? row('town', '🛠️', 'Pay to charge in town', `₦${town.cost}, open ${town.hours[0]}am to ${town.hours[1] - 12}pm.`) : s.away ? '' : row('market', '🛠️', 'Phone repair, Adelabu Market', '₦200 for a full charge, open 8am to 9pm.')) +
    (bank ? '' : '<p class="dead-tip">Tip: a power bank costs ₦7,000. Buy one before the next time.</p>') + '</div>';
}
