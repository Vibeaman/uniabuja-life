import { AREAS } from './campus.js';
import { HOMES, homeType, sessionRent, offCampus, SESSION, SEM, NEPA_BILL } from './upkeep.js';
import { ensureRoom } from './rooms.js';
import { logTx } from './ledger.js';

const cash = n => '₦' + n.toLocaleString('en-NG');
const town = id => AREAS.find(a => a.id === id);
export const address = s => offCampus(s) ? homeType(s).name + ' · ' + town(s.residence).name : 'Campus hostel';

export function leaseQuote(s, area, type) {
  const house = HOMES.find(h => h.id === type);
  if (!town(area) || !house) return { reason: 'Listing unavailable' };
  const session = Math.ceil(s.day / SESSION), sem = Math.ceil(s.day / SEM);
  const current = s.residence === area && homeType(s).id === type;
  const rent = sessionRent(area, type);
  const credit = offCampus(s) && s.rent?.paid && s.rent.session === session ? s.rent.amount : 0;
  const days = session * SESSION - s.day + 1;
  const topUp = Math.ceil(Math.max(0, rent - credit) * days / SESSION);
  const van = area === s.residence ? 1000 : 2500;
  const power = s.nepaBill?.sem === sem && s.nepaBill.paid ? 0 : Math.ceil(NEPA_BILL[area] * (sem * SEM - s.day + 1) / SEM);
  const cost = topUp + van + power;
  const reason = current ? 'Your home' : offCampus(s) && ((s.rent && !s.rent.paid) || (s.nepaBill && !s.nepaBill.paid))
    ? 'Clear outstanding bills in OPay first' : !Number.isFinite(s.money) || s.money < cost ? 'Save up for this move' : '';
  return { current, reason, cost, van, topUp, power, days, rent, session, sem };
}

export function moveHouse(s, area, type, expected) {
  const q = leaseQuote(s, area, type);
  if (q.reason || q.cost !== expected) return false;
  const room = ensureRoom(s), owned = s.rooms[area]?.owned || [];
  s.residence = area;
  s.homeType = type;
  s.rooms[area] = { ...room, owned: [...new Set([...room.owned, ...owned])] };
  s.rent = { session:q.session, amount:q.rent, paid:true, due:q.session * SESSION };
  s.nepaBill = { sem:q.sem, amount:NEPA_BILL[area], paid:true, due:q.sem * SEM };
  s.money -= q.cost;
  logTx(s, 'Moved to ' + address(s), -q.cost, 'bills');
  return true;
}

// Keep the original action names for routing, routines and saved tasks.
export function homeAction(s, a) {
  if (!a.home || !offCampus(s) || s.here !== s.residence) return a;
  const shared = homeType(s).id === 'yard';
  if (a.label === 'Use the toilet at your lodge') {
    const hour = Math.floor(s.minutes / 60);
    const wait = shared && ((hour >= 6 && hour < 9) || (hour >= 19 && hour < 21)) ? 12 : 0;
    return { ...a, seconds:a.seconds + wait, hint:wait ? 'Neighbours ahead · 12s extra' : shared ? 'Shared toilet · free now' : 'Private toilet' };
  }
  if (!shared && a.label === 'Bath at your lodge') return { ...a, cost:0, hint:'Water included', msg:'Fresh from your own shower.' };
  if (!shared && a.label.includes('shared stove')) return { ...a, title:'Cook noodles in your kitchen', msg:'Hot noodles from your own kitchen.' };
  return a;
}

export function listings(s, selected, pick) {
  const area = town(selected) || town(s.residence) || AREAS[0];
  const card = h => {
    const q = leaseQuote(s, area.id, h.id);
    return `<article class="lease-card"><strong>${h.icon} ${h.name}</strong>
      <p>${h.detail}</p><b>${cash(q.rent)} / session</b> · ${cash(NEPA_BILL[area.id])} power / semester
      ${pick === h.id ? `<p>Rent difference for ${q.days} days · ${cash(q.topUp)}<br>Power · ${cash(q.power)}<br>Movers · ${cash(q.van)}</p>
      <p>Keep your furniture and gear. Paid rent counts towards this session only. No cash refunds. Your location stays the same.</p>
      <button data-lease="${area.id}:${h.id}:${q.cost}" ${q.reason ? 'disabled' : ''}>${q.reason || 'Move in · '+cash(q.cost)}</button>
      <button data-town="${area.id}">Back to listings</button>` :
      `<button data-inspect="${area.id}:${h.id}" ${q.current ? 'disabled' : ''}>${q.current ? 'Your home' : 'View move · '+cash(q.cost)}</button>`}
    </article>`;
  };
  return `<section class="home-life lettings"><header>HOUSE HUNTING · ${cash(s.money)} available
    <h2>${address(s)}</h2><button data-return-home>Go home</button> <button data-app="room">Decorate</button></header>
    <div class="home-row">${AREAS.map(a => `<button data-town="${a.id}" aria-pressed="${a === area}">${a.name}</button>`).join('')}</div>
    <div>🛺 ${area.mins} min to campus · from ${cash(area.fare)} by keke</div>
    ${HOMES.filter(h => !pick || h.id === pick).map(card).join('')}
    <button data-app="wallet">Bills &amp; payments →</button></section>`;
}
