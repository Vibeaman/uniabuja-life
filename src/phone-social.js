// New phone apps: Chats (people you know), UniGram (photos), Campus Gist (an X-style feed),
// the Wallet's balance and documents, the Campus Album and the Campus Ladder.
// Returns HTML strings and handles their buttons; main.js wires them in.
import { fmtMoney } from './game.js';
import { relList, stageOf, FRIEND_PTS } from './social.js';
import { classTeam } from './academics.js';
import { seededName, FEMALE_NAMES } from './talk.js';
import { studentBy } from './students.js';
import { textAsk, choices, answer, typed } from './student-life.js';
import { backgroundOf, feesPaid } from './economy.js';
import { levelOf } from './academics.js';
import { cloutTier, fuelScarce, upcoming } from './festivals.js';
import { isFacultyWeek } from './academics.js';
import { composer, feedView, postCard, trending } from './campus-chat.js';
import { SETS, RARITY, cardById, albumOf, setProgress, albumTotal, RUNGS, ladderOf } from './collect.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hash = (k) => { let h = 2166136261; for (const c of String(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const pick = (list, k) => list[hash(k) % list.length];
const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
export const iconSrc = (key) => `${BASE}icons/${key}.webp`;
export const ico = (key, cls = '') => `<img class="ico3d ${cls}" src="${iconSrc(key)}" alt="" loading="lazy" draggable="false">`;
// A face photo placeholder; main.js fills it in with the person's rendered portrait.
export const face = (name, cls = '') => `<img class="pface ${cls}" data-portrait="${esc(name)}" alt="">`;
export const genderFor = (name) => (FEMALE_NAMES.includes(String(name).split(' ')[0]) ? 'female' : 'male');
export const lookSeed = (name) => hash(name) % 997;
const p2 = (n) => String(n).padStart(2, '0');
const ago = (mins) => (mins < 1 ? 'now' : mins < 60 ? `${Math.round(mins)}m` : mins < 1440 ? `${Math.floor(mins / 60)}h` : `${Math.floor(mins / 1440)}d`);
const nowMins = (s) => ((s.day || 1) - 1) * 1440 + (s.minutes || 0);

