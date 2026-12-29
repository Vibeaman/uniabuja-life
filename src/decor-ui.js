// The panel under the room while you decorate: the chosen item, your storage and the shop.
import { NO, buyThing, describe, homeOpts, homePlan, moveTo, putAway, sellThing, shopList, stored, takeOut, tidy } from './decor.js';
import { THING_GROUPS } from './decor-catalog.js';
import { isYours } from './interior-plans.js';
import { FLOORS, WALL_COLOURS, canStyle, ensureRoom, floorIn, styleCost, styleKey, styleRooms, wallIn } from './rooms.js';

const HOUSE_NAMES = { sofa: 'Sofa', armchair: 'Armchair', coffeetable: 'Centre table', rug: 'Rug', tv: 'Old TV', plant: 'Plant', fan: 'Fan', shelf: 'Shelf', dtable: 'Dining table', fridge: 'Fridge', wardrobe: 'Wardrobe', filing: 'Cabinet', chair: 'Chair', readtable: 'Table', bucket: 'Bucket', drum: 'Water drum', seats: 'Bench' };
export function openDecor({ state, room3d, household, esc, money, toast, paid, onClose }) {
  const o = homeOpts(state, household), bar = document.createElement('section');
  let tab = 'mine', group = THING_GROUPS[0], sel = null, sure = false, open = true, every = false;
  const redraw = () => { room3d.setRoom(ensureRoom(state)); };
  const ok = room3d.decorate({
    onSelect(ref) { sel = ref; sure = false; paint(); },
    onMove(ref, spot) { const why = moveTo(ensureRoom(state), o, ref, spot); if (!why) redraw(); return why; },
  });
  if (!ok) return null;
  bar.id = 'decor-bar'; bar.setAttribute('aria-label', 'Decorate your home'); document.body.append(bar); document.body.classList.add('decorating');
  const styling = () => tab === 'w' || tab === 'f';
  const roomsOf = () => room3d.plan.floors.flatMap((f, fi) => f.rooms.filter(styling() ? canStyle : isYours).map((r) => ({ fi, rect: r.rect, name: r.name, key: styleKey(r, fi) })));
  const looking = (rooms = roomsOf(), v = room3d.decoView()) => rooms.find((r) => v && r.fi === v.floor && v.x > r.rect[0] && v.x < r.rect[2] && v.z > r.rect[1] && v.z < r.rect[3]);
  // The walls or floors you can choose for the room you are looking at, or for every room at once.
  function styleList(room) {
    const rooms = roomsOf(), at = looking(rooms) || rooms[0], keys = every ? rooms.map((r) => r.key) : at ? [at.key] : [], now = (k) => (tab === 'w' ? wallIn(room, k) : floorIn(room, k) || 'built');
    return `<div class="dc-list dc-styles">${(tab === 'w' ? WALL_COLOURS : FLOORS).map((x) => { const cost = styleCost(room, tab, x.id), on = keys.length && keys.every((k) => now(k) === x.id); return `<button data-dc="style:${x.id}" aria-pressed="${!!on}" ${state.money < cost ? 'disabled' : ''}><i aria-hidden="true" style="background:${x.look || x.color}"></i><b>${esc(x.name)}</b><span>${on ? 'In use' : cost ? money(cost) : x.price ? 'Yours' : 'Free'}</span></button>`; }).join('')}</div>`;
  }
  function paint() {
    const room = ensureRoom(state), keep = bar.querySelector('.dc-list')?.scrollLeft || 0; let h = '';
    if (sel) {
      const d = describe(state, sel, room3d.plan); if (!d) { sel = null; return paint(); }
      h = `<header><b>${d.icon} ${esc(HOUSE_NAMES[d.kind] || d.name)}</b><button data-dc="none" aria-label="Close this item">✕</button></header>
        <div class="dc-do"><button data-dc="turn">⟳ Turn</button>${sel === 'bed' ? '' : '<button data-dc="store">📦 Store</button>'}${d.sell ? `<button data-dc="sell" class="${sure ? 'sure' : ''}">${sure ? `Tap again: ${money(d.sell)}` : `Sell · ${money(d.sell)}`}</button>` : ''}</div>`;
    } else {
      const put = stored(state), rooms = roomsOf(), now = room3d.decoView();
      h = `<header><div class="dc-tabs"><button data-dc="tab:mine" aria-pressed="${tab === 'mine'}">Storage${put.length ? ` (${put.length})` : ''}</button><button data-dc="tab:shop" aria-pressed="${tab === 'shop'}">Shop</button><button data-dc="tab:w" aria-pressed="${tab === 'w'}">Walls</button><button data-dc="tab:f" aria-pressed="${tab === 'f'}">Floors</button></div><button data-dc="fold" aria-label="${open ? 'Hide' : 'Show'} the list" aria-expanded="${open}">${open ? '▾' : '▴'}</button><button class="dc-done" data-dc="done">✓ Finish</button></header>`;
      if (rooms.length > 1) h += `<div class="dc-chips">${styling() ? `<button data-dc="every" aria-pressed="${every}">Every room</button>` : ''}${rooms.map((r, i) => `<button data-dc="room:${i}" aria-pressed="${!(styling() && every) && now && r.fi === now.floor && now.x > r.rect[0] && now.x < r.rect[2] && now.z > r.rect[1] && now.z < r.rect[3]}">${esc(r.name.replace(/^Your /, '').replace(/^./, (c) => c.toUpperCase()))}</button>`).join('')}</div>`;
      if (open && styling()) h += styleList(room);
      if (open && tab === 'shop') h += `<div class="dc-chips">${THING_GROUPS.map((g) => `<button data-dc="group:${g}" aria-pressed="${g === group}">${g}</button>`).join('')}</div><div class="dc-list">${shopList(state, group).map((t) => `<button data-dc="buy:${t.id}" ${state.money < t.price ? 'disabled' : ''}><b><i aria-hidden="true">${t.icon}</i> ${esc(t.name)}</b><small>${esc(t.blurb || '')}</small><span>${money(t.price)}</span></button>`).join('')}</div>`;
      if (open && tab === 'mine') h += put.length ? `<div class="dc-list">${put.map((t) => `<article><b><i aria-hidden="true">${t.icon}</i> ${esc(t.name)}</b><button data-dc="out:${t.ref}">Place</button>${t.sell ? `<button data-dc="sellout:${t.ref}">Sell ${money(t.sell)}</button>` : ''}</article>`).join('')}</div>` : '<p>Nothing in storage. Tap an item in the room to turn, store or sell it, or open the Shop.</p>';
    }
    bar.innerHTML = h; room3d.decoTilt?.(tab === 'w' && !sel);
    if (!sel) room3d.decoSpace(innerWidth > innerHeight && innerHeight <= 540 ? 0 : bar.offsetHeight); // the room stays above the panel
    const list = bar.querySelector('.dc-list'); if (list) list.scrollLeft = keep;
  }
  function after(r) {
    if (!r.ok) return toast(r.msg, 'warn');
    if (r.cost) paid(`Home: ${r.label}`, -r.cost); if (r.earn) paid(`Sold: ${r.label}`, r.earn);
    sel = null; redraw(); if (r.ref) { const f = room3d.plan.floors.findIndex((x) => x.items.some((i) => i[6] === r.ref)), it = room3d.plan.floors[f]?.items.find((i) => i[6] === r.ref); if (it) { const v = room3d.decoView(), q = room3d.plan.floors[f].rooms.find((x) => isYours(x) && it[1] >= x.rect[0] && it[1] <= x.rect[2] && it[2] >= x.rect[1] && it[2] <= x.rect[3]); if (q && (f !== v.floor || Math.hypot(v.x - it[1], v.z - it[2]) > 3.6)) room3d.showRoom(f, q.rect); room3d.select(r.ref); } } else room3d.select(null);
    toast(r.msg, 'good'); paint();
  }
  bar.onclick = (e) => {
    const b = e.target.closest('[data-dc]'); if (!b) return; const [op, ...rest] = b.dataset.dc.split(':'), id = rest.join(':'), v = room3d.decoView(), near = v && { floor: v.floor, x: v.x, z: v.z };
    if (op !== 'sell') sure = false;
    if (op === 'done') return close();
    if (op === 'none') return room3d.select(null);
    if (op === 'turn') { room3d.turnItem(); return paint(); }
    if (op === 'store') return after(putAway(state, sel));
    if (op === 'sell') { if (!sure) { sure = true; return paint(); } sure = false; return after(sellThing(state, sel)); }
    if (op === 'sellout') return after(sellThing(state, id));
    if (op === 'out') return after(takeOut(state, id, o, near));
    if (op === 'buy') return after(buyThing(state, id, o, near));
    if (op === 'style') { const rooms = roomsOf(), at = looking(rooms) || rooms[0], r = styleRooms(state, tab, id, every ? rooms.map((q) => q.key) : [at.key]); if (!r.ok) return toast(r.msg, 'warn'); if (r.cost) paid(`Home: ${r.label}`, -r.cost); redraw(); toast(r.msg, 'good'); return paint(); }
    if (op === 'every') every = !every;
    if (op === 'tab') { tab = id; open = true; } if (op === 'group') group = id; if (op === 'fold') open = !open;
    if (op === 'room') { every = false; const r = roomsOf()[Number(id)]; room3d.showRoom(r.fi, r.rect); }
    paint();
  };
  function close(quiet = false) { bar.remove(); document.body.classList.remove('decorating'); if (!quiet) room3d.decorate(null); onClose?.(quiet); }
  paint();
  return { close, refresh: paint };
}
// Called when you come home: puts your things down after a move, and stores what no longer fits.
export function settleHome(state, household) {
  const room = ensureRoom(state), moved = room.unpack; if (!moved && !Object.keys(room.place).length) return '';
  const lost = tidy(room, homeOpts(state, household));
  return moved && Object.keys(room.things).length ? `Your things are unpacked${lost ? `, but ${lost} did not fit and went to storage` : ''}. Tap Decorate to arrange them.` : lost ? `${lost} item${lost === 1 ? '' : 's'} no longer fit and went to storage.` : '';
}
export { NO, homePlan };
