// Real players dating. The database decides who may take part (18 or older, switched on) and who is together;
// this keeps the student in step and draws the Dating app. Pure rules, no DOM or 3D.
export const GIFTS = [['flowers', '💐', 'Flowers', 3000, 8], ['chocolate', '🍫', 'Chocolate', 1500, 6], ['food', '🥡', 'Food pack', 2500, 7], ['perfume', '🧴', 'Perfume', 15000, 14]];
export const SPOTS = [['cafe', '🍛', 'Dinner at the cafeteria', 2500, 14], ['movie', '🎬', 'SUG movie night', 1500, 14], ['shawarma', '🌯', 'Shawarma in Gwagwalada', 4000, 18], ['view', '🌄', 'Sunset view at Zuma Rock', 8000, 24]];
export const WHY_LOVE = { unavailable: 'That player cannot be asked out. They may not have dating switched on.', closed: 'Switch dating on first, in the Dating app.', single: 'You are not dating anyone right now.', today: 'You already did that today. Try again tomorrow.',
  waiting: 'They already asked you on a date. Answer that one first.', gone: 'That is no longer there.', taken: 'You are already dating someone.', they_taken: 'They are already dating someone.', too_many: 'You are waiting for five answers. Give them time.', later: 'They said no. Respect that, and leave it for now.', lost: 'Could not reach the server. Try again.' };
export const stage = (p) => (p >= 100 ? 'Power couple' : p >= 40 ? 'Campus sweethearts' : p >= 15 ? 'Going steady' : 'New couple');
const gift = (id) => GIFTS.find((g) => g[0] === id), spot = (id) => SPOTS.find((g) => g[0] === id), cash = (n) => '₦' + n.toLocaleString('en-NG');
const cheer = (s, n) => { s.fun = Math.min(100, (s.fun ?? 60) + n); };
// Pays, and says what it was for. A date is split: each person pays their own half.
export const half = (id) => Math.round(spot(id)[3] / 2);
export function payGift(s, id) { const g = gift(id); s.money -= g[3]; cheer(s, 3); return { cost: g[3], label: `${g[2]} for @${s.realLove}` }; }
export function wentOut(s, id, who) { const g = spot(id), cost = Math.min(Math.max(0, s.money), half(id)); s.money -= cost; cheer(s, g[4]); return { cost, label: `Date with @${who}` }; }
// Brings the student in line with an answer. Returns the news to tell them, each note once only.
export function applyLove(s, view) {
  const out = []; s.loveSeen = s.loveSeen || 0;
  if (view.with) s.realLove = view.with.name; else delete s.realLove;
  for (const n of view.notes || []) {
    if (n.id <= s.loveSeen) continue;
    s.loveSeen = n.id;
    if (n.kind === 'yes') out.push({ msg: `❤️ @${n.who} said yes! You are dating now.`, kind: 'good' });
    else if (n.kind === 'ended') out.push({ msg: `@${n.who} ended the relationship. Take care of yourself.`, kind: 'warn' });
    else if (n.kind === 'gift' && gift(n.item)) { const g = gift(n.item); cheer(s, g[4]); if (n.item === 'food') s.hunger = Math.min(100, (s.hunger ?? 60) + 20); out.push({ msg: `${g[1]} @${n.who} sent you a gift: ${g[2].toLowerCase()}!`, kind: 'good' }); }
    else if (n.kind === 'went' && spot(n.item)) { const g = spot(n.item), pay = wentOut(s, n.item, n.who); out.push({ msg: `${g[1]} You and @${n.who} went out: ${g[2]}.`, kind: 'good', pay }); }
  }
  return out;
}

export function createLove({ call, self, changed = () => {}, now = Date.now }) {
  let view = null, off = false, busy = null, at = 0, owner = null;
  async function run(params) {
    const me = self(); if (!me || off) return { why: 'lost' };
    if (owner !== me.id) { owner = me.id; view = null; }
    try {
      const r = await call({ ...params, seen: me.seen }); if (self()?.id !== me.id) return { why: 'lost' };
      const old = view; at = now(); view = { me: r.me, with: r.with || null, asks: r.asks || [], sent: r.sent || [], notes: r.notes || [], gifted: !!r.gifted, dated: !!r.dated }; changed(view, old); return r;
    } catch (e) { if (e?.missing) off = true; at = now() - 45000; return { why: 'lost' }; }
  }
  return {
    get view() { return view; }, get off() { return off; },
    // Someone who has not switched dating on is only checked now and then.
    sync(force = false) { if (busy || (!force && now() - at < (view && view.me !== 'open' ? 600000 : 60000))) return busy || Promise.resolve(); return (busy = run({ operation: 'sync' }).finally(() => { busy = null; })); },
    async act(operation, more = {}) { await busy; return run({ operation, ...more }); },
  };
}

