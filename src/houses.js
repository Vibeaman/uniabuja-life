// Living off campus: the kinds of house, what they cost in each town, and moving in and out.
// Pure rules, no DOM or 3D. Your home is `residence` (the town) plus `house` on the save:
// { type, rent, nepa, caution, owned, price }. Older saves without `house` are given a self-contain.
import { logTx } from './ledger.js';
import { ensureRoom } from './rooms.js';
import { RENT, NEPA_BILL, SESSION } from './upkeep.js';
import { HOSTEL_FEES } from './economy.js';
import { residenceAllowed } from './wardrobe.js';

const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
export const TOWNS = ['giri', 'iddo', 'gwagwalada'];
export const HOUSES = [
  { id: 'faceme', name: 'Face-me-I-face-you', icon: '🏚️', rooms: '1 room · shared toilet, bathroom and kitchen', light: 1, blurb: 'One long passage and rooms on both sides. Everybody shares one toilet, so wake up early.', rent: RENT },
  { id: 'selfcon', name: 'Self-contain', icon: '🚪', private: true, rooms: '1 room · your own bathroom and kitchenette', light: 1.4, blurb: 'One room, but the toilet is yours alone. Peace of mind.', rent: { giri: 120000, iddo: 110000, gwagwalada: 140000 } },
  { id: 'mini', name: 'Mini flat', icon: '🏠', private: true, rooms: '1 bedroom · parlour, kitchen, bathroom, store', light: 2, blurb: 'A bedroom and your own parlour. Visitors no longer sit on your bed.', rent: { giri: 240000, iddo: 230000, gwagwalada: 280000 } },
  { id: 'flat', name: '2-bedroom flat', icon: '🏡', private: true, rooms: '2 bedrooms · big parlour, kitchen, bathroom', light: 3, blurb: 'A spare bedroom, a dining table and a proper parlour.', rent: { iddo: 550000, gwagwalada: 650000 } },
  { id: 'duplex', name: 'Duplex', icon: '🏰', private: true, rooms: '2 floors · 2 bedrooms, study, balcony, guest toilet', light: 6, blurb: 'Upstairs, downstairs, a balcony and a security man. Your mates will talk.', rent: { iddo: 2200000, gwagwalada: 2500000 }, price: { iddo: 20000000, gwagwalada: 25000000 } },
];
export const houseById = (id) => HOUSES.find((h) => h.id === id);
export const isOffCampus = (s) => TOWNS.includes(s.residence);
export const houseType = (s) => (isOffCampus(s) ? s.house?.type || 'selfcon' : null);
export const houseName = (s) => houseById(houseType(s))?.name || null;
export const AGENT = 0.1, CAUTION = 0.2, RESALE = 0.9, INSPECT_FEE = 1000;
export const nepaFor = (area, type) => Math.round(NEPA_BILL[area] * houseById(type).light / 100) * 100;

// A new student off campus starts at the bottom: one room, a mattress and a plastic chair.
export function startHouse(s) {
  if (!isOffCampus(s)) return;
  s.house = { type: 'faceme', rent: RENT[s.residence], nepa: nepaFor(s.residence, 'faceme'), caution: 0 };
  s.rooms = { ...s.rooms, [s.residence]: { owned: [], wall: 'cream', layout: 'cosy', equipped: { bed: 'mattress', desk: null, seat: 'plasticchair' } } };
}
// Students who already lived off campus keep their old rent and get a self-contain.
export function settleHouse(s) {
  if (!isOffCampus(s)) { delete s.house; return false; }
  const h = s.house;
  if (h && houseById(h.type) && Number.isFinite(h.rent) && Number.isFinite(h.nepa)) { h.caution = Number(h.caution) || 0; return false; }
  s.house = { type: 'selfcon', rent: RENT[s.residence], nepa: NEPA_BILL[s.residence], caution: 0 };
  return true;
}

