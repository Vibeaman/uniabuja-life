// Real group chat and the real Campus Gist: what players say to everyone. The database decides who may post and
// what may be seen; this keeps a copy, asks for what is new, and draws the screens. No DOM or 3D.
import { quoteHtml } from './replies.js';
export const MAX = { line: 200, gist: 280 };
export const WHY_TALK = { number: 'Leave out phone and account numbers. Everybody here can see this.', link: 'Links and email addresses are not allowed here.', slow: 'You are going too fast. Wait a moment and send it again.',
  again: 'You just said that.', today: 'You have posted a lot today. Post again tomorrow.', gone: 'That post is no longer there.', not_in: 'You are not in this group any more.', no_group: 'That group is no longer there.', not_yours: 'Only the person who runs the group can do that.', bad_name: 'Give your group a name of 2 to 30 letters.', rude_name: 'Choose another name for the group.', many_groups: 'You already run five groups.', in_many: 'You are in 20 groups. Leave one first.',
  no_player: 'We could not find that player. Check the username.', full: 'This group is full.', many_asks: 'You have invited many people today. Try again tomorrow.', asked: 'They were invited not long ago. Give them time.', many_reports: 'You have sent many reports today. Try again tomorrow.', lost: 'That did not send. Check your network and try again.' };
export const whyText = (r) => (r.why === 'muted' ? `You cannot post until ${new Date(r.until).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}, because of something you posted.` : WHY_TALK[r.why] || WHY_TALK.lost);
export const REASONS = [['harassment', 'Insults or harassment'], ['sexual', 'Sexual'], ['scam', 'Scam'], ['other', 'Something else']];
export const roomOf = (tab, dept) => (tab.startsWith('g:') ? tab : tab === 'dept' ? 'd:' + dept : 'all');

