// What the owner's page shows. Everything here may have been typed by a player, so every word goes through esc.
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (n) => Number(n) || 0;
export const cash = (n) => '₦' + num(n).toLocaleString('en-NG');
export const shortCash = (n) => { n = num(n); for (const [v, u] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M']]) if (n >= v) return `₦${+(n / v).toFixed(2)}${u}`; return cash(n); };
export const MAX_GIFT = 1e12;
// "5m", "2.5 billion", "₦40,000" or "750000": the whole amount, or 0 when it cannot be read.
export function readAmount(raw) {
  const m = String(raw).toLowerCase().replace(/[₦,\s]/g, '').match(/^(\d+(?:\.\d+)?)(k|thousand|m|million|b|billion|t|trillion)?$/);
  if (!m) return 0;
  const n = +(+m[1] * ({ k: 1e3, t: m[2] === 'thousand' ? 1e3 : 1e12, m: 1e6, b: 1e9 }[m[2]?.[0]] || 1)).toFixed(4);
  return Number.isSafeInteger(n) && n >= 1 && n <= MAX_GIFT ? n : 0;
}
export function played(sec) { const m = Math.round(num(sec) / 60), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : m ? `${m}m` : num(sec) ? 'under 1m' : '0m'; }
export function ago(at, now) {
  if (!at) return 'never';
  const m = Math.floor((now - new Date(at)) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : m < 2880 ? 'yesterday' : `${Math.floor(m / 1440)} days ago`;
}
const date = (at) => (at ? new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' }) : '');
const lastOn = (p) => (!p.seen ? p.saved : !p.saved || p.seen > p.saved ? p.seen : p.saved);
export const worthNow = (p) => p.worth ?? (p.about?.m === undefined ? null : num(p.about.m) + num(p.about.s));
const who = (p) => p.about?.n || (p.label || '').split(' · ')[0] || '';
const open = (name, html = '@' + esc(name)) => `<button class="name" data-player="${esc(name)}">${html}</button>`;

// The game checks in once a minute, so anything within 75 seconds is someone who is there right now.
export const here = (p, now) => p.online && now - new Date(p.seen) < 75000;

export const SPANS = { today: 'Today', week: '7 days', total: 'All time' };
export const SORTS = {
  seen: ['Last on', (a, b) => b.online - a.online || new Date(lastOn(b) || 0) - new Date(lastOn(a) || 0)], rich: ['Richest', (a, b) => (worthNow(b) ?? -1) - (worthNow(a) ?? -1)],
  time: ['Most time played', (a, b) => b.total - a.total], fresh: ['Newest', (a, b) => new Date(b.joined) - new Date(a.joined)],
};
// Do new players come back? Only players whose day is already over are counted, so early on there is nothing to say.
const BACK = { 1: 'Came back the next day', 3: 'Still playing after 3 days', 7: 'Still playing after 7 days' };
const share = (back, of) => (num(of) ? Math.round((num(back) / num(of)) * 100) + '%' : '–');
export function returning(r) {
  if (!r?.after) return '';
  const day = (d) => esc(new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  return `<section><h2>Do new players come back?</h2><dl class="facts back">${r.after.map((x) => `<div><dt>${BACK[num(x.days)] || ''}</dt><dd>${share(x.back, x.of)}<small>${num(x.of) ? `${num(x.back)} of ${num(x.of)} players` : 'Not enough days yet'}</small></dd></div>`).join('')}</dl>
  ${r.joined?.length ? `<table><thead><tr><th>Joined</th><th>Players</th><th>Next day</th><th>3 days</th><th>7 days</th></tr></thead><tbody>${r.joined.map((g) => `<tr><td>${day(g.day)}</td><td>${num(g.players)}</td>${[1, 3, 7].map((n) => `<td>${g.after?.[n] === undefined ? '–' : share(g.after[n], g.players)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
  <p class="hint">A dash means that day has not finished yet, or play time was not being counted then. Counting began on 28 December.</p></section>`;
}
export const mostOnline = (players, span) => players.filter((p) => p[span] > 0).sort((a, b) => b[span] - a[span]);

function overview(d, ui, now) {
  const on = d.players.filter((p) => p.online), c = d.counts, top = mostOnline(d.players, ui.span).slice(0, 10), most = top[0]?.[ui.span] || 1;
  const fact = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`;
  return `<section><h2>Online now</h2>${on.length ? `<ul class="rows">${on.map((p) => `<li>${open(p.username, `<b>@${esc(p.username)}</b><small>${esc([who(p), p.about?.p].filter(Boolean).join(', '))}</small>`)}<em class="${here(p, now) ? 'here' : ''}">${here(p, now) ? 'Active now' : `Last seen ${ago(p.seen, now)}`}<small>${p.today >= 60 ? `${played(p.today)} today` : 'Just joined'}</small></em></li>`).join('')}</ul>` : '<p class="none">Nobody is playing right now. Players show here within a minute of opening the game.</p>'}</section>
  <section><h2>Most online</h2><div class="pick" role="group" aria-label="Time">${Object.entries(SPANS).map(([k, t]) => `<button data-span="${k}" aria-pressed="${k === ui.span}">${t}</button>`).join('')}</div>
  ${top.length ? `<ol class="rows time">${top.map((p, i) => `<li><i>${i + 1}</i>${open(p.username, `<b>@${esc(p.username)}</b><span class="bar"><span style="width:${Math.max(2, Math.round((p[ui.span] / most) * 100))}%"></span></span>`)}<em>${played(p[ui.span])}</em></li>`).join('')}</ol>` : '<p class="none">No playing time counted yet. Counting began when this page was switched on.</p>'}</section>
  <section><h2>The numbers</h2><dl class="facts">${fact(num(c.players).toLocaleString('en-NG'), 'Players')}${fact(num(c.played_today), 'Played today')}${fact(num(c.new_today), 'New today')}${fact(num(c.new_week), 'New in 7 days')}${fact(num(c.saved), 'Created a student')}${fact(shortCash(c.worth), 'Money in the game')}</dl></section>
  ${returning(d.returns)}
  <section><h2>Day by day</h2>${d.days.length ? `<table><thead><tr><th>Day</th><th>Players</th><th>Time played</th></tr></thead><tbody>${d.days.map((x) => `<tr><td>${esc(new Date(x.day + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}</td><td>${num(x.players)}</td><td>${played(x.seconds)}</td></tr>`).join('')}</tbody></table>` : '<p class="none">The first day will show here once someone plays.</p>'}</section>`;
}
export function playerRows(d, ui, now) {
  const q = ui.find.trim().toLowerCase().replace(/^@/, '');
  const list = d.players.filter((p) => !q || p.username.includes(q) || who(p).toLowerCase().includes(q)).sort(SORTS[ui.sort][1]);
  if (!list.length) return `<p class="none">No player matches “${esc(ui.find)}”.</p>`;
  return `<ul class="rows">${list.map((p) => `<li>${open(p.username, `<b>@${esc(p.username)}${p.online ? ' <span class="on">online</span>' : ''}</b><small>${esc([who(p), ui.sort === 'fresh' ? 'joined ' + ago(p.joined, now) : p.online ? p.about?.p : 'on ' + ago(lastOn(p), now)].filter(Boolean).join(', '))}</small>`)}<em>${ui.sort === 'time' ? played(p.total) : worthNow(p) === null ? '' : shortCash(worthNow(p))}</em></li>`).join('')}</ul>`;
}
const players = (d, ui, now) => `<section><h2>Players</h2><div class="find"><label>Find a player<input id="find" type="search" autocomplete="off" autocapitalize="none" value="${esc(ui.find)}" placeholder="Username or student name" /></label><label>Order<select id="sort">${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}"${k === ui.sort ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><div id="found">${playerRows(d, ui, now)}</div></section>`;
// Money that somebody paid for looks like any other gift, so the list says which ones they are.
const bought = (d, id) => { const o = d.payments?.list.find((x) => x.gift === id); return o ? `. Bought with ${cash(o.naira)} real money: only take it back if you refund them` : ''; };
const PAID = { paid: (o) => (o.gone ? 'Paid. The game money was taken back' : o.collected ? 'Paid. Collected in the game' : 'Paid. Not collected yet'), waiting: () => 'Not paid yet', wrong: () => 'Paid the wrong amount, so no game money was given. Check it in Paystack' };
const payRow = (o, t = `<b>${cash(o.naira)} from ${o.who ? '@' + esc(o.who) : 'a deleted player'}</b><small>${date(o.at)}. ${PAID[o.status]?.(o) || ''}${o.status === 'wrong' ? '' : `. ${cash(o.cash)} game money`}</small>`) => (o.who ? open(o.who, t) : `<div>${t}</div>`);
export function payments(d) {
  const p = d.payments, fact = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`;
  if (!p) return '<section><h2>Payments</h2><p class="none">Payments have not been added to the database yet.</p></section>';
  const rows = (list, none) => (list.length ? `<ul class="rows">${list.map((o) => `<li>${payRow(o)}</li>`).join('')}</ul>` : `<p class="none">${none}</p>`), waiting = p.list.filter((o) => o.status === 'waiting');
  return `<section><h2>Real money</h2><dl class="facts money">${fact(cash(p.today), 'Today')}${fact(cash(p.week), '7 days')}${fact(cash(p.total), 'All time')}${fact(num(p.paid).toLocaleString('en-NG'), 'Payments')}${fact(num(p.buyers).toLocaleString('en-NG'), 'Players who paid')}</dl>
  <p class="hint">${p.open ? 'The shop is open.' : 'The shop is closed.'} These amounts are before Paystack takes its fee. Refunds are done in Paystack and are not taken off here.</p></section>
  <section><h2>Payments</h2>${rows(p.list.filter((o) => o.status !== 'waiting'), 'Nobody has paid yet.')}</section>
  ${waiting.length ? `<section><h2>Started but not paid</h2><p class="hint">They opened the payment page. Most of these people just changed their mind. The list clears after two days.</p>${rows(waiting)}</section>` : ''}`;
}
const gifts = (d) => `<section><h2>Gifts and cash sent</h2><p class="hint">To give someone money, open their name under Players. You can take back a gift until they collect it.</p>${d.gifts.length ? `<ul class="rows">${d.gifts.map((g) => `<li>${open(g.to, `<b>${cash(g.amount)} to @${esc(g.to)}</b><small>${g.player ? `from @${esc(g.from || 'a deleted player')}, ` : ''}${date(g.given)}. ${g.collected ? 'Collected' : 'Waiting for them'}${bought(d, g.id)}${g.note ? `. “${esc(g.note)}”` : ''}</small>`)}${!g.collected && !g.player ? `<button class="quiet" data-cancel="${esc(g.id)}">Take back</button>` : ''}</li>`).join('')}</ul>` : '<p class="none">No gifts yet.</p>'}</section>`;
const WHY = { harassment: 'Harassment', sexual: 'Sexual messages', scam: 'Scam', other: 'Something else' };
const reports = (d) => `<section><h2>Reports</h2>${d.reports.length ? d.reports.map((r) => `<article><p><b>${esc(WHY[r.reason] || r.reason)}</b> by ${r.about ? open(r.about) : 'a deleted player'}</p><p class="hint">Reported by @${esc(r.by || 'a deleted player')}, ${date(r.at)}</p>${r.messages ? `<details><summary>Read the messages</summary><pre>${esc(r.messages)}</pre></details>` : ''}</article>`).join('') : '<p class="none">Nobody has been reported.</p>'}</section>`;

export const waitFor = (sec) => { const m = Math.max(1, Math.ceil(num(sec) / 60)); return m < 60 ? `${m} minute${m === 1 ? '' : 's'}` : `${Math.ceil(m / 60)} hour${m <= 60 ? '' : 's'}`; };
// What to say when the code did not open the page.
export const refusal = (r) => (r?.why === 'shut' ? `Too many wrong codes. Try again in ${waitFor(r.wait)}.` : r?.why === 'no_code' ? 'No code has been chosen yet.' : `Wrong code. ${num(r?.left)} ${num(r?.left) === 1 ? 'try' : 'tries'} left before it locks.`);
export const doorView = (msg = '') => `<form id="door" class="wait" novalidate><h1>Game admin</h1><p>Only for the person who runs UniAbuja Life, the game. Players never need a code. <a href="/">Play the game</a></p><label>Admin code<input id="code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" /></label><p id="door-said" role="alert">${esc(msg)}</p><button class="go">Open</button></form>`;
const ROOM = (r) => (r === 'all' ? 'All campus' : r === 'gist' ? 'Campus Gist' : r.slice(2) + ' class');
export const MUTES = [[1, '1 day'], [7, '7 days'], [30, '30 days']];
export const muteRow = (t, name) => { const until = t?.muted?.[name]; return `<h3>Chat and gist</h3><p class="hint">${until ? `They cannot post until ${date(until)}.` : 'They can post.'}</p><div class="pick">${until ? `<button class="quiet" data-mute="0">Let them post again</button>` : MUTES.map(([d, l]) => `<button class="quiet" data-mute="${d}">Stop for ${l}</button>`).join('')}</div>`; };
const inRoom = (p) => (p.room.startsWith('g:') ? `Group “${p.group || 'closed'}”` : ROOM(p.room));
export function posts(d) {
  const t = d.talk; if (!t) return '<section><h2>Posts</h2><p class="none">Real chat has not been added to the database yet.</p></section>';
  return `<section><h2>Posts</h2><p class="hint">What players say in the class chats and on Campus Gist. Reported ones come first. Three reports take a post down until you decide. Private groups show here only when someone in them reports a message.</p>${t.posts.length ? t.posts.map((p) => `<article><p>${open(p.who)} <span class="hint">${esc(inRoom(p))}${p.on ? ', comment' : ''}, ${date(p.at)}</span></p><p class="said">${esc(p.text)}</p>${p.flags || p.hidden ? `<p class="flag">${[p.flags ? `${num(p.flags)} report${num(p.flags) === 1 ? '' : 's'}` : '', p.hidden ? 'Taken down' : ''].filter(Boolean).join('. ')}</p>` : ''}<button class="quiet" data-post="${p.hidden ? 'show' : 'hide'}" data-id="${num(p.id)}">${p.hidden ? 'Put it back' : 'Take it down'}</button></article>`).join('') : '<p class="none">Nobody has posted yet.</p>'}</section>`;
}
export const TABS = { overview: ['Overview', overview], payments: ['Payments', payments], players: ['Players', players], posts: ['Posts', posts], gifts: ['Gifts', gifts], reports: ['Reports', reports] };
export function adminView(d, ui, now = Date.parse(d.at) || Date.now()) { // the server's clock, not this phone's
  const n = num(d.counts.online);
  return `<header><div><h1>${n}<span>${n === 1 ? 'player' : 'players'} online now</span></h1><p id="fresh">${ui.stale ? 'No connection. Showing the last numbers' : 'Updated'} ${date(d.at)}</p></div><button id="lock">Lock</button></header>
  <nav aria-label="Admin">${Object.entries(TABS).map(([k, [t]]) => `<button data-tab="${k}"${k === ui.tab ? ' aria-current="page"' : ''}>${t}${k === 'reports' && d.reports.length ? ` (${d.reports.length})` : k === 'posts' && d.talk?.posts.some((p) => p.hidden === 'reports') ? ` (${d.talk.posts.filter((p) => p.hidden === 'reports').length})` : ''}</button>`).join('')}</nav><main>${TABS[ui.tab][1](d, ui, now)}</main>`;
}
export function playerView(p, now = Date.now(), talk = null) {
  const a = p.about || {}, row = (t, v) => (v === '' || v === undefined || v === null ? '' : `<div><dt>${t}</dt><dd>${v}</dd></div>`), known = a.m !== undefined;
  return `<div class="top"><h2>@${esc(p.username)}</h2><button class="quiet" data-close>Close</button></div>
  <p class="hint">${p.online ? `<span class="on">${here(p, now) ? 'active now' : `last seen ${ago(p.seen, now)}`}</span> ${esc(a.p)}` : `Last on ${ago(lastOn(p), now)}`}</p>
  <form id="gift" novalidate><h3>Give money</h3><label>Amount<input id="amount" inputmode="text" autocomplete="off" autocapitalize="none" placeholder="5m or 40,000" /></label><p id="reads" class="hint" aria-live="polite">You can write 500k, 5m or 2b.</p>
  <label>Message (you can leave it empty)<input id="note" maxlength="120" autocomplete="off" placeholder="Well done!" /></label><p id="gift-said" role="alert"></p><button id="give">Continue</button></form>
  <h3>Their student</h3><dl class="info">${row('Name', esc(who(p)))}${known ? row('Studies', esc([a.d, a.l ? a.l + ' Level' : ''].filter(Boolean).join(', '))) + row('Faculty', esc(a.f)) + row('Day', num(a.y)) + row('Cash', cash(a.m)) + row('Savings', cash(a.s)) : ''}${row('Total worth', p.worth === null || p.worth === undefined ? '' : cash(p.worth))}${row('Gifts collected', p.gifted ? cash(p.gifted) : '')}</dl>
  ${known ? '' : `<p class="hint">${p.label ? 'Their course, level and cash show here the next time they play.' : 'They have not saved a student yet.'}</p>`}
  <h3>Playing</h3><dl class="info">${row('Today', played(p.today))}${row('7 days', played(p.week))}${row('All time', played(p.total))}${row('Joined', date(p.joined))}${row('Reports', p.reports ? num(p.reports) : '')}</dl>
  ${talk ? muteRow(talk, p.username) : ''}
  ${p.worth === null || p.worth === undefined ? '' : `<h3>Campus Ballers</h3><p class="hint">${p.allowed === false ? 'You have taken them off the list.' : p.shown === false ? 'They took themselves off the list.' : 'They can be ranked.'}</p><button class="quiet" data-list="${p.allowed === false ? 'list_on' : 'list_off'}">${p.allowed === false ? 'Put back on the list' : 'Take off the list'}</button>`}`;
}
