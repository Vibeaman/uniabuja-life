// Living with real players. The host's house is shared: a guest gets their own bed in it, pays no rent, and
// their own place waits for them (`ownHome` on the save). The database decides who lives where; this keeps
// the student in step with it. Pure rules, no DOM or 3D.
import { statusText } from './away-sims.js';
import { houseById, isOffCampus, nepaFor } from './houses.js';
import { ensureRoom } from './rooms.js';
import { packSpots, readSpots } from './decor.js';

export const BEDS = { faceme: 1, selfcon: 1, mini: 1, flat: 2, duplex: 3 };
export const WHY_HOME = { unavailable: 'That player is not available.', no_house: 'They do not have a house off campus to share.', full: 'There is no free bed in that house.', gone: 'That invitation is no longer there.',
  has_home: 'They already live with someone. They have to leave there first.', has_guests: 'People live in that house. They have to move out first.', too_many: 'You have ten invitations waiting. Wait for some answers.', lost: 'Could not reach the server. Try again.' };
export const guestOf = (s) => s.house?.host || null;
// What I tell the server about my own house: {} when I have none, null while I live in someone else's.
export function myHome(s) {
  if (guestOf(s)) return null;
  if (!isOffCampus(s) || !s.house) return {};
  const mine = ensureRoom(s), { layout, wall, equipped } = mine, spots = packSpots(mine);
  return { area: s.residence, type: s.house.type, room: { layout, wall, equipped: Object.fromEntries(Object.entries(equipped).filter(([, v]) => v)), ...(spots ? { spots } : {}) } };
}
// Bring the student in line with the answer. Returns { moved: 'in' | 'out' | 'with', host } when their home changed.
export function applyHome(s, view) {
  const h = view?.home, guest = h && !h.mine && houseById(h.type) ? h : null, now = guestOf(s);
  if (guest) {
    const next = { type: guest.type, host: guest.host, slot: guest.slot || 1, rent: 0, nepa: 0, caution: 0, room: guest.room || {} };
    if (now === guest.host && s.residence === guest.area && s.house.type === guest.type && s.house.slot === next.slot) { s.house.room = next.room; return null; }
    if (!now) s.ownHome = { residence: s.residence, house: s.house || null, rent: s.rent || null, nepaBill: s.nepaBill || null };
    s.residence = guest.area; s.house = next; delete s.rent; delete s.nepaBill;
    return { moved: now === guest.host ? 'with' : 'in', host: guest.host };
  }
  if (!now) return null;
  const back = s.ownHome || { residence: 'giri', house: { type: 'faceme', rent: 45000, nepa: nepaFor('giri', 'faceme'), caution: 0 } };
  s.residence = back.residence; delete s.ownHome;
  for (const [k, v] of [['house', back.house], ['rent', back.rent], ['nepaBill', back.nepaBill]]) { if (v) s[k] = v; else delete s[k]; }
  ensureRoom(s);
  return { moved: 'out', host: now };
}
// The host's furniture, as the floor plan wants it.
export function sharedRoom(s) {
  const r = s.house?.room || {}, worn = Object.values(r.equipped || {}), t = { residence: s.residence, rooms: { [s.residence]: { layout: r.layout, wall: r.wall, owned: worn, equipped: { bed: 'mattress', desk: null, seat: null, ...r.equipped }, ...readSpots(r.spots) } } };
  return ensureRoom(t);
}
// The part of the household the floor plan needs: whose room it is and which bed is mine.
export function household(s, view) {
  const h = view?.home, host = guestOf(s);
  if (!h || !isOffCampus(s) || h.area !== s.residence || h.type !== s.house?.type || (host ? h.host !== host : !h.mine)) return host ? { slot: s.house.slot || 1, host, others: [0], id: null } : null;
  if (!view.mates.length) return null;
  return { id: h.id.replace(/-/g, ''), slot: h.slot || 0, host: h.host, others: view.mates.map((m) => m.slot), names: Object.fromEntries(view.mates.map((m) => [m.slot, m.name])) };
}