export function createTalk({ call, self, changed = () => {}, now = Date.now }) {
  let rooms = {}, feed = null, thread = null, news = null, off = false, owner = null, newsAt = 0;
  const busy = {};
  const seen = (s) => (s.talkSeen ??= {});
  async function ask(operation, params = {}) {
    const me = self(); if (!me || off) return { why: 'lost' };
    if (owner !== me.id) { owner = me.id; rooms = {}; feed = thread = news = null; }
    try { const r = await call({ operation, params }); return self()?.id === me.id ? r : { why: 'lost' }; }
    catch (e) { if (e?.missing) { off = true; changed('off'); } return { why: 'lost' }; }
  }
  // Only one of each kind of question at a time; a slow network does not pile them up.
  const once = (key, run) => (busy[key] ||= run().finally(() => { delete busy[key]; }));
  const mark = (part, id) => { const me = self(); if (me && id > (seen(me.state)[part] || 0)) seen(me.state)[part] = id; if (!news) return; if (part.startsWith('g:')) { const g = news.groups?.find((x) => 'g:' + x.id === part); if (g) g.n = 0; } else news[part] = part === 'gist' ? { n: 0 } : 0; };
  const api = {
    get off() { return off; }, get feed() { return feed; }, get thread() { return thread; },
    lines: (room) => rooms[room]?.lines || null,
    unread: () => ({ all: news?.all || 0, dept: news?.dept || 0, gist: news?.gist?.n || 0, groups: (news?.groups || []).reduce((n, g) => n + g.n, 0), asks: news?.asks?.length || 0 }),
    get ready() { return !!news; }, get groups() { return news?.groups || []; }, get asks() { return news?.asks || []; }, last: (part) => news?.last?.[part] || null,
    room: (room) => once(room, async () => {
      const had = rooms[room]?.lines || [], r = await ask('room', { room, after: had.at(-1)?.id || 0 });
      if (r.why) { if (!rooms[room] || r.why === 'not_in') changed('failed', r.why === 'not_in' ? room : null); return r; }
      const up = new Set(r.ids), lines = [...had.filter((l) => up.has(l.id)), ...r.lines.filter((l) => !had.some((h) => h.id === l.id))].slice(-60).map((l) => (l.re?.text && !up.has(l.re.id) && (r.ids.length < 60 || l.re.id > r.ids[0]) ? { ...l, re: { id: l.re.id } } : l)), moved = !rooms[room] || r.lines.length || lines.length !== had.length;
      rooms[room] = { lines }; if (lines.length) mark(room.startsWith('d:') ? 'dept' : room, lines.at(-1).id);
      if (moved) changed('room', room);
      return r;
    }),
    loadFeed: () => once('feed', async () => { const r = await ask('gist'); if (!r.why) { const same = JSON.stringify(feed) === JSON.stringify(r.posts); feed = r.posts; if (!same) changed('feed'); } else if (!feed) changed('failed'); return r; }),
    open: (id) => { thread = id ? { id, post: feed?.find((p) => p.id === id) || null, comments: null } : null; return id ? api.loadThread() : null; },
    loadThread: () => once('thread', async () => {
      const id = thread?.id; if (!id) return {};
      const r = await ask('thread', { post: id }); if (r.why || thread?.id !== id) return r;
      const next = { id, post: r.posts[0] || null, comments: r.comments, gone: !r.posts.length }, same = JSON.stringify(next) === JSON.stringify(thread); thread = next;
      if (next.post?.mine && next.comments.length) mark('gist', next.comments.at(-1).id);
      if (!same) changed('thread'); return r;
    }),
    // Quietly, about once a minute: is there anything new to put a number on?
    async sync(force = false) {
      const me = self(); if (!me || off || (!force && now() - newsAt < 45000)) return; newsAt = now();
      const old = news, s = seen(me.state), r = await ask('news', { dept: me.dept, seen: Object.fromEntries(Object.entries({ all: null, dept: null, gist: null, ...s }).filter(([k]) => !k.startsWith('g:') || !news || news.groups?.some((g) => 'g:' + g.id === k))) }); if (r.why) return;
      for (const k of ['all', 'dept', 'gist']) s[k] ??= r.top; // the first look starts from now
      news = r; changed('news', old);
    },
    async post(room, text, ticket, on = null, reply = null) { return ask('post', { room, text, ticket, ...(on && { on }), ...(reply && { reply }) }); },
    find: (username) => ask('find', { username }),
    // Groups: make, rename, ask, join, refuse, leave, remove, members.
    async crew(operation, params = {}) { const r = await ask(operation, params); if (!r.why && operation !== 'members') await api.sync(true); return r; },
    async like(id, yes) {
      for (const p of [feed?.find((x) => x.id === id), thread?.post?.id === id && thread.post]) if (p && p.liked !== yes) { p.liked = yes; p.likes += yes ? 1 : -1; }
      return ask(yes ? 'like' : 'unlike', { post: id });
    },
    async act(operation, id, more = {}) {
      const r = await ask(operation, { post: id, ...more }); if (r.why) return r;
      for (const k of Object.keys(rooms)) rooms[k].lines = rooms[k].lines.filter((l) => operation !== 'delete' || l.id !== id);
      if (operation === 'delete') { feed = feed?.filter((p) => p.id !== id) || null; if (thread?.comments) thread.comments = thread.comments.filter((c) => c.id !== id); }
      return r;
    },
    // Someone was blocked or let back in: forget what is on screen and ask again.
    forget() { rooms = {}; feed = null; if (thread) thread.comments = null; newsAt = 0; },
  };
  return api;
}