// ---------- Chats ----------
const PLACES = [['library', 'In the library'], ['cafeteria', 'At the cafeteria'], ['sports', 'At the sports complex'], ['faculty', 'In class'], ['hostel', 'In the hostel'], ['sug', 'At the SUG'], ['gate', 'Out of campus']];
// Where someone is right now. It changes every hour and goes quiet at night.
export function presenceOf(name, s) {
  const hr = Math.floor((s.minutes || 0) / 60), k = `${name}:${s.day}:${hr}`;
  if (hr >= 23 || hr < 6) return { label: 'Sleeping 😴', online: false };
  const [where, label] = PLACES[hash(k) % PLACES.length];
  return { where, label, online: hash(k + 'on') % 3 === 0 };
}
const LINES = {
  Acquaintance: ['How far? 👋', 'You dey go class today?', 'Abeg you get the handout for GST?', 'Which hostel you dey again?', 'Good morning o ☀️'],
  Friend: ['Where you dey? Make we go chop 🍛', 'Light don come for your side?', 'This lecturer wan finish us 😩', 'You hear the gist? 👀', 'Test is next week o, you don read?'],
  'Close friend': ['My padi! 🫶', 'Come to the cafeteria, I dey buy jollof', 'Pray for me, test tomorrow 🙏', 'Sapa don hold me 😭', 'We dey go Gwags later, you dey in?'],
  'Best friend': ['Bestie!! Where you dey? 😂', 'I don save seat for you for class', 'Guess who I saw at the library 👀', 'We need to talk. Gist is HOT 🔥'],
  'Dating ❤️': ['Thinking of you ❤️', 'See you later? 😊', 'Did you eat? Don\'t starve yourself o', 'Good night ❤️'],
};
const FAMILY = ['Have you eaten? 🍲', 'Read your books o, we are praying for you 🙏', 'Call us when you can', 'How is school? Greet your roommates', 'Don\'t follow bad friends o'];
const REPLIES = { gist: ['😂😂 You no go believe…', 'Gist? Ehn, the SUG people are fighting again 😂', 'Someone fell asleep in class and started snoring 😂'], where: null, thanks: ['Anytime! 🙏', 'No wahala 😊', 'You too much 🫶'] };
export function contacts(s) {
  const bg = backgroundOf(s), list = [];
  if (bg.from) list.push({ name: bg.from, family: true, stage: 'Family', pts: 999 });
  const {contact:rep,role} = classTeam(s);
  list.push({ name: rep, stage: role==='rep' ? 'Assistant Course Rep' : 'Course rep', pts: 500, rep: true });
  const asking = textAsk(s)?.who;
  for (const r of relList(s)) if ((r.pts > 0 || r.name === asking || s.dm?.log?.[r.name]?.length) && r.name !== rep) list.push(r);
  // Whoever is waiting for your answer is at the top.
  return asking ? list.sort((a, b) => (b.name === asking) - (a.name === asking)) : list;
}
// Today's message from someone, if they wrote today.
export function todaysMessage(s, c) {
  if (c.family) return hash(`${c.name}:${s.day}`) % 2 === 0 ? pick(FAMILY, `${c.name}:${s.day}`) : null;
  const know = studentBy(c.name), ask = know && textAsk(s, c.name);
  if (ask) return s.dm?.log?.[c.name]?.at(-1)?.text || null;
  if (c.rep) return (s.day % 2 === 0) ? 'Abeg everybody should check the class group 🙏' : null;
  if (c.pts < 10) return null;
  if (know) return hash(`${c.name}:${s.day}`) % 3 === 0 ? pick(know.txt, `${c.name}:${s.day}:m`) : null;
  return hash(`${c.name}:${s.day}`) % 3 !== 1 ? pick(LINES[c.stage] || LINES.Friend, `${c.name}:${s.day}:m`) : null;
}
const dm = (s) => (s.dm ??= { read: {}, log: {}, replied: {} });
const unseen = (s, c) => { const a = textAsk(s, c.name); return a ? !a.seen : !!todaysMessage(s, c) && dm(s).read[c.name] !== s.day; };
export function unreadChats(s) { return contacts(s).filter((c) => unseen(s, c)).length; }
export const openChat = (name) => { chatOpen = name; chatFilter = 'all'; };
let chatOpen = null, chatFilter = 'all';
// `top` is what main.js puts above the list: the Real people / Game characters switch.
export function chatsApp(s, head, top = '') {
  const D = dm(s);
  if (chatOpen) {
    const c = contacts(s).find((x) => x.name === chatOpen); if (!c) { chatOpen = null; return chatsApp(s, head, top); }
    const ask = textAsk(s, c.name); if (ask) ask.seen = true; else D.read[c.name] = s.day;
    const pr = presenceOf(c.name, s), msg = todaysMessage(s, c), log = (D.log[c.name] || []).filter((m) => m.day >= s.day - 2);
    let h = `<div class="ph-head chat-head"><button class="ph-back" data-chat-close="1" aria-label="Back">‹</button>${c.family ? `<span class="pface fam">${ico('house')}</span>` : face(c.name, 'sm')}<span><b>${esc(c.name)}</b><small>${c.family ? 'Family' : `${pr.online ? '<i class="dot-on"></i>Online now' : esc(pr.label)}`}</small></span></div>`;
    h += '<div class="chat-thread">' + (ask || !msg && log.length ? '' : msg ? `<div class="bub them">${esc(msg)}<small>${p2(8 + (hash(c.name) % 10))}:${p2(hash(c.name + 'm') % 60)}</small></div>` : '<p class="ph-sub">No new messages today. Say hi!</p>') +
      log.map((m) => `<div class="bub ${m.me ? 'me' : 'them'}">${esc(m.text)}${m.go ? `<button class="chat-go" data-guide="${m.go}">Go there ›</button>` : ''}</div>`).join('') + '</div>';
    const done = D.replied[c.name] === s.day;
    if (ask) h += `<div class="chat-replies chat-answers">${choices(s).map((o) => `<button data-chat-answer="${o.id}" ${o.off ? 'disabled' : ''}>${esc(o.label)}${o.small ? `<small>${esc(o.small)}</small>` : ''}</button>`).join('')}</div>`;
    else h += `<div class="chat-replies">${[['gist', '😂 Gist me'], ['where', '📍 Where you dey?'], ['thanks', '🙏 Thank you']].map(([k, t]) => `<button data-chat-reply="${k}" ${done ? 'disabled' : ''}>${t}</button>`).join('')}</div>` +
      (done && !ask ? '<p class="ph-sub">More quick replies tomorrow. You can still type.</p>' : '');
    return h + '<form id="npc-compose" class="message-form"><input aria-label="Message game character" placeholder="Write a message…" maxlength="280" autocomplete="off" enterkeyhint="send" required><button>Send</button></form><p class="ph-sub">Game character · Replies are simulated.</p>';
  }
  const all = contacts(s);
  const list = all.filter((c) => chatFilter === 'unread' ? unseen(s, c) : chatFilter === 'online' ? presenceOf(c.name, s).online : true);
  const unread = unreadChats(s);
  let h = head('Chats') + (top || '') +
    `<div class="ph-chips chat-filter">${[['all', 'All'], ['unread', `Unread${unread ? ' ' + unread : ''}`], ['online', '● Online']].map(([k, t]) => `<button data-chat-filter="${k}" class="${chatFilter === k ? 'on' : ''}" aria-pressed="${chatFilter === k}">${t}</button>`).join('')}</div>`;
  h += list.length ? list.map((c) => {
    const pr = presenceOf(c.name, s), msg = todaysMessage(s, c), un = unseen(s, c);
    return `<button class="chat-row ${un ? 'unread' : ''}" data-chat-open="${esc(c.name)}">${c.family ? `<span class="pface fam">${ico('house')}</span>` : `<span class="pwrap">${face(c.name)}${pr.online ? '<i class="dot-on"></i>' : ''}</span>`}` +
      `<span class="chat-mid"><b>${esc(c.name)}</b><span>${esc(msg || (D.log[c.name]?.slice(-1)[0]?.text) || c.stage)}</span><small>📍 ${c.family ? 'Home' : esc(pr.online ? 'Online now' : pr.label)}</small></span>` +
      `<span class="chat-end"><small>${msg ? `${p2(8 + (hash(c.name) % 10))}:${p2(hash(c.name + 'm') % 60)}` : ''}</small>${un ? '<em class="ph-count">1</em>' : ''}</span></button>`;
  }).join('') : `<p class="ph-sub">${chatFilter === 'all' ? 'No chats yet. Talk to people around campus and they will start messaging you.' : 'Nobody here right now.'}</p>`;
  return h + '<p class="ph-sub">These are characters in the game, not real players.</p>';
}
// Returns { msg?, rel?: name, social? } or null.
export function chatsClick(b, s, locFor) {
  const D = dm(s);
  if (b.dataset.chatOpen) { chatOpen = b.dataset.chatOpen; return { kind: 'quiet' }; }
  if (b.dataset.chatClose) { chatOpen = null; return { kind: 'quiet' }; }
  if (b.dataset.chatFilter) { chatFilter = b.dataset.chatFilter; return { kind: 'quiet' }; }
  if (b.dataset.chatAnswer && chatOpen && textAsk(s, chatOpen)) {
    const r = answer(s, b.dataset.chatAnswer); if (!r) return null;
    return { kind: r.kind === 'bad' ? 'warn' : r.kind || 'quiet', msg: r.aired ? `You left ${r.who} on read.` : [r.note, r.up].filter(Boolean).join(' ') || undefined, talked: !r.aired };
  }
  if (b.dataset.chatReply && chatOpen) {
    const c = contacts(s).find((x) => x.name === chatOpen); if (!c || D.replied[c.name] === s.day) return null;
    const k = b.dataset.chatReply, mine = { gist: 'Gist me 😂', where: 'Where you dey?', thanks: 'Thank you 🙏' }[k];
    const log = (D.log[c.name] ??= []);
    log.push({ day: s.day, me: true, text: mine });
    if (k === 'where') {
      const pr = presenceOf(c.name, s), L = c.family ? null : locFor(pr.where);
      log.push({ day: s.day, text: c.family ? 'We are at home o. Come and visit when you are free 🏠' : pr.where ? `${pr.label}. Come join me!` : 'I don sleep 😴', go: L || undefined });
    } else log.push({ day: s.day, text: c.family ? 'God bless you my child 🙏' : pick(REPLIES[k], `${c.name}:${s.day}:${k}`) });
    D.log[c.name] = log.slice(-12);
    D.replied[c.name] = s.day;
    return { rel: c.family || c.rep ? null : c.name, social: 3, kind: 'quiet' };
  }
  return null;
}
export function writeCharacterMessage(s, value) {
  const text = value.trim();
  if (!chatOpen || !text || text.length > 280) return false;
  const c = contacts(s).find(contact => contact.name === chatOpen);
  if (!c) return false;
  const D = dm(s), log = D.log[c.name] ?? [];
  log.push({ day: s.day, me: true, text });
  const reply = studentBy(c.name) && !/where/i.test(text) ? typed(s, c.name, text)
    : /where|dey where/i.test(text) ? (c.family ? 'At home. How is school?' : presenceOf(c.name, s).label)
    : /thank/i.test(text) ? 'You’re welcome 😊'
    : c.family ? 'Good to hear from you. Have you eaten?' : pick(REPLIES.gist, text + c.name);
  log.push({ day: s.day, text: reply });
  D.log[c.name] = log.slice(-12);
  return true;
}
export const resetChat = () => { chatOpen = null; };

