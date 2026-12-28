// Ludo with real players, on the phone. The board, dice and turns live on the campus server
// (server/campus/ludo.mjs); this draws them and sends what you tap.
import { LUDO_PATH } from './hostel-games.js';
import { canMove, FACES, HOME, SAFE } from '../server/campus/ludo-rules.mjs';

export const COLOURS = [['Red', '#dc2626'], ['Green', '#16a34a'], ['Blue', '#2563eb'], ['Yellow', '#e0a800']];
const LANE = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]], CORNER = [[3, 3], [12, 3], [12, 12], [3, 12]];
export const WHY = { away: '@ is not online right now.', busy: '@ is already at another table.', asked: 'You just asked @. Give them a moment.', slow: 'Too many invitations at once. Wait a little.', full: 'That table is full.', gone: 'That table has closed.', started: 'They have already started.', seated: 'You are already at a table.', few: 'You need at least two players.' };
// The board is turned so your corner is at the bottom left. Points are in squares, 0 to 15.
export function turned([x, y], me) { for (let q = (3 - me + 4) % 4; q > 0; q--) [x, y] = [15 - y, x]; return [x, y]; }
export function spotOf(seat, pos, i, n = 4) {
  if (pos < 0) { const [x, y] = CORNER[seat]; return n === 2 ? [x + (i ? .95 : -.95), y] : [x + (i % 2 ? .95 : -.95), y + (i > 1 ? .95 : -.95)]; }
  if (pos >= HOME) { const [, , dx, dy] = LANE[seat], side = (i - (n - 1) / 2) * .55; return [7.5 - dx * .95 + Math.abs(dy) * side, 7.5 - dy * .95 + Math.abs(dx) * side]; }
  if (pos > 50) { const [a, b, dx, dy] = LANE[seat]; return [a + dx * (pos - 51) + .5, b + dy * (pos - 51) + .5]; }
  const [x, y] = LUDO_PATH[(pos + seat * 13) % 52]; return [x + .5, y + .5];
}
// The squares a token passes on its way.
export const steps = (from, to) => (from < 0 ? [0] : Array.from({ length: to - from }, (_, k) => from + k + 1));