export function createHome({ call, self, changed = () => {}, now = Date.now }) {
  let view = null, off = false, busy = null, at = 0, owner = null;
  async function run(params) {
    const me = self(); if (!me || off) return { why: 'lost' };
    if (owner !== me.id) { owner = me.id; view = null; }
    try {
      const r = await call(params); if (self()?.id !== me.id) return { why: 'lost' };
      const old = view; at = now(); view = { home: r.home, mates: r.mates || [], asks: r.asks || [], sent: r.sent || [] }; changed(view, old); return r;
    } catch (e) { if (e?.missing) off = true; at = now() - 45000; return { why: 'lost' }; }
  }
  return {
    get view() { return view; }, get off() { return off; },
    sync(force = false) { if (busy || (!force && now() - at < 60000)) return busy || Promise.resolve(); const me = self(); if (!me) return Promise.resolve(); return (busy = run({ operation: 'sync', home: me.home }).finally(() => { busy = null; })); },
    async act(operation, username) { await busy; const me = self(); if (me && operation === 'invite') await run({ operation: 'sync', home: me.home }); return run({ operation, username }); },
    clear() { view = null; at = 0; owner = null; },
  };
}

// ---------- The Housing app ----------
export function homeApp(s, esc, { view, off, canUse, names, people = [] }) {
  if (off) return '';
  const host = guestOf(s), mine = isOffCampus(s) && !host, btn = (op, name, text, main) => `<button ${main ? 'class="ag-main" ' : ''}data-home="${op}:${esc(name)}">${text}</button>`;
  let h = '<h3 class="ph-section">Live with real players</h3>';
  if (!canUse) return h + '<section class="ag-card"><p>Sign in and choose a username to share a house with other players.</p><div><button class="ag-main" data-app="account">Sign in</button></div></section>';
  if (!view) return h + '<p class="ph-sub" role="status">Checking who lives with you…</p>';
  h += view.asks.map((a) => `<section class="ag-look"><b>@${esc(a.name)} ${a.kind === 'invited' ? 'wants you to move in' : 'wants to live with you'}</b><p>${a.kind === 'invited' ? `${esc(houseById(a.type)?.name || 'House')} in ${esc(names[a.area] || a.area)}. No rent to pay, and your own place waits for you.` : 'They get their own bed in your house.'}</p>
    ${btn('accept', a.name, a.kind === 'invited' ? 'Move in' : 'Let them move in', true)}${btn('decline', a.name, 'No, thank you')}</section>`).join('');
  const beds = view.home?.beds ?? BEDS[s.house?.type] ?? 0;
  if (view.mates.length) h += `<section class="ag-card"><b>${host ? `You live with @${esc(host)}` : 'Your roommates'}</b>${view.mates.map((m) => `<div class="hm-mate"><button class="rl-name" data-player="${esc(m.name)}">@${esc(m.name)}<small class="${m.on ? 'on' : ''}">${m.name === host ? 'House owner · ' : ''}${m.on == null ? 'Hidden' : statusText({ on: m.on, ago: m.ago || 0 })}</small></button>${mine ? btn('remove', m.name, 'Ask to leave') : ''}</div>`).join('')}${host ? `<div>${btn('leave', host, 'Move out, back to my own place')}</div>` : ''}</section>`;
  if (host) return h;
  if (mine) {
    const free = Math.max(0, beds - view.mates.length);
    if (free) {
      const known = people.filter((n) => !view.mates.some((m) => m.name === n) && !view.sent.some((x) => x.name === n) && !view.asks.some((x) => x.name === n)).slice(0, 5);
      h += `<section class="ag-card"><b>${free} free bed${free === 1 ? '' : 's'}</b><p>Invite anyone, male or female. Everybody gets their own bed.</p>${known.length ? `<div>${known.map((n) => btn('invite', n, '@' + esc(n))).join('')}</div>` : ''}
        <form class="message-form" data-home-form="invite"><input aria-label="Player username" placeholder="Invite @username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required><button>Invite</button></form></section>`;
    } else h += '<p class="ph-sub">Every bed is taken. A bigger house has room for more: a flat takes 2 roommates and a duplex takes 3.</p>';
  } else h += '<p class="ph-sub">You live in a campus hostel. To have real roommates, rent a house in House Agent, or ask a player who has one.</p>';
  if (!view.mates.length) h += '<section class="ag-card"><b>Move in with a friend</b><p>Ask a player who has a house off campus. You pay no rent there.</p><form class="message-form" data-home-form="ask"><input aria-label="Player username" placeholder="Ask @username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required><button>Ask</button></form></section>';
  if (view.sent.length) h += `<section class="ag-card"><b>Waiting for an answer</b>${view.sent.map((x) => `<div class="hm-mate"><span>@${esc(x.name)}<small>${x.kind === 'invited' ? 'Invited' : 'You asked to move in'}</small></span>${btn('decline', x.name, 'Cancel')}</div>`).join('')}</section>`;
  return h;
}