// ---------- UniGram ----------
const GRAM_KEY = 'uniabuja-life-gram';
export function gramPhotos() { try { return JSON.parse(localStorage.getItem(GRAM_KEY) || '{}'); } catch { return {}; } }
export function saveGramPhoto(id, img) {
  const all = gramPhotos(); all[id] = img;
  const ids = Object.keys(all); while (ids.length > 12) delete all[ids.shift()];
  try { localStorage.setItem(GRAM_KEY, JSON.stringify(all)); return true; } catch { return false; }
}
const gram = (s) => (s.gram ??= { posts: [], liked: [] });
export const postLikes = (s, p) => Math.round((8 + (s.clout || 0) * 1.5 + (p.base || 0)) * (1 - Math.exp(-Math.max(0, nowMins(s) - p.at) / 240)));
const GRAM_NPC = [
  ['plate', 'Jollof Friday at the cafeteria 🔥', ['#f97316', '#b91c1c']], ['books', 'Library till 10pm. Exams no be beans 📚', ['#2563eb', '#1e1b4b']],
  ['ball', 'Five-a-side was madness today ⚽', ['#16a34a', '#14532d']], ['mortar', 'Matric loading… 🎓', ['#7c3aed', '#1e1b4b']],
  ['keke', 'Keke man said ₦200 for one drop 😭', ['#eab308', '#92400e']], ['sunrise', 'Sunset behind the Senate 🌅', ['#f97316', '#7c2d12']],
  ['guitar', 'Hostel jam session tonight 🎸', ['#db2777', '#4c0519']], ['hamburger', 'Gwags shawarma run 🌯', ['#d97706', '#78350f']],
  ['tree', 'Harmattan morning on campus 🍃', ['#65a30d', '#365314']], ['drum', 'Cultural day rehearsals 🥁', ['#dc2626', '#450a0a']],
];
export function gramFeed(s, power = true) {
  const posts = [];
  if (!power) posts.push(['candle', 'NEPA took light again 🕯️ Studying with torch', ['#334155', '#0f172a']]);
  if (isFacultyWeek(s.day)) posts.push(['dancer', 'Faculty week drip 💃🕺', ['#a21caf', '#3b0764']]);
  for (let i = 0; i < 5; i++) posts.push(GRAM_NPC[hash(`${s.day}:${i}`) % GRAM_NPC.length]);
  const seen = new Set();
  return posts.filter(([k]) => !seen.has(k) && seen.add(k)).slice(0, 5).map(([icon, cap, g], i) => {
    const user = seededName(`gram:${s.day}:${i}`), id = `n${s.day}-${i}`;
    return { id, user, icon, cap, g, mins: 20 + (hash(id) % 400), likes: 12 + (hash(id + 'l') % 180) };
  });
}
let gramTab = 'feed';
export function gramApp(s, head, me, power = true) {
  const G = gram(s), photos = gramPhotos(), liked = new Set(G.liked);
  const likeBtn = (id, n) => `<button class="gm-like ${liked.has(id) ? 'on' : ''}" data-gram-like="${id}" aria-pressed="${liked.has(id)}">${liked.has(id) ? '❤️' : '🤍'} ${n + (liked.has(id) ? 1 : 0)}</button>`;
  let h = head('UniGram') + `<div class="ph-tabs"><button data-gram-tab="feed" class="${gramTab === 'feed' ? 'on' : ''}">Feed</button><button data-gram-tab="me" class="${gramTab === 'me' ? 'on' : ''}">My profile</button></div>`;
  const mine = G.posts.filter((p) => photos[p.id]);
  if (gramTab === 'me') {
    const total = mine.reduce((a, p) => a + postLikes(s, p), 0);
    h += `<div class="gm-profile">${face(me, 'lg')}<div><b>@${esc(me.toLowerCase().replace(/\s+/g, '_'))}</b><span><b>${mine.length}</b> posts · <b>${total}</b> likes · ${esc(cloutTier(Math.round(s.clout || 0)))}</span></div></div>` +
      `<button class="ph-row ph-btn gm-post" data-gram-post="1"><span>📸 Post a new photo<small>Snap what is around you now${G.postDay === s.day ? '' : ' · first post today: +2 Clout'}</small></span><b>›</b></button>` +
      (mine.length ? `<div class="gm-grid">${mine.slice().reverse().map((p) => `<figure><img src="${photos[p.id]}" alt="${esc(p.cap)}"><figcaption>❤️ ${postLikes(s, p)}</figcaption></figure>`).join('')}</div>` : '<p class="ph-sub">No posts yet. Your photos stay on this device.</p>');
    return h;
  }
  h += `<button class="ph-row ph-btn gm-post" data-gram-post="1"><span>📸 Post a new photo<small>Snap where you are and share it</small></span><b>›</b></button>`;
  const feed = [...mine.slice(-3).reverse().map((p) => ({ mine: true, ...p })), ...gramFeed(s, power)];
  h += feed.map((p) => p.mine
    ? `<article class="gm-card">${'<header>' + face(me, 'sm') + `<b>${esc(me)}</b><small>📍 ${esc(p.place || 'UniAbuja')} · ${ago(nowMins(s) - p.at)}</small></header>`}<img class="gm-img" src="${photos[p.id]}" alt="${esc(p.cap)}"><footer>${likeBtn(p.id, postLikes(s, p))}<span>${esc(p.cap)}</span></footer></article>`
    : `<article class="gm-card"><header>${face(p.user, 'sm')}<b>${esc(p.user)}</b><small>📍 UniAbuja · ${ago(p.mins)}</small></header><div class="gm-art" style="background:linear-gradient(160deg,${p.g[0]},${p.g[1]})">${ico(p.icon)}</div><footer>${likeBtn(p.id, p.likes)}<span>${esc(p.cap)}</span></footer></article>`).join('');
  return h;
}
export function gramClick(b, s) {
  const G = gram(s);
  if (b.dataset.gramTab) { gramTab = b.dataset.gramTab; return { kind: 'quiet' }; }
  if (b.dataset.gramLike) { const id = b.dataset.gramLike; G.liked = G.liked.includes(id) ? G.liked.filter((x) => x !== id) : [...G.liked, id].slice(-200); return { kind: 'quiet' }; }
  if (b.dataset.gramPost) return { gramPost: true };
  return null;
}
// Adds a post (its picture is saved separately). Returns the toast message.
export function addGramPost(s, img, place) {
  const G = gram(s), id = `p${Date.now().toString(36)}`;
  if (!saveGramPhoto(id, img)) return { ok: false, msg: 'Your phone storage is full. Could not post.' };
  const cap = pick(['Campus life ✨', `${place} vibes 📸`, 'Na so we dey 😎', 'Another day for UniAbuja 🎓', 'Soft life loading… 💅', 'Sapa can never 😂'], id);
  G.posts.push({ id, at: nowMins(s), cap, place, base: 6 + (hash(id) % 20) });
  G.posts = G.posts.slice(-12);
  const first = G.postDay !== s.day; G.postDay = s.day;
  if (first) s.clout = Math.min(100, (s.clout || 0) + 2);
  return { ok: true, msg: `📸 Posted to UniGram!${first ? ' +2 Clout' : ''} Likes will roll in.` };
}