export function createLudo({ root, live, esc, signedIn, people, online, showing, open, toast, sfx = {}, won = () => {}, invited = () => {}, ask = (q) => Promise.resolve(confirm(q)) }) {
  let table = null, tables = [], tokens = 2, invites = [], note = '', shown = null, queue = [], moving = false, dueAt = 0, spin = 0, paid = '', nudged = '', rolling = false, asked = new Set();
  const me = () => (table ? table.who.findIndex((p) => p?.name === live.name) : -1), at = (n) => `@${esc(n)}`;
  const playing = () => table?.game && table.game.winner === null, mine = () => !!playing() && table.game.turn === me();
  const send = (what, more) => { if (!live.ludo(what, more)) { note = 'Not connected. Trying again…'; paint(); return false; } return true; };

  function hear(m) {
    if (m.t === 'ludo-open') { tables = m.tables; if (!table) paint(); return; }
    if (m.t === 'ludo-ask') { if (!invites.some((x) => x.id === m.id)) invites = [...invites, { id: m.id, from: m.from }].slice(-4); sfx.ask?.(); if (showing()) paint(); else invited(m.from, () => join(m.id), () => refuse(m.id)); return; }
    if (m.t === 'ludo-no') { note = `@${m.from} cannot play right now.`; asked.delete(m.from); return paint(); }
    if (m.t === 'ludo-face') return face(m.seat, m.face, m.name);
    if (m.t === 'ludo-back') { if (m.why && WHY[m.why]) { note = WHY[m.why].replace('@', '@' + (lastAsk || 'They')); if (m.do === 'ask') asked.delete(lastAsk); if (m.do === 'join') invites = []; if (showing()) paint(); else toast(note, 'warn'); } if (m.do === 'roll' && m.why) rolling = false; return; }
    if (m.t !== 'ludo') return;
    const was = table;
    if (!m.table) {
      table = null; queue = []; shown = null; asked.clear(); rolling = false;
      if (was && was.game && was.game.winner === null && !m.why && !leaving) note = 'That game has ended.'; leaving = false;
      if (m.why === 'quiet') { note = 'You were away too long, so you left the table.'; if (!showing()) toast(note, 'warn'); }
      if (showing()) { send('open'); paint(); } return;
    }
    invites = invites.filter((x) => x.id !== m.table.id); if (!was) note = '';
    if (m.table.news) news(m.table.news);
    // Moves are shown one after the other. Someone who was away goes straight to how the board is now.
    const fresh = !was || was.id !== m.table.id || !was.game || !m.table.game || was.round !== m.table.round || queue.length > 3 || !showing() || document.hidden;
    if (fresh) { queue = []; moving = false; settle(m.table); paint(); } else { queue.push(m.table); if (!moving) next(); }
  }
  let lastAsk = '', leaving = false, on = false, visit = 0;
  function news(n) { const [what, who] = n.split(':'); if (what === 'joined' && who !== live.name) { note = `@${who} sat down.`; asked.delete(who); sfx.join?.(); if (!showing()) toast(`🎲 @${who} joined your Ludo table. Tap to play.`, 'good', true); } if (what === 'left') { note = `@${who} left.`; } if (what === 'start') { note = ''; if (!showing()) toast('🎲 Your Ludo game has started. Tap to play.', 'good', true); } }
  function settle(t) {
    table = t; dueAt = performance.now() + (t.left || 0); shown = t.game ? structuredClone(t.game.tok) : null; rolling = false;
    if (t.game?.winner != null) { const key = t.id + ':' + t.round; if (paid !== key && me() >= 0) { paid = key; won(t.game.winner === me(), t.who.filter((p) => p && p.name !== live.name).map((p) => p.name)); } }
    else if (mine() && !showing()) { const key = t.id + t.round + ':' + t.seq; if (nudged !== key && !t.game.die) { nudged = key; toast('🎲 Your turn in Ludo. Tap to play.', 'good', true); } }
  }
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  async function next() {
    const t = queue.shift(); if (!t) { moving = false; return refresh(); }
    moving = true; const L = t.last || {}, hurry = queue.length > 1;
    if (L.moved && shown?.[L.seat]) {
      for (const p of steps(L.from, L.to)) { shown[L.seat][L.i] = p; place(); sfx.step?.(); await nap(hurry ? 50 : 130); if (!moving) return; }
      if (L.hit.length) { sfx.hit?.(); for (const [s, k] of L.hit) if (shown[s]) shown[s][k] = -1; place(); await nap(hurry ? 100 : 380); if (!moving) return; }
      if (L.to === HOME) sfx.home?.();
    } else if (L.die && t.game?.die) { spin = L.die; sfx.roll?.(); settle(t); refresh(); await nap(hurry ? 80 : 520); spin = 0; if (!moving) return; }
    const was = mine(); settle(t); refresh(); if (mine() && !was && !t.game.die) sfx.turn?.();
    next();
  }

  // ---------- Screens ----------
  const shell = (inner, back = 'games') => `<div class="ph-head"><button class="ph-back" data-app="${back}" aria-label="Back">‹</button><b>Ludo</b><small class="lo-live">${live.tables ? 'Real players' : 'Offline'}</small></div><section class="lo">${inner}<p class="lo-note" role="status">${esc(note)}</p></section>`;
  const pick = (n, now) => `<div class="lo-pick" role="group" aria-label="Length of the game">${[[2, 'Quick', '2 tokens each'], [4, 'Full', '4 tokens each']].map(([k, a, b]) => `<button data-ludo="tokens:${k}" aria-pressed="${now === k}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>`;
  function html() {
    if (!signedIn()) return shell('<div class="lo-card"><b>Play Ludo with real students</b><p>Sign in and pick a username first, so others can find you.</p><button class="lo-main" data-app="account">Sign in</button></div>');
    if (!table) {
      const list = tables.filter((t) => !invites.some((x) => x.id === t.id));
      return shell((invites.length ? invites.map((x) => `<div class="lo-card lo-ask"><b>🎲 ${at(x.from)} wants to play Ludo with you</b><div class="lo-two"><button class="lo-main" data-ludo="join:${esc(x.id)}">Join</button><button data-ludo="no:${esc(x.id)}">Not now</button></div></div>`).join('') : '') +
        `<div class="lo-card"><b>Start a table</b><p>2 to 4 players. Free to play, no money. The server rolls the dice, so it is fair for everyone.</p>${pick('', tokens)}<button class="lo-main" data-ludo="new" ${live.tables ? '' : 'disabled'}>${live.tables ? 'Start a table' : 'Connecting…'}</button></div>` +
        `<h3 class="ph-section">Tables you can join</h3>${list.length ? list.map((t) => `<button class="lo-row" data-ludo="join:${esc(t.id)}"><span><b>${at(t.host)}’s table</b><small>${t.n} of 4 seats taken · ${t.tokens === 4 ? 'Full game' : 'Quick game'}</small></span><em>Join</em></button>`).join('') : '<p class="ph-sub">No open tables right now. Start one and invite a friend.</p>'}`);
    }
    if (!table.game) {
      const host = table.host === live.name, seats = table.who.filter(Boolean), names = people().filter((n) => !seats.some((p) => p.name === n)).slice(0, 12);
      return shell(`<div class="lo-seats">${[0, 1, 2, 3].map((i) => { const p = seats[i]; return `<div class="lo-seat${p ? '' : ' free'}" style="--c:${COLOURS[seats.length === 2 && i === 1 ? 2 : i][1]}"><i></i><b>${p ? at(p.name) + (p.name === live.name ? ' (you)' : '') : 'Empty seat'}</b><small>${p ? (p.on ? (p.name === table.host ? 'Started the table' : 'Ready') : 'Away for a moment') : 'Waiting…'}</small></div>`; }).join('')}</div>` +
        (host ? pick('', table.tokens) + `<button class="lo-main" data-ludo="start" ${seats.length > 1 ? '' : 'disabled'}>${seats.length > 1 ? `Start with ${seats.length} players` : 'Waiting for one more player'}</button><label class="lo-open"><input type="checkbox" data-ludo-open ${table.open ? 'checked' : ''}><span>Anyone online can join<small>Turn off to play only with people you invite</small></span></label>` : `<p class="lo-wait">Waiting for ${at(table.host)} to start the game…</p>`) +
        (seats.length < 4 ? `<h3 class="ph-section">Invite players</h3><form class="lo-form" data-ludo-form><input aria-label="Username" placeholder="Type a username" autocomplete="off" autocapitalize="none" maxlength="20"><button>Invite</button></form>${names.map((n) => `<button class="lo-row" data-ludo="ask:${esc(n)}" ${asked.has(n) ? 'disabled' : ''}><span><b>${at(n)}</b><small>${online(n) ? '🟢 Online now' : 'Not online, or hidden'}</small></span><em>${asked.has(n) ? 'Asked' : 'Invite'}</em></button>`).join('')}` : '') +
        '<button class="lo-leave" data-ludo="leave">Leave the table</button>');
    }
    return shell(`<div class="lo-who"></div><div class="lo-board">${board()}</div><div class="lo-bar"></div><div class="lo-faces" role="group" aria-label="Send a reaction">${FACES.map((f, i) => `<button data-ludo="face:${i}">${f}</button>`).join('')}</div><button class="lo-leave" data-ludo="leave">Leave the game</button>`);
  }
  function board() {
    const s = Math.max(0, me()), q = (x, y, w, h, fill, more = '') => { const [a, b] = turned([x, y], s), [c, d] = turned([x + w, y + h], s); return `<rect x="${Math.min(a, c)}" y="${Math.min(b, d)}" width="${Math.abs(c - a)}" height="${Math.abs(d - b)}" fill="${fill}" ${more}/>`; };
    let h = '<rect width="15" height="15" rx=".5" fill="#fffdf6"/>';
    CORNER.forEach(([x, y], i) => { const on = !!table.who[i] || table.game.order.includes(i); h += q(x - 3, y - 3, 6, 6, COLOURS[i][1], `rx=".5" opacity="${on ? 1 : .35}"`) + q(x - 2, y - 2, 4, 4, '#fffdf6', 'rx=".9"'); });
    LUDO_PATH.forEach(([x, y], i) => { const start = i % 13 === 0, safe = SAFE.includes(i); h += q(x, y, 1, 1, start ? COLOURS[i / 13][1] : '#fffdf6', 'stroke="#cfc7b4" stroke-width=".04"'); if (safe) { const [cx, cy] = turned([x + .5, y + .5], s); h += `<path d="M0-.32.09-.11.32-.1.14.05.2.28 0 .15-.2.28-.14.05-.32-.1-.09-.11Z" transform="translate(${cx} ${cy})" fill="${start ? '#fff' : '#b9ae95'}" opacity=".9"/>`; } });
    LANE.forEach(([a, b, dx, dy], i) => { for (let k = 0; k < 5; k++) h += q(a + dx * k, b + dy * k, 1, 1, COLOURS[i][1], 'stroke="#fffdf6" stroke-width=".05"'); });
    [[[6, 6], [6, 9]], [[6, 6], [9, 6]], [[9, 6], [9, 9]], [[6, 9], [9, 9]]].forEach((e, i) => { h += `<polygon points="7.5,7.5 ${e.map((p) => turned(p, s).join()).join(' ')}" fill="${COLOURS[i][1]}" stroke="#fffdf6" stroke-width=".06"/>`; });
    for (const seat of table.game.order) (shown[seat] || []).forEach((_, i) => { h += `<g class="lo-tok" data-tok="${seat}:${i}"><circle class="lo-halo" r=".62"/><circle r=".42" fill="${COLOURS[seat][1]}" stroke="#fff" stroke-width=".12"/><circle r=".17" fill="#fff" opacity=".85"/><circle r=".8" fill="transparent"/></g>`; });
    return `<svg viewBox="-.15 -.15 15.3 15.3" role="group" aria-label="Ludo board. You are ${COLOURS[s][0].toLowerCase()}.">${h}</svg>`;
  }
  // Tokens where they are now, spread out when they share a square.
  function place() {
    const svg = root.querySelector('.lo-board svg'); if (!svg || !shown || !table?.game) return;
    const s = Math.max(0, me()), can = mine() && !moving && table.last?.die && table.game.die ? canMove(table.game) : [], pick = can.length && new Set(can.map((i) => table.game.tok[s][i])).size > 1, groups = new Map();
    for (const [seat, list] of Object.entries(shown)) list.forEach((pos, i) => { const [x, y] = turned(spotOf(+seat, pos, i, list.length), s), k = x.toFixed(1) + ',' + y.toFixed(1); (groups.get(k) || groups.set(k, []).get(k)).push([seat, i, x, y]); });
    for (const list of groups.values()) list.forEach(([seat, i, x, y], k) => {
      const o = svg.querySelector(`[data-tok="${seat}:${i}"]`); if (!o) return; const n = list.length, a = k * Math.PI * 2 / n + .6, r = n > 1 ? .2 : 0, on = pick && +seat === s && can.includes(i);
      o.style.transform = `translate(${(x + Math.cos(a) * r).toFixed(2)}px,${(y + Math.sin(a) * r).toFixed(2)}px) scale(${n > 1 ? .8 : 1})`; o.classList.toggle('can', !!on);
      if (on) { o.setAttribute('role', 'button'); o.setAttribute('tabindex', '0'); o.setAttribute('aria-label', `Move token ${i + 1}`); o.dataset.ludo = 'move:' + i; } else { o.removeAttribute('role'); o.removeAttribute('tabindex'); o.removeAttribute('aria-label'); delete o.dataset.ludo; }
    });
    for (const [k, c] of [[+(table.last?.seat ?? -1), 1]]) if (k >= 0 && c) svg.querySelectorAll(`[data-tok^="${k}:"]`).forEach((o) => svg.append(o)); // the one moving is on top
  }
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const die = (n) => `<svg class="lo-die${spin || rolling ? ' spin' : ''}" viewBox="-20 -20 40 40" role="img" aria-label="${n ? 'Die shows ' + n : 'Die'}"><rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fff" stroke="#d6cdb8"/>${(PIPS[n] || []).map(([x, y]) => `<circle cx="${x * 9}" cy="${y * 9}" r="3.6" fill="${n === 1 ? '#dc2626' : '#1f2937'}"/>`).join('')}</svg>`;
  function refresh() {
    if (!showing()) return;
    const who = root.querySelector('.lo-who'); if (!table?.game || !who) return paint();
    const g = table.game, s = me(), over = g.winner !== null, name = (i) => (i === s ? 'You' : '@' + (table.who[i]?.name || '…')), total = table.tokens;
    who.innerHTML = g.order.map((i) => `<div class="lo-p${!over && g.turn === i ? ' now' : ''}${g.winner === i ? ' won' : ''}" data-seat="${i}" style="--c:${COLOURS[i][1]}"><i></i><b>${esc(name(i))}</b><small>${table.who[i]?.on === false ? 'Away' : `${(shown?.[i] || []).filter((p) => p >= HOME).length}/${total} home`}</small><u><s></s></u></div>`).join('');
    const L = table.last || {}, n = g.die || L.die || 0, my = g.turn === s, can = my && g.die ? canMove(g) : [], choose = new Set(can.map((i) => g.tok[s][i])).size > 1;
    const line = over ? (g.winner === s ? '🏆 You won! Well played.' : `🏆 ${name(g.winner)} won this one.`) : spin || rolling ? 'Rolling…' : L.three ? 'Three sixes in a row! The turn passes.' : g.die && !can.length && my ? `You rolled ${g.die}. No move this time.` : my && choose ? `You rolled ${g.die}. Tap a token to move.` : my && g.die ? `You rolled ${g.die}.` : my ? 'Your turn!' : g.die ? `${name(g.turn)} rolled ${g.die}.` : `${name(g.turn)} is playing…`;
    root.querySelector('.lo-bar').innerHTML = `${die(spin || n)}<p aria-live="polite">${esc(line)}${L.hit?.length && !g.die && !over ? `<small>${esc(name(L.seat))} sent ${L.hit.map(([k]) => esc(name(k) === 'You' ? 'your' : name(k) + '’s')).filter((x, i, a) => a.indexOf(x) === i).join(' and ')} token home!</small>` : ''}</p>` +
      (over ? `<button class="lo-main" data-ludo="start" ${table.who.filter(Boolean).length > 1 ? '' : 'disabled'}>${table.who.filter(Boolean).length > 1 ? 'Play again' : 'Everyone left'}</button>` : `<button class="lo-main lo-roll" data-ludo="roll" ${my && !g.die && !rolling ? '' : 'disabled'}>Roll</button>`);
    place(); tick();
    const el = root.querySelector('.lo-note'); if (el) el.textContent = live.joined ? note : 'You lost the connection. Coming back…';
  }
  function tick() { const bar = root.querySelector('.lo-p.now s'); if (bar && table?.full) { const left = Math.max(0, dueAt - performance.now()); bar.style.width = Math.min(100, left / table.full * 100) + '%'; bar.classList.toggle('late', left < 6000); } }
  setInterval(() => { if (table?.game && showing()) tick(); }, 250);
  function paint() {
    if (!showing()) return; const y = root.scrollTop, box = root.querySelector('[data-ludo-form] input'), typed = box?.value, held = box && document.activeElement === box;
    root.innerHTML = html(); root.scrollTop = y; const again = root.querySelector('[data-ludo-form] input'); if (again && typed) again.value = typed; if (again && held) again.focus();
    if (table?.game) refresh();
  }
  function face(seat, f, who) { const p = root.querySelector(`.lo-p[data-seat="${seat}"]`); if (!showing()) return; if (!p) { note = `@${who} ${f}`; return paint(); } const b = document.createElement('span'); b.className = 'lo-face'; b.textContent = f; p.append(b); setTimeout(() => b.remove(), 2600); }

  function join(id) { note = ''; invites = invites.filter((x) => x.id !== id); if (send('join', { id })) open(); }
  function refuse(id) { invites = invites.filter((x) => x.id !== id); live.ludo('no', { id }); paint(); }
  function invite(name) {
    if (!table) { if (!send('new', { tokens, open: false })) return; } else if (table.game && table.game.winner === null) { note = 'Finish this game first.'; return paint(); }
    lastAsk = name; asked.add(name); note = `Asked @${name}. Waiting for an answer…`; setTimeout(() => { if (asked.delete(name)) paint(); }, 25000); live.ludo('ask', { to: name }); paint();
  }
  async function click(b) {
    const [what, v] = b.dataset.ludo.split(':');
    if (what === 'tokens') { tokens = +v; if (table) send('set', { tokens }); else paint(); }
    if (what === 'new') { note = ''; send('new', { tokens }); }
    if (what === 'join') join(v);
    if (what === 'no') refuse(v);
    if (what === 'ask') invite(v);
    if (what === 'start') { note = ''; send('start'); }
    if (what === 'roll' && mine() && !table.game.die && !rolling) { if (send('roll')) { rolling = true; refresh(); setTimeout(() => { if (rolling) { rolling = false; refresh(); } }, 4000); } }
    if (what === 'move' && mine()) send('move', { i: +v });
    if (what === 'face') live.ludo('face', { face: FACES[+v] });
    if (what === 'leave') { if (playing() && !await ask('Leave this game? The others will carry on without you.')) return; note = ''; leaving = true; send('leave'); }
  }
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-ludo]'); if (b && !b.disabled) click(b); });
  root.addEventListener('keydown', (e) => { const b = e.target.closest?.('[data-tok][data-ludo]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); click(b); } });
  root.addEventListener('change', (e) => { if (e.target.matches('[data-ludo-open]')) send('set', { open: e.target.checked }); });
  root.addEventListener('submit', (e) => { const f = e.target.closest('[data-ludo-form]'); if (!f) return; e.preventDefault(); const n = f.querySelector('input').value.trim().replace(/^@/, '').toLowerCase(); if (!/^[a-z][a-z0-9_]{2,19}$/.test(n)) { note = 'Usernames have 3 to 20 letters, numbers or underscores.'; return paint(); } if (n === live.name) { note = 'That is you.'; return paint(); } f.querySelector('input').value = ''; invite(n); });
  return { hear, html, invite, painted() { on = true; if (table?.game) { if (!moving) refresh(); else place(); } else if (!table) live.ludo('open'); }, get on() { return on; }, shut() { on = false; live.ludo('shut'); if (moving) { moving = false; const t = queue.at(-1); queue = []; if (t) settle(t); } }, linked() { if (live.joined && visit !== live.visit) { visit = live.visit; if (table && !live.seated) hear({ t: 'ludo', table: null }); if (on && !table) live.ludo('open'); } if (showing()) { if (table?.game && root.querySelector('.lo-who')) { if (!moving) refresh(); } else paint(); } }, get table() { return table; }, get waiting() { return invites.length || (mine() ? 1 : 0); } };
}