// ---------- Screens ----------
export const since = (at, now = Date.now()) => { const m = Math.max(0, Math.floor((now - at) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd'; };
const clock = (at) => { const d = new Date(at), t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? t : `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${t}`; };
// The small row that opens under one message: chat to them, block them or report it.
export function tools(esc, m, menu, reply = '') {
  if (menu?.id !== m.id) return '';
  if (m.mine) return `<div class="ct-tools">${reply}<button data-talk="delete:${m.id}">Delete</button><button data-talk="menu:0">Cancel</button></div>`;
  if (menu.report) return `<div class="ct-tools"><b>What is wrong with it?</b>${REASONS.map(([k, t]) => `<button data-talk="report:${m.id}:${k}">${t}</button>`).join('')}<button data-talk="menu:0">Cancel</button></div>`;
  return `<div class="ct-tools">${reply}<button data-player="${esc(m.who)}">Message</button><button data-talk="why:${m.id}">Report</button><button data-talk="block:${esc(m.who)}">Block</button><button data-talk="menu:0">Cancel</button></div>`;
}
const dots = (esc, m, menu) => `<button class="ct-dots" data-talk="menu:${m.id}" aria-expanded="${menu?.id === m.id}" aria-label="${m.mine ? 'Reply to or delete your message' : `Reply, message, report or block @${esc(m.who)}`}">•••</button>`;
export function linesView(esc, lines, menu, empty) {
  if (!lines) return '<p class="ph-sub" role="status">Loading messages…</p>';
  if (!lines.length) return `<p class="ph-sub">${empty}</p>`;
  return lines.map((m, i) => { const same = lines[i - 1]?.who === m.who && m.at - lines[i - 1].at < 300000;
    return `<div class="ct-line ${m.mine ? 'me' : ''}${same ? ' same' : ''}" data-line="${m.id}"><div class="ct-bub">${m.mine || same ? '' : `<button class="ct-who" data-player="${esc(m.who)}">@${esc(m.who)}</button>`}${quoteHtml(esc, m.re)}<p>${esc(m.text)}</p><small>${clock(m.at)}</small></div>${dots(esc, m, menu)}${tools(esc, m, menu, `<button data-reply="${m.id}">↩ Reply</button>`)}</div>`; }).join('');
}
export const writeForm = (esc, { key, draft = '', label, max = MAX.line, button = 'Send' }) => `<form class="message-form ct-write" data-talk-form="${key}"><p class="ct-note" data-talk-note role="status"></p><div data-reply-bar></div><input aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(draft)}" maxlength="${max}" autocomplete="off" enterkeyhint="send" required><button>${button}</button></form>`;
export const signInCard = (what) => `<section class="ag-card"><b>${what}</b><p>Sign in and choose a username to join. Playing is still free.</p><div><button class="ag-main" data-app="account">Sign in</button></div></section>`;
export function groupTabs(tab, dept, un, rep) {
  const n = (x) => (x ? ` <em class="ph-count">${x > 98 ? '99+' : x}</em>` : '');
  return `<div class="ph-tabs ct-tabs">${[['all', 'All campus', un.all], ['dept', dept, un.dept], ['rep', 'Course rep', rep]].map(([k, t, c]) => `<button data-talk="tab:${k}" class="${tab === k ? 'on' : ''}" aria-pressed="${tab === k}">${t}${tab === k ? '' : n(c)}</button>`).join('')}</div>`;
}
export const emptyRoom = (tab) => (tab === 'all' ? 'Nobody has said anything yet. Say good morning!' : tab.startsWith('g:') ? 'No messages yet. Say something, or tap People to invite your friends.' : 'No messages yet. You could be the first in your department.');
export function groupView({ esc, tab, deptName, lines, menu, draft, canUse, off }) {
  if (off) return '<p class="ph-sub">This chat is not open yet. Check back soon.</p>';
  if (!canUse) return signInCard('Chat with real students');
  const all = tab === 'all', own = tab.startsWith('g:');
  return `<p class="ph-sub">${all ? 'Every real player can read and write here.' : own ? 'Only people in this group can read this.' : `Real players studying ${esc(deptName)}.`}</p><div class="ct-log" role="log" aria-label="Messages">${linesView(esc, lines, menu, emptyRoom(tab))}</div>` +
    writeForm(esc, { key: tab, draft, label: all ? 'Message everybody…' : own ? 'Message the group…' : 'Message your department…' });
}
const heart = (p) => `<button data-talk="${p.liked ? 'unlike' : 'like'}:${p.id}" class="${p.liked ? 'on' : ''}" aria-pressed="${p.liked}" aria-label="${p.liked ? 'Unlike' : 'Like'}, ${p.likes} likes">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>`;
export function postCard(esc, face, p, { menu, saved, full = false } = {}) {
  return `<article class="gx real">${face(p.who, 'sm')}<div><header><button class="ct-who" data-player="${esc(p.who)}"${p.mine ? ' disabled' : ''}>@${esc(p.who)}</button><small>· ${since(p.at)}</small>${dots(esc, p, menu)}</header><p>${esc(p.text)}</p>${tools(esc, p, menu)}` +
    `<footer>${full ? `<span>💬 ${p.comments}</span>` : `<button data-talk="open:${p.id}" aria-label="Comments, ${p.comments}">💬 ${p.comments ? p.comments : 'Comment'}</button>`}${heart(p)}<button data-gist-save="r${p.id}" aria-pressed="${!!saved?.has('r' + p.id)}" aria-label="Save">${saved?.has('r' + p.id) ? '🔖' : '📑'}</button></footer></div></article>`;
}
export const feedView = (esc, face, posts, o = {}) => (!posts ? '<p class="ph-sub" role="status">Loading gists…</p>' : posts.length ? posts.map((p) => postCard(esc, face, p, o)).join('') : `<p class="ph-sub">${o.empty || 'No gists yet. Tap the pencil and post the first one.'}</p>`);
export const commentsView = (esc, t, menu) => (t.gone ? '<p class="ph-sub">This gist is no longer there.</p>' : linesView(esc, t.comments, menu, 'No comments yet.'));
export function threadScreen({ esc, face, talk, menu, saved, draft }) {
  const t = talk.thread;
  return `<div class="ph-head"><button class="ph-back" data-talk="open:0" aria-label="Back to Campus Gist">‹</button><b>Comments</b></div><div data-talk-post>${t.post ? postCard(esc, face, t.post, { menu, saved, full: true }) : ''}</div><div class="ct-log ct-comments" role="log" aria-label="Comments">${commentsView(esc, t, menu)}</div>` + (t.gone ? '' : writeForm(esc, { key: 'comment', draft, label: 'Write a comment…' }));
}
export const composer = (esc, draft, starters) => `<form class="gx-write" data-talk-form="gist"><label for="gx-text">What’s the gist?</label><textarea id="gx-text" maxlength="${MAX.gist}" rows="4" placeholder="Everybody on campus will see it" required>${esc(draft)}</textarea><div class="gx-start">${starters.map((t, i) => `<button type="button" data-talk="starter:${i}">${esc(t)}</button>`).join('')}</div><p class="ct-note" data-talk-note role="status"></p><div class="gx-go"><button type="button" data-gist-compose="0">Cancel</button><button class="ag-main">Post</button></div></form>`;
export const trending = (posts, now = Date.now()) => (posts || []).filter((p) => now - p.at < 3 * 864e5 && p.likes + p.comments > 0).sort((a, b) => b.likes + b.comments * 2 - a.likes - a.comments * 2 || b.id - a.id).slice(0, 5);

// ---------- Chats: one list of everybody real you can talk to ----------
const dot = (esc, name, on) => `<span class="pl-dot${on ? ' on' : ''}" aria-hidden="true">${esc(name[0]?.toUpperCase())}</span>`;
export function chatRow(esc, { face, title, text = '', at = 0, n = 0, attr }) {
  return `<button class="ct-row${n ? ' unread' : ''}" ${attr}>${face}<span><b>${esc(title)}</b><small>${esc(text)}</small></span><span class="ct-end">${at ? `<small>${since(at)}</small>` : ''}${n ? `<em class="ph-count">${n > 98 ? '99+' : n}</em>` : ''}</span></button>`;
}
export const sides = (side, real, made) => `<div class="ph-tabs ct-tabs">${[['real', 'Real people', real], ['game', 'Game characters', made]].map(([k, t, n]) => `<button data-talk="side:${k}" class="${side === k ? 'on' : ''}" aria-pressed="${side === k}">${t}${n && side !== k ? ` <em class="ph-count">${n > 98 ? '99+' : n}</em>` : ''}</button>`).join('')}</div>`;
export const askCards = (esc, asks) => asks.map((a) => `<section class="ag-card"><b>Join “${esc(a.name)}”?</b><p>@${esc(a.who)} invited you to this group.</p><div><button class="ag-main" data-talk="join:${a.id}">Join</button><button data-talk="refuse:${a.id}">No, thank you</button></div></section>`).join('');
const said = (l) => (l ? `@${l.who}: ${l.text}` : '');
// people: private chats { name, text, at, unread }. near: names of players standing close by.
export function peopleList({ esc, talk, dept, deptName, people, near, on = () => false }) {
  const un = talk.unread(), icon = (t) => `<span class="ct-icon" aria-hidden="true">${t}</span>`, all = talk.last('all'), mine = talk.last('dept');
  const open = talk.off ? [] : [chatRow(esc, { face: icon('📣'), title: 'All campus', text: said(all) || 'Everybody who plays', at: all?.at, n: un.all, attr: 'data-talk="room:all"' }), chatRow(esc, { face: icon('🎓'), title: deptName, text: said(mine) || 'Students in your department', at: mine?.at, n: un.dept, attr: 'data-talk="room:dept"' })];
  const rows = [...talk.groups.map((g) => ({ at: g.last?.at || 0, html: chatRow(esc, { face: icon('👥'), title: g.name, text: said(g.last) || `${g.size} ${g.size === 1 ? 'person' : 'people'}`, at: g.last?.at, n: g.n, attr: `data-talk="room:g-${g.id}"` }) })),
    ...people.map((p) => ({ at: p.at, html: chatRow(esc, { face: dot(esc, p.name, on(p.name)), title: '@' + p.name, text: p.text, at: p.at, n: p.unread, attr: `data-player="${esc(p.name)}"` }) }))].sort((a, b) => b.at - a.at).map((r) => r.html);
  const known = new Set(people.map((p) => p.name)), by = near.filter((n) => !known.has(n)).slice(0, 8);
  return askCards(esc, talk.asks) + open.join('') + rows.join('') + (by.length ? '<h3 class="ph-section">Near you now</h3>' + by.map((n) => chatRow(esc, { face: dot(esc, n, true), title: '@' + n, text: 'Say hello', attr: `data-player="${esc(n)}"` })).join('') : '') +
    (rows.length ? '' : '<p class="ph-sub">Search a username above to start a private chat, or make a group with your friends.</p>');
}
export const foundList = (esc, q, r) => (!r ? '<p class="ph-sub" role="status">Searching…</p>' : r.why ? `<p class="ph-sub">${whyText(r).replace('That did not send.', 'The search did not work.')}</p>` : r.found.length ? r.found.map((p) => chatRow(esc, { face: dot(esc, p.name, p.on), title: '@' + p.name, text: p.on ? 'Active now' : 'Tap to message', attr: `data-player="${esc(p.name)}"` })).join('') : `<p class="ph-sub">No player called “${esc(q)}”. Check the spelling. Only players who signed in have a username.</p>`);
export const searchBar = (esc, q) => `<div class="ct-find"><input type="search" data-chat-find aria-label="Search for a player by username" placeholder="Search a username" value="${esc(q)}" maxlength="21" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="search"><button data-talk="make">👥 New group</button></div>`;
export const makeForm = (esc, draft) => `<form class="gx-write" data-crew-form="make"><label for="crew-name">Name your group</label><input id="crew-name" class="ct-input" maxlength="30" autocomplete="off" placeholder="Night readers, Room 12, Course mates…" value="${esc(draft)}" required><p class="ct-note" data-talk-note role="status"></p><div class="gx-go"><button type="button" data-talk="chats">Cancel</button><button class="ag-main">Make the group</button></div></form><p class="ph-sub">Only the people in a group can read it. Everybody you invite chooses whether to join.</p>`;
export function membersView({ esc, crew, friends = [], draft = '' }) {
  if (!crew?.members) return '<p class="ph-sub" role="status">Loading…</p>';
  const inside = new Set(crew.members.map((m) => m.name)), quick = friends.filter((n) => !inside.has(n)).slice(0, 6);
  return `<form class="message-form" data-crew-form="ask"><input aria-label="Invite a player by username" placeholder="Invite @username" value="${esc(draft)}" maxlength="21" autocapitalize="none" autocomplete="off" spellcheck="false" required><button>Invite</button></form><p class="ct-note" data-talk-note role="status"></p>` +
    (quick.length ? `<div class="gx-start">${quick.map((n) => `<button data-talk="ask:${esc(n)}">+ @${esc(n)}</button>`).join('')}</div>` : '') + `<h3 class="ph-section">${crew.members.filter((m) => m.joined).length} in this group</h3>` +
    crew.members.map((m) => `<div class="ct-member">${dot(esc, m.name)}<span><b>@${esc(m.name)}${m.me ? ' (you)' : ''}</b><small>${m.boss ? 'Runs the group' : m.joined ? 'In the group' : 'Invited. Waiting for them'}</small></span>${m.me ? '' : `${m.joined ? `<button data-player="${esc(m.name)}">Message</button>` : ''}${crew.mine ? `<button data-talk="remove:${esc(m.name)}">Remove</button>` : ''}`}</div>`).join('') +
    (crew.mine ? `<h3 class="ph-section">Group name</h3><form class="message-form" data-crew-form="rename"><input aria-label="Group name" value="${esc(crew.name)}" maxlength="30" autocomplete="off" required><button>Save</button></form>` : '') + '<button class="ph-row ph-btn" data-talk="leave"><span>Leave this group</span><b>›</b></button>';
}
export const crewHead = (esc, name, inside) => `<div class="ph-head"><button class="ph-back" data-talk="${inside ? 'inside:0' : 'chats'}" aria-label="Back">‹</button><b>${esc(name)}</b>${inside ? '' : '<button class="ct-people" data-talk="inside:1">People</button>'}</div>`;