// ---------- The Dating app ----------
export function loveApp(s, esc, head, { view, off, canUse, on = () => null }) {
  const btn = (op, text, main, dis) => `<button ${main ? 'class="ag-main" ' : ''}data-love="${esc(op)}"${dis ? ' disabled' : ''}>${text}</button>`;
  let h = head('Dating');
  if (off) return h + '<p class="ph-sub">Dating is not open yet. Check back soon.</p>';
  if (!canUse) return h + '<section class="ag-card"><p>Sign in and choose a username to date other players.</p><div><button class="ag-main" data-app="account">Sign in</button></div></section>';
  if (!view) return h + '<p class="ph-sub" role="status">Loading…</p>';
  if (view.me === 'under') return h + '<section class="ag-card"><b>Dating is for players 18 and older</b><p>You can still make friends, chat and live with roommates.</p></section>';
  if (view.me === 'new') return h + `<section class="ag-card"><b>Are you 18 or older?</b><p>This is about you, the real person playing, not your student. You can only answer once.</p><div>${btn('open:yes', 'Yes, I am 18 or older')}${btn('open:no', 'No, I am under 18')}</div></section>
    <p class="ph-sub">If you are 18 or older, other adult players can ask you out in the game. You can switch it off at any time.</p>`;
  if (view.me === 'closed') return h + `<section class="ag-card"><b>Dating is off</b><p>Nobody can ask you out.</p><div>${btn('open:yes', 'Switch dating on', true)}</div></section>`;
  const w = view.with;
  if (w) {
    const n = esc(w.name), d = w.date && spot(w.date.spot);
    h += `<section class="ag-look"><b>❤️ You and <button class="rl-name lv-name" data-player="${n}">@${n}</button></b><p>${stage(w.points)} · ${w.points} love point${w.points === 1 ? '' : 's'} · ${w.days ? `${w.days} day${w.days === 1 ? '' : 's'} together` : 'together since today'}</p></section>`;
    if (d) h += w.date.mine ? `<section class="ag-card"><b>${d[1]} You asked @${n} out</b><p>${d[2]}. Waiting for their answer.</p><div>${btn('nogo', 'Cancel the date')}</div></section>`
      : `<section class="ag-look"><b>${d[1]} @${n} wants to take you out</b><p>${d[2]}. You each pay ${cash(half(d[0]))}.</p>${btn('go', 'Let’s go', true, s.money < half(d[0]))}${btn('nogo', 'Not this time')}</section>`;
    else h += `<section class="ag-card"><b>Go on a date</b><p>${view.dated ? 'You already went out today. Plan another one tomorrow.' : 'Pick a place. You each pay half.'}</p>${view.dated ? '' : `<div>${SPOTS.map(([id, i, t, c]) => btn('date:' + id, `${i} ${t} · ${cash(c / 2)} each`, false, s.money < c / 2)).join('')}</div>`}</section>`;
    h += `<section class="ag-card"><b>Send a gift</b><p>${view.gifted ? 'You sent a gift today ✓' : 'One gift a day.'}</p>${view.gifted ? '' : `<div>${GIFTS.map(([id, i, t, c]) => btn('gift:' + id, `${i} ${t} · ${cash(c)}`, false, s.money < c)).join('')}</div>`}</section>
      <section class="ag-card"><div>${btn('end', 'End the relationship')}</div></section>`;
  } else {
    h += view.asks.map((n) => `<section class="ag-look"><b>💌 @${esc(n)} wants to date you</b><p>Say yes only if you want to. You can end it at any time.</p>${btn('accept:' + n, 'Yes', true)}${btn('decline:' + n, 'No, thank you')}<button data-player="${esc(n)}">Chat first</button></section>`).join('');
    h += '<section class="ag-card"><b>Ask someone out</b><p>They must have dating switched on too.</p><form class="message-form" data-love-form><input aria-label="Player username" placeholder="Ask @username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required><button>Ask</button></form></section>';
    if (view.sent.length) h += `<section class="ag-card"><b>Waiting for an answer</b>${view.sent.map((n) => `<div class="hm-mate"><span>@${esc(n)}</span>${btn('cancel:' + n, 'Cancel')}</div>`).join('')}</section>`;
  }
  return h + `<p class="ph-sub">This is only a game. Never send real money, private pictures or your address. If anyone makes you uncomfortable, open their name and tap Block or report. Other players here can see who you are dating.</p><div class="ph-chips">${btn('close', 'Switch dating off')}</div>`;
}