// ---------- Campus Gist (X-style) ----------
export const COMPOSE = ['Who else is tired of this NEPA wahala? 😩', 'Cafeteria jollof hit different today 🔥', 'Lecturer said test is open book 😂 I don\'t trust it', 'If you see me at the library, no disturb me 📚', 'Sapa season is here. Pray for me 🙏'];
let gistTab = 'foryou', composing = false;
const tags = (s, power) => [
  !power && ['#NEPA', 'Light don go again across campus'],
  fuelScarce(s) && ['#FuelScarcity', 'Keke fares are up'],
  isFacultyWeek(s.day) && ['#FacultyWeek', 'Drip check at the faculty'],
  ['#UniAbuja', 'Everything campus'], ['#ExamSeason', 'Library is full'], ['#SUGElection', 'Who you dey support?'], ['#Sapa', 'End of month wahala'],
].filter(Boolean);
// `real` is what players have posted: { posts, menu, draft, card } with card shown to someone who cannot join yet.
export function gistApp(s, head, feed, cloutHtml, me, power = true, real = null) {
  const liked = new Set(s.gistLiked || []), saved = new Set(s.gistSaved || []);
  const live = real && { menu: real.menu, saved }, posts = [...(real ? [] : s.myGists || []).slice(-5).reverse().map((g, i) => ({ id: `m${g.at}`, u: me, t: g.text, mine: true, likes: Math.round((3 + (s.clout || 0) * 0.8) * (1 - Math.exp(-(nowMins(s) - g.at) / 180))), mins: nowMins(s) - g.at, i })),
    ...feed.map(([u, t, hot, likes], i) => ({ id: `g${s.day}-${hash(t) % 9999}`, u: u.replace(/^@/, ''), t, hot, likes, mins: 5 + (hash(t) % 300), i }))];
  const lvl = (u) => 1 + (hash(u) % 15);
  const card = (p) => `<article class="gx ${p.hot ? 'hot' : ''}">${face(p.mine ? me : p.u, 'sm')}<div><header><b>${esc(p.mine ? me : p.u)}</b>${p.mine ? '' : `<em>Lv ${lvl(p.u)}</em>`}<small>· ${ago(p.mins)}</small></header><p>${esc(p.t)}</p>` +
    `<footer><span>💬 ${hash(p.id) % 30}</span><span>🔁 ${hash(p.id + 'r') % 20}</span><button data-gist-like="${p.id}" class="${liked.has(p.id) ? 'on' : ''}" aria-pressed="${liked.has(p.id)}">${liked.has(p.id) ? '❤️' : '🤍'} ${p.likes + (liked.has(p.id) ? 1 : 0)}</button><button data-gist-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="Save">${saved.has(p.id) ? '🔖' : '📑'}</button></footer></div></article>`;
  let h = head('Campus Gist') + `<div class="ph-tabs gx-tabs">${[['foryou', 'For you'], ['trending', 'Trending'], ['saved', 'Saved'], ['clout', 'Clout']].map(([k, t]) => `<button data-gist-tab="${k}" class="${gistTab === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  if (gistTab === 'trending') { const hot = trending(real?.posts); if (hot.length) h += '<h3 class="ph-section">Hot right now</h3>' + feedView(esc, letter, hot, live) + '<h3 class="ph-section">On campus</h3>'; }
  if (gistTab === 'trending') h += tags(s, power).map(([t, d], i) => `<div class="gx-trend"><small>${i + 1} · Trending on campus</small><b>${t}</b><span>${esc(d)} · ${(1 + (hash(t + s.day) % 9)).toFixed(0)}.${hash(t) % 10}k gists</span></div>`).join('') +
    '<h3 class="ph-section">Coming up</h3>' + (upcoming(s).map(([d, e]) => `<div class="ph-row"><span>${esc(e)}</span><b>${esc(d)}</b></div>`).join('') || '<p class="ph-sub">Nothing big this week.</p>');
  else if (gistTab === 'saved') { const sv = posts.filter((p) => saved.has(p.id)), rs = (real?.posts || []).filter((p) => saved.has('r' + p.id)); h += sv.length || rs.length ? rs.map((p) => postCard(esc, letter, p, live)).join('') + sv.map(card).join('') : '<p class="ph-sub">Tap 📑 on a gist to save it here. Saved gists from past days are gone.</p>'; }
  else if (gistTab === 'clout') h += cloutHtml;
  else {
    if (real && composing) return h + composer(esc, real.draft, COMPOSE);
    if (real) h += `<div data-talk-feed>${real.card || feedView(esc, letter, real.posts, live)}</div><h3 class="ph-section">From the game</h3><p class="ph-sub">Made-up posts, not real players.</p>`;
    if (composing) h += `<div class="gx-compose"><b>What's the gist?</b>${COMPOSE.map((t, i) => `<button data-gist-post="${i}">${esc(t)}</button>`).join('')}<button class="gx-cancel" data-gist-compose="0">Cancel</button></div>`;
    h += posts.map(card).join('');
  }
  if (!composing && gistTab === 'foryou' && !real?.card) h += `<button class="ph-fab" data-gist-compose="1" aria-label="Post a gist">${ico('memo')}</button>`;
  return h;
}
export const letter = (name, cls = '') => `<span class="pl-dot ${cls}" aria-hidden="true">${esc(String(name)[0]?.toUpperCase())}</span>`;
// A real gist went up: close the box, and the first one each day adds a little clout.
export function gistPosted(s) { composing = false; const first = s.gistDay !== s.day; s.gistDay = s.day; if (first) s.clout = Math.min(100, (s.clout || 0) + 1); return first; }
export const gistShowing = () => (composing ? 'write' : gistTab);
export function gistClick(b, s) {
  if (b.dataset.gistTab) { gistTab = b.dataset.gistTab; composing = false; return { kind: 'quiet' }; }
  if (b.dataset.gistCompose) { composing = b.dataset.gistCompose === '1'; return { kind: 'quiet' }; }
  const tog = (key, id) => { const L = new Set(s[key] || []); L.has(id) ? L.delete(id) : L.add(id); s[key] = [...L].slice(-150); };
  if (b.dataset.gistLike) { tog('gistLiked', b.dataset.gistLike); return { kind: 'quiet' }; }
  if (b.dataset.gistSave) { tog('gistSaved', b.dataset.gistSave); return { kind: 'quiet' }; }
  if (b.dataset.gistPost) {
    composing = false;
    s.myGists = [...(s.myGists || []), { at: nowMins(s), text: COMPOSE[+b.dataset.gistPost] }].slice(-10);
    const first = s.gistDay !== s.day; s.gistDay = s.day;
    if (first) s.clout = Math.min(100, (s.clout || 0) + 1);
    return { msg: `Gist posted!${first ? ' +1 Clout' : ''}`, kind: 'good' };
  }
  return null;
}

