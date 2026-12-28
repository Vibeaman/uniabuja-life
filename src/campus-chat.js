// Real group chat and the real Campus Gist: what players say to everyone. The database decides who may post and
// what may be seen; this keeps a copy, asks for what is new, and draws the screens. No DOM or 3D.
export const MAX = { line: 200, gist: 280 };
export const WHY_TALK = { number: 'Leave out phone and account numbers. Everybody here can see this.', link: 'Links and email addresses are not allowed here.', slow: 'You are going too fast. Wait a moment and send it again.',
  again: 'You just said that.', today: 'You have posted a lot today. Post again tomorrow.', gone: 'That post is no longer there.', many_reports: 'You have sent many reports today. Try again tomorrow.', lost: 'That did not send. Check your network and try again.' };
export const whyText = (r) => (r.why === 'muted' ? `You cannot post until ${new Date(r.until).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}, because of something you posted.` : WHY_TALK[r.why] || WHY_TALK.lost);
export const REASONS = [['harassment', 'Insults or harassment'], ['sexual', 'Sexual'], ['scam', 'Scam'], ['other', 'Something else']];
export const roomOf = (tab, dept) => (tab === 'dept' ? 'd:' + dept : 'all');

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
  const mark = (part, id) => { const me = self(); if (me && id > (seen(me.state)[part] || 0)) seen(me.state)[part] = id; if (news) news[part] = part === 'gist' ? { n: 0 } : 0; };
  const api = {
    get off() { return off; }, get feed() { return feed; }, get thread() { return thread; },
    lines: (room) => rooms[room]?.lines || null,
    unread: () => ({ all: news?.all || 0, dept: news?.dept || 0, gist: news?.gist?.n || 0 }),
    room: (room) => once(room, async () => {
      const had = rooms[room]?.lines || [], r = await ask('room', { room, after: had.at(-1)?.id || 0 });
      if (r.why) { if (!rooms[room]) changed('failed'); return r; }
      const up = new Set(r.ids), lines = [...had.filter((l) => up.has(l.id)), ...r.lines.filter((l) => !had.some((h) => h.id === l.id))].slice(-60), moved = !rooms[room] || r.lines.length || lines.length !== had.length;
      rooms[room] = { lines }; if (lines.length) mark(room === 'all' ? 'all' : 'dept', lines.at(-1).id);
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
      const old = news, s = seen(me.state), r = await ask('news', { dept: me.dept, seen: { all: s.all ?? null, dept: s.dept ?? null, gist: s.gist ?? null } }); if (r.why) return;
      for (const k of ['all', 'dept', 'gist']) s[k] ??= r.top; // the first look starts from now
      news = r; changed('news', old);
    },
    async post(room, text, ticket, on = null) { return ask('post', { room, text, ticket, ...(on && { on }) }); },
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
export function tools(esc, m, menu) {
  if (menu?.id !== m.id) return '';
  if (m.mine) return `<div class="ct-tools"><button data-talk="delete:${m.id}">Delete</button><button data-talk="menu:0">Cancel</button></div>`;
  if (menu.report) return `<div class="ct-tools"><b>What is wrong with it?</b>${REASONS.map(([k, t]) => `<button data-talk="report:${m.id}:${k}">${t}</button>`).join('')}<button data-talk="menu:0">Cancel</button></div>`;
  return `<div class="ct-tools"><button data-player="${esc(m.who)}">Message</button><button data-talk="why:${m.id}">Report</button><button data-talk="block:${esc(m.who)}">Block</button><button data-talk="menu:0">Cancel</button></div>`;
}
const dots = (esc, m, menu) => `<button class="ct-dots" data-talk="menu:${m.id}" aria-expanded="${menu?.id === m.id}" aria-label="${m.mine ? 'Delete your message' : `Message, report or block @${esc(m.who)}`}">•••</button>`;
export function linesView(esc, lines, menu, empty) {
  if (!lines) return '<p class="ph-sub" role="status">Loading messages…</p>';
  if (!lines.length) return `<p class="ph-sub">${empty}</p>`;
  return lines.map((m, i) => { const same = lines[i - 1]?.who === m.who && m.at - lines[i - 1].at < 300000;
    return `<div class="ct-line ${m.mine ? 'me' : ''}${same ? ' same' : ''}"><div class="ct-bub">${m.mine || same ? '' : `<button class="ct-who" data-player="${esc(m.who)}">@${esc(m.who)}</button>`}<p>${esc(m.text)}</p><small>${clock(m.at)}</small></div>${dots(esc, m, menu)}${tools(esc, m, menu)}</div>`; }).join('');
}
export const writeForm = (esc, { key, draft = '', label, max = MAX.line, button = 'Send' }) => `<form class="message-form ct-write" data-talk-form="${key}"><p class="ct-note" data-talk-note role="status"></p><input aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(draft)}" maxlength="${max}" autocomplete="off" enterkeyhint="send" required><button>${button}</button></form>`;
export const signInCard = (what) => `<section class="ag-card"><b>${what}</b><p>Sign in and choose a username to join. Playing is still free.</p><div><button class="ag-main" data-app="account">Sign in</button></div></section>`;
export function groupTabs(tab, dept, un, rep) {
  const n = (x) => (x ? ` <em class="ph-count">${x > 98 ? '99+' : x}</em>` : '');
  return `<div class="ph-tabs ct-tabs">${[['all', 'All campus', un.all], ['dept', dept, un.dept], ['rep', 'Course rep', rep]].map(([k, t, c]) => `<button data-talk="tab:${k}" class="${tab === k ? 'on' : ''}" aria-pressed="${tab === k}">${t}${tab === k ? '' : n(c)}</button>`).join('')}</div>`;
}
export function groupView({ esc, tab, deptName, lines, menu, draft, canUse, off }) {
  if (off) return '<p class="ph-sub">This chat is not open yet. Check back soon.</p>';
  if (!canUse) return signInCard('Chat with real students');
  const all = tab === 'all';
  return `<p class="ph-sub">${all ? 'Every real player can read and write here.' : `Real players studying ${esc(deptName)}.`}</p><div class="ct-log" role="log" aria-label="Messages">${linesView(esc, lines, menu, all ? 'Nobody has said anything yet. Say good morning!' : 'No messages yet. You could be the first in your department.')}</div>` +
    writeForm(esc, { key: tab, draft, label: all ? 'Message everybody…' : 'Message your department…' });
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