export const listings = (area) => HOUSES.filter((h) => h.rent[area]).map((h) => ({ ...h, area, amount: h.rent[area], buy: h.price?.[area] || null }));
// Everything you pay today to move, and what comes back from the place you leave.
export function moveQuote(s, area, type, buy = false) {
  const h = houseById(type), old = s.house, amount = buy ? h?.price?.[area] : h?.rent[area];
  if (!amount) return null;
  const same = s.residence === area && houseType(s) === type;
  const back = isOffCampus(s) && old ? old.caution || 0 : 0, sale = isOffCampus(s) && old?.owned ? Math.round(old.price * RESALE) : 0;
  // Staying put and buying the place you rent: only the price and the agent.
  const agent = Math.round(amount * (buy ? 0.05 : AGENT)), caution = buy ? 0 : Math.round(amount * CAUTION);
  return { area, type, buy, amount, agent, caution, back, sale, same, total: amount + agent + caution - back - sale };
}
export function takeHouse(s, area, type, buy = false) {
  const q = moveQuote(s, area, type, buy), h = houseById(type);
  if (!q) return { ok: false, msg: 'That house is not available.' };
  if (q.same && (!buy || s.house?.owned)) return { ok: false, msg: 'You already live there.' };
  if ((s.money || 0) < q.total) return { ok: false, msg: `You need ${naira(q.total)} in cash. You have ${naira(s.money)}.` };
  const room = ensureRoom(s), session = Math.floor((s.day - 1) / SESSION) + 1;
  s.money -= q.total;
  if (q.back) logTx(s, 'Caution deposit returned', q.back, 'bills');
  if (q.sale) logTx(s, 'Sold your house', q.sale, 'bills');
  logTx(s, buy ? `Bought a ${h.name}` : `Rent: ${h.name}`, -q.amount, 'bills');
  logTx(s, 'House agent', -q.agent, 'bills');
  if (q.caution) logTx(s, 'Caution deposit', -q.caution, 'bills');
  // Your things come with you.
  if (area !== s.residence) { s.rooms[area] = { ...room, equipped: { ...room.equipped } }; delete s.rooms[s.residence]; }
  s.residence = area;
  s.house = { type, rent: h.rent[area], nepa: nepaFor(area, type), caution: q.caution, ...(buy ? { owned: true, price: q.amount } : {}) };
  s.rent = { session, amount: buy ? 0 : q.amount, paid: true, due: (session - 1) * SESSION + 14, ...(buy ? { by: 'own' } : {}) };
  ensureRoom(s);
  return { ok: true, cost: q.total, msg: buy ? `The ${h.name} is yours! No more rent.` : `Welcome to your new ${h.name}. Rent is paid until this session ends.` };
}
// Back to a hostel bed on campus.
export function hostelQuote(s, id) {
  if (!HOSTEL_FEES[id] || !residenceAllowed(id, s.gender)) return null;
  const old = isOffCampus(s) ? s.house : null, back = old?.caution || 0, sale = old?.owned ? Math.round(old.price * RESALE) : 0;
  return { id, amount: HOSTEL_FEES[id], back, sale, total: HOSTEL_FEES[id] - back - sale };
}
export function takeHostel(s, id) {
  const q = hostelQuote(s, id);
  if (!q || s.residence === id) return { ok: false, msg: 'That hostel is not available to you.' };
  if ((s.money || 0) < q.total) return { ok: false, msg: `You need ${naira(q.total)} in cash. You have ${naira(s.money)}.` };
  const room = ensureRoom(s), old = s.residence;
  s.money -= q.total;
  if (q.back) logTx(s, 'Caution deposit returned', q.back, 'bills');
  if (q.sale) logTx(s, 'Sold your house', q.sale, 'bills');
  logTx(s, 'Hostel bed space', -q.amount, 'bills');
  s.rooms[id] = { ...room, equipped: { ...room.equipped } }; delete s.rooms[old];
  s.residence = id; delete s.house; delete s.rent; delete s.nepaBill;
  ensureRoom(s);
  return { ok: true, cost: q.total, msg: 'You have a bed space on campus. Your things are in your room.' };
}