// ---------- Wallet: balance and documents ----------
let openDoc = null;
export function walletTop(s, { residenceName = '', isHostel = false, matric = '' } = {}) {
  const hide = !!s.hideBal, worth = (s.money || 0) + (s.savings || 0);
  const big = (n) => (hide ? '₦ ••••' : n >= 1e6 ? `₦${(n / 1e6).toFixed(2)}M` : fmtMoney(n));
  let h = `<div class="wl-hero"><div><small>OPay balance</small><b>${big(s.money || 0)}</b><span>${hide ? '••••' : fmtMoney(s.money || 0)} · worth ${hide ? '••••' : fmtMoney(worth)} with savings</span></div>` +
    `<button class="wl-eye" data-wallet-hide="1" aria-label="${hide ? 'Show balance' : 'Hide balance'}" aria-pressed="${hide}">${hide ? '🙈' : '👁'}</button></div>`;
  h += `<div class="wl-actions">${[['request', 'Call home', 'phone', 'data-opay-sos="1"'], ['bank', 'Bank', 'bank', 'data-app="bank"'], ['history', 'History', 'receipt', 'data-wallet-history="1"'], ['hustle', 'Hustles', 'money', 'data-app="hustle"']].map(([k, t, i, attr]) => `<button ${attr}><i>${ico(i)}</i><span>${t}</span></button>`).join('')}</div>`;
  const fees = feesPaid(s);
  const docs = [
    { id: 'idcard', name: 'Student ID card', icon: 'idcard', have: true, g: ['#2563eb', '#1e3a8a'] },
    { id: 'letter', name: 'Admission letter', icon: 'letter', have: true, g: ['#059669', '#064e3b'] },
    { id: 'housing', name: isHostel ? 'Hostel allocation' : 'Lodge tenancy', icon: 'key', have: isHostel || !!s.rent?.paid, g: ['#d97706', '#78350f'], go: isHostel ? null : 'Pay your rent in OPay', },
    { id: 'reg', name: 'Course registration slip', icon: 'memo', have: !!s.registered, g: ['#7c3aed', '#3b0764'], go: 'Register at the Senate Building', guide: 'senate' },
    { id: 'fees', name: 'School fees receipt', icon: 'receipt', have: fees, g: ['#0891b2', '#164e63'], go: 'Pay school fees in the Portal', app: 'portal' },
    { id: 'result', name: 'Statement of result', icon: 'scroll', have: (s.grades || []).length > 0, g: ['#be123c', '#4c0519'], go: 'Write your first test at your faculty' },
    { id: 'degree', name: 'Degree certificate', icon: 'mortar', have: !!s.graduated, g: ['#ca8a04', '#422006'], go: 'Graduate after 400 Level' },
  ];
  const have = docs.filter((d) => d.have), miss = docs.filter((d) => !d.have);
  h += `<h3 class="ph-section">Documents · ${have.length}/${docs.length}</h3><div class="wl-stack">` + have.map((d, i) =>
    `<button class="wl-doc ${openDoc === d.id ? 'open' : ''}" data-wallet-doc="${d.id}" style="--g1:${d.g[0]};--g2:${d.g[1]};z-index:${i + 1}" aria-expanded="${openDoc === d.id}"><span>${ico(d.icon)}<b>${d.name}</b></span>${openDoc === d.id ? docBody(s, d.id, residenceName, matric) : ''}</button>`).join('') + '</div>';
  if (openDoc === 'result' && have.some((d) => d.id === 'result')) h += '<button class="ph-row ph-btn" data-life="slip"><span>📄 Open my Statement of Result<small>Share it on WhatsApp or X</small></span><b>›</b></button>';
  if (miss.length) h += miss.map((d) => `<div class="wl-missing">${ico(d.icon)}<span><b>${d.name}</b><small>${esc(d.go || '')}</small></span>${d.guide ? `<button data-guide="${d.guide}">📍 Go</button>` : d.app ? `<button data-app="${d.app}">Go ›</button>` : ''}</div>`).join('');
  return h;
}
function docBody(s, id, residence, matric) {
  const lv = levelOf(s.day || 1);
  if (id === 'idcard') return `<div class="doc-body doc-id"><div id="doc-photo"></div><div><b>${esc(s.name)}</b><small>${esc(matric)}</small><small>${esc(s.dept)} · ${lv}L</small><small>University of Abuja</small></div></div>`;
  if (id === 'letter') return `<div class="doc-body"><p>Dear ${esc(s.name)},</p><p>Congratulations! You have been offered provisional admission into the Department of ${esc(s.dept)}, University of Abuja. Report to the Senate Building for registration.</p><small>— Registrar (in-game)</small></div>`;
  if (id === 'housing') return `<div class="doc-body"><p>${esc(residence)}</p><small>Valid for this session${s.rent?.paid ? ' · rent paid' : ''}</small></div>`;
  if (id === 'reg') return `<div class="doc-body"><p>${esc(s.deptCode || '')} ${lv}L · courses registered</p><small>Stamped at the Senate Building</small></div>`;
  if (id === 'fees') return `<div class="doc-body"><p>School fees · session ${esc(s.fees?.session || '')}</p><small>Paid${s.fees?.payer ? ` by ${esc(s.fees.payer === 'self' ? 'you' : s.fees.payer)}` : ''}</small></div>`;
  if (id === 'result') return `<div class="doc-body"><p>${(s.grades || []).length} result(s) on record</p><small>Tap below to open it</small></div>`;
  return `<div class="doc-body"><p>Bachelor's degree · ${esc(s.dept)}</p><small>Graduated on Day ${s.graduated}</small></div>`;
}
export function walletClick(b, s) {
  if (b.dataset.walletHide) { s.hideBal = !s.hideBal; return { kind: 'quiet' }; }
  if (b.dataset.walletDoc) { openDoc = openDoc === b.dataset.walletDoc ? null : b.dataset.walletDoc; return { kind: 'quiet', doc: openDoc }; }
  if (b.dataset.walletHistory) return { scrollTo: '#op-history' };
  return null;
}

