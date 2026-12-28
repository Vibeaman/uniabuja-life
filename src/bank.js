// The student's side of the server's bank. It says what the student has, and takes off anything the server
// does not agree with. Pure rules, no DOM. The rules that matter are in the database, not here.
import { carById, garage } from './cars.js';
import { bizById, ownedBiz } from './economy.js';
import { ensureRoom, furnitureById } from './rooms.js';
import { thingById } from './decor-catalog.js';
import { GEAR } from './upkeep.js';

const whole = (n) => Math.max(0, Math.floor(Number(n) || 0));
// Cash, savings, and a payment that has left your cash but not yet reached the server.
export const cashOf = (s) => whole(s.money) + whole(s.savings) + whole(s.sending?.amount);
// What you own, at what it cost, so that buying or selling something never looks like money from nowhere.
export function thingsOf(s) {
  const out = {}, add = (k, n) => { if (n > 0) out[k] = whole(n); };
  for (const c of garage(s)) add('car:' + c.id, carById(c.id).price);
  if (garage(s).some((c) => c.id === 'camry')) out['car:camry'] = 0; // Daddy's: worth nothing to you, but it is yours to drive
  for (const id of ownedBiz(s)) add('biz:' + id, bizById(id).price);
  for (const [k, h] of [['home', s.house], ['spare', s.ownHome?.house]]) if (h && !h.host) { if (h.owned) add(`house:${k}`, h.price); add(`deposit:${k}`, h.caution); }
  const room = ensureRoom(s);
  for (const [k, id] of Object.entries(room.things)) add('thing:' + k, thingById(id).price);
  for (const id of room.owned) add('set:' + id, furnitureById(id).price);
  for (const g of GEAR) if (s.gear?.[g.id]) add('gear:' + g.id, g.price);
  return out;
}
// Takes `cut` off the cash first, then the savings. Returns what was taken.
export function takeOff(s, cut) {
  const fromCash = Math.min(whole(s.money), whole(cut)), left = whole(cut) - fromCash, fromSavings = Math.min(whole(s.savings), left);
  s.money -= fromCash; if (fromSavings) s.savings -= fromSavings; return fromCash + fromSavings;
}
export function createBank({ call, current, changed = () => {}, now = Date.now }) {
  let off = false, busy = null, last = '', at = 0;
  async function run() {
    const s = current(); if (!s?.sid || off) return 'off';
    const cash = cashOf(s), things = thingsOf(s), sid = s.sid, sig = JSON.stringify([sid, cash, things]);
    if (sig === last && now() - at < 600000) return 'same';
    let r; try { r = await call({ student_id: sid, cash, things }); } catch (e) { if (e?.missing) off = true; return 'offline'; }
    last = sig; at = now();
    if (current() !== s || s.sid !== sid || !(r?.cut > 0)) return 'ok';
    last = ''; const taken = takeOff(s, r.cut); if (taken) changed(taken, r); return 'cut';
  }
  return { get off() { return off; }, sync() { return busy || (busy = run().finally(() => { busy = null; })); }, async settle() { await busy; return this.sync(); } };
}