// ---------- The agent's app ----------
export const quoteLines = (q) => [[q.buy ? 'Price' : 'Rent for this session', q.amount], ['Agent fee', q.agent], ['Caution deposit (comes back when you leave)', q.caution],
  ['Your old caution deposit', -q.back], ['Your old house, sold', -q.sale]].filter(([, n]) => n);
export function agentApp(s, head, esc, { area, areas, inspecting, hostels = [] }) {
  const type = houseType(s), names = Object.fromEntries(areas.map((a) => [a.id, a.name]));
  let h = head('House Agent');
  h += `<section class="ag-home"><small>You live in</small><b>${type ? `${houseById(type).icon} ${houseById(type).name}` : '🛏️ Campus hostel'}</b><span>${type ? `${names[s.residence]} · ${s.house?.owned ? 'You own it' : `${naira(s.house?.rent ?? RENT[s.residence])} a session`}` : 'Paid with your school fees'}</span></section>`;
  if (inspecting) {
    const q = moveQuote(s, inspecting.area, inspecting.type);
    h += `<section class="ag-look"><b>You are looking at a ${esc(houseById(inspecting.type).name)} in ${esc(names[inspecting.area])}</b><p>Walk around and check every room. Do you want it?</p>
      <button class="ag-main" data-agent="ask:${inspecting.area}:${inspecting.type}">Rent it · ${naira(q.total)} to move in</button><button data-agent="leave">No, take me back</button></section>`;
  }
  h += `<div class="ph-tabs ag-tabs">${areas.map((a) => `<button data-agent-area="${a.id}" class="${area === a.id ? 'on' : ''}" aria-pressed="${area === a.id}">${esc(a.id === 'gwagwalada' ? 'Gwags' : a.name)}</button>`).join('')}<button data-agent-area="campus" class="${area === 'campus' ? 'on' : ''}" aria-pressed="${area === 'campus'}">Campus</button></div>`;
  if (area === 'campus') {
    h += hostels.map((x) => { const q = hostelQuote(s, x.id), here = s.residence === x.id;
      return `<article class="ag-card"><header><i aria-hidden="true">🛏️</i><div><b>${esc(x.name)}</b><small>Bed space · shared bathrooms</small></div></header><p><strong>${naira(q.amount)}</strong> a session</p>${here ? '<em>You live here</em>' : `<div><button class="ag-main" data-agent="hostel:${x.id}">Move here</button></div>`}</article>`; }).join('');
    return h;
  }
  h += listings(area).map((x) => {
    const here = s.residence === area && type === x.id, q = moveQuote(s, area, x.id);
    return `<article class="ag-card"><header><i aria-hidden="true">${x.icon}</i><div><b>${esc(x.name)}</b><small>${esc(x.rooms)}</small></div></header><p>${esc(x.blurb)}</p>
      <p><strong>${naira(x.amount)}</strong> a session · NEPA about ${naira(nepaFor(area, x.id))} a semester</p>
      ${here && s.house?.owned ? '<em>Your own house</em>' : `<div>${here ? '<em>You live here</em>' : `<button data-agent="look:${area}:${x.id}">Inspect · ${naira(INSPECT_FEE)}</button><button class="ag-main" data-agent="ask:${area}:${x.id}">Rent · ${naira(q.total)}</button>`}${x.buy ? `<button data-agent="buy:${area}:${x.id}">Buy · ${naira(x.buy)}</button>` : ''}</div>`}</article>`;
  }).join('');
  return h + '<p class="ph-sub">Moving in costs one session’s rent, 10% for the agent and a 20% caution deposit you get back when you leave. Rent already paid on your old place is not returned. Your furniture moves with you.</p>';
}