// ---------- Album ----------
let albumSet = null;
const FRAME = { common: '#94a3b8', rare: '#38bdf8', legendary: '#f59e0b' };
const ring = (pct, label, size = 56) => `<span class="ring" style="--p:${Math.round(pct * 100)};--sz:${size}px"><b>${label}</b></span>`;
export function albumApp(s, head) {
  const A = albumOf(s), t = albumTotal(s);
  s.albumSeen = A.last || s.albumSeen;
  if (albumSet) {
    const S = SETS.find((x) => x.id === albumSet), p = setProgress(s, S);
    return `<div class="ph-head"><button class="ph-back" data-album-set="" aria-label="Back">‹</button><b>${S.name}</b></div>` +
      `<p class="ph-sub">${p.have}/${p.total} cards · complete the set for ${fmtMoney(S.reward)}${A.sets.includes(S.id) ? ' (claimed ✓)' : ''}</p>` +
      `<div class="al-grid">${S.cards.map(([id, name, icon, rar, how]) => {
        const got = A.cards[id];
        return got ? `<div class="al-card ${rar} ${A.last === id ? 'fresh' : ''}" style="--fr:${FRAME[rar]}"><span class="al-r">${RARITY[rar].name}</span>${ico(icon)}<b>${esc(name)}</b>${got.n > 1 ? `<em>×${got.n}</em>` : ''}</div>`
          : `<div class="al-card locked"><span class="al-r">?</span>${ico(icon, 'sil')}<b>???</b><small>${esc(how)}</small></div>`;
      }).join('')}</div>`;
  }
  return head('Campus Album') + `<div class="al-hero">${ring(t.have / t.total, `${Math.round((t.have / t.total) * 100)}%`, 68)}<div><small>UniAbuja · Season 1</small><b>${t.have} of ${t.total} cards</b><span>Cards drop while you play: walk into buildings, talk to people, live campus moments.</span></div></div>` +
    (A.last ? `<div class="al-last">${ico(cardById(A.last).icon)}<span><small>Latest card</small><b>${esc(cardById(A.last).name)}</b></span></div>` : '') +
    SETS.map((S) => { const p = setProgress(s, S); return `<button class="al-set" data-album-set="${S.id}">${ico(S.icon)}<span><b>${S.name}</b><small>${p.have}/${p.total} · reward ${fmtMoney(S.reward)}${A.sets.includes(S.id) ? ' ✓' : ''}</small><i class="al-bar"><i style="width:${Math.round(p.pct * 100)}%"></i></i></span><b>›</b></button>`; }).join('');
}
export function albumClick(b) { if (b.dataset.albumSet !== undefined) { albumSet = b.dataset.albumSet || null; return { kind: 'quiet' }; } return null; }

// ---------- Ladder ----------
export function ladderApp(s, head, me) {
  const L = ladderOf(s), n = RUNGS.length, rowH = 92, H = n * rowH + 40;
  const pos = (i) => ({ x: i % 2 ? 72 : 28, y: H - 50 - i * rowH }); // percent x, px y, bottom to top
  let d = '';
  for (let i = 0; i < n; i++) { const a = pos(i); if (!i) { d = `M ${a.x} ${a.y}`; continue; } const b = pos(i - 1); d += ` C ${b.x} ${(a.y + b.y) / 2}, ${a.x} ${(a.y + b.y) / 2}, ${a.x} ${a.y}`; }
  const nx = L.next, prog = nx?.progress?.(s);
  let h = head('Campus Ladder') + `<div class="ld-now">${face(me, 'sm')}<span><small>You are</small><b>${L.rung.name}</b><span>Rung ${L.at + 1} of ${n}</span></span></div>`;
  if (nx) h += `<div class="ld-next"><small>Next: ${esc(nx.name)}</small><p>${esc(nx.blurb)}</p>` +
    (prog ? `<i class="al-bar"><i style="width:${Math.min(100, Math.round((prog[0] / prog[1]) * 100))}%"></i></i><small>${prog[1] >= 1000 ? `${fmtMoney(prog[0])} / ${fmtMoney(prog[1])}` : `${prog[0]} / ${prog[1]}`}</small>` : '') +
    (nx.guide ? `<button data-guide="${nx.guide}">📍 Go there</button>` : nx.app ? `<button data-app="${nx.app}">Open ›</button>` : '') + '</div>';
  else h += '<div class="ld-next"><b>You made it to the top! 🎓</b></div>';
  h += `<div class="ld-road" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" class="ld-asphalt"/><path d="${d}" class="ld-lines"/></svg>` +
    RUNGS.map((r, i) => { const p = pos(i), st = i < L.at ? 'done' : i === L.at ? 'here' : 'locked'; return `<div class="ld-node ${st} ${p.x > 50 ? 'right' : 'left'}" style="left:${p.x}%;top:${p.y}px">${i === L.at ? face(me, 'node') : `<span>${ico(r.icon)}${st === 'locked' ? '<i class="ld-lock">🔒</i>' : ''}</span>`}<em><b>${esc(r.name)}</b><small>${st === 'done' ? 'Done ✓' : st === 'here' ? 'You are here' : esc(r.blurb)}</small></em></div>`; }).join('') + '</div>';
  return h;
}
export { stageOf, FRIEND_PTS };
