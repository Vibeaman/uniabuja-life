// The owner's page. It opens with a code that the database checks; this browser then keeps a pass for 30 days.
import { openCall, walletReady } from './player-wallet.js';
import { adminView, cash, doorView, playerRows, playerView, readAmount, refusal } from './admin.js';

const root = document.getElementById('admin'), box = document.getElementById('player'), said = document.getElementById('said');
const ui = { tab: 'overview', span: 'today', sort: 'seen', find: '', stale: false };
let data = null, openName = '', ready = null, loading = false, quiet;
const KEY = 'uniabuja:admin';
let pass = null; try { pass = localStorage.getItem(KEY); } catch { /* storage blocked: this visit only */ }
const keep = (v) => { pass = v; try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* storage blocked */ } };
const call = (operation, more = {}) => openCall('campus_admin_v1', { pass, operation, ...more });
const chat = (operation, more = {}) => openCall('campus_admin_talk_v1', { pass, operation, ...more });
const door = (msg = '') => { data = null; box.close(); root.innerHTML = doorView(msg); document.getElementById('code').focus(); };
const say = (t) => { said.textContent = t; clearTimeout(quiet); quiet = setTimeout(() => { said.textContent = ''; }, 6000); };
const stop = (title, line, link = '') => { data = null; box.close(); root.innerHTML = `<div class="wait"><h1>${title}</h1><p>${line}</p>${link}</div>`; };

function paint() {
  if (!data) return;
  const typing = document.activeElement?.id === 'find';
  if (typing) { document.getElementById('found').innerHTML = playerRows(data, ui, Date.now()); return; }
  if (document.activeElement?.id === 'sort' || root.querySelector('details[open]')) return; // do not move things under their finger
  const at = scrollY; root.innerHTML = adminView(data, ui); scrollTo(0, at);
}
async function load() {
  if (loading) return;
  if (!walletReady) return stop('Not on this copy', 'This copy of the game is not connected to the players.');
  if (!pass) return document.getElementById('door') ? undefined : door();
  loading = true;
  try { const [d, t] = await Promise.all([call('stats'), chat('list').catch(() => null)]); data = { ...d, talk: t || data?.talk || null }; ui.stale = false; paint(); }
  catch (e) {
    if (e.code === 'not_admin') { keep(null); door('Enter your code to open this page.'); }
    else if (data) { ui.stale = true; paint(); }
    else stop('Could not load', e.status === 404 ? 'The admin tables have not been added to the database yet.' : 'Check your connection.', '<p><button class="go" data-again>Try again</button></p>');
  } finally { loading = false; }
}
const fresh = (d) => { data = { ...d, talk: data?.talk || null }; ui.stale = false; paint(); };
function show(name) {
  const p = data?.players.find((x) => x.username === name);
  if (!p) return say(`@${name} is not in the list.`);
  openName = name; ready = null; box.innerHTML = playerView(p, Date.parse(data.at) || Date.now(), data.talk); if (!box.open) box.showModal(); box.scrollTop = 0;
}
root.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('code'), out = document.getElementById('door-said'), go = e.target.querySelector('.go');
  if (!/^[0-9]{4,12}$/.test(code.value.trim())) { out.textContent = 'The code is 4 to 12 numbers.'; return code.focus(); }
  go.disabled = true;
  try {
    const r = await openCall('campus_admin_open_v1', { code: code.value.trim() });
    if (!r?.pass) { out.textContent = refusal(r); code.value = ''; return code.focus(); }
    keep(r.pass); root.innerHTML = '<p class="wait" role="status">Opening the admin page…</p>'; await load();
    if (r.wrong) say(`${r.wrong} wrong ${r.wrong === 1 ? 'code was' : 'codes were'} tried since you last opened this.`);
  } catch (x) { out.textContent = x.status === 404 ? 'The admin tables have not been added to the database yet.' : 'Could not check the code. Check your connection.'; } finally { go.disabled = false; }
});
root.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'lock') { call('leave').catch(() => {}); keep(null); return door(); }
  if (b.dataset.again !== undefined) return load();
  if (b.dataset.tab) { ui.tab = b.dataset.tab; b.blur(); root.querySelectorAll('details').forEach((x) => { x.open = false; }); paint(); return scrollTo(0, 0); }
  if (b.dataset.span) { ui.span = b.dataset.span; b.blur(); return paint(); }
  if (b.dataset.player) return show(b.dataset.player);
  if (b.dataset.post) {
    b.disabled = true;
    try { data.talk = await chat(b.dataset.post, { post: Number(b.dataset.id) }); b.blur(); paint(); say(b.dataset.post === 'hide' ? 'Taken down. Players cannot see it any more.' : 'It is back, and reports will not take it down again.'); } catch (x) { say(x.code === 'too_late' ? 'They already deleted it.' : x.message); load(); }
    return;
  }
  if (b.dataset.cancel) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to take back'; return; }
    b.disabled = true;
    try { b.blur(); fresh(await call('cancel', { gift_id: b.dataset.cancel })); say('Gift taken back.'); } catch (x) { say(x.message); load(); }
  }
});
root.addEventListener('input', (e) => { if (e.target.id === 'find') { ui.find = e.target.value; document.getElementById('found').innerHTML = playerRows(data, ui, Date.now()); } });
root.addEventListener('change', (e) => { if (e.target.id === 'sort') { ui.sort = e.target.value; e.target.blur(); paint(); } });

// Giving money takes two taps: the second button spells out exactly what will happen.
const field = (id) => box.querySelector('#' + id);
const unready = () => { ready = null; const g = field('give'); if (g) { g.textContent = 'Continue'; g.classList.remove('sure'); } };
box.addEventListener('input', (e) => {
  if (!['amount', 'note'].includes(e.target.id)) return;
  unready(); field('gift-said').textContent = '';
  if (e.target.id === 'amount') { const n = readAmount(e.target.value); field('reads').textContent = n ? cash(n) : e.target.value.trim() ? 'Write a whole amount up to 1 trillion, like 750000 or 5m.' : 'You can write 500k, 5m or 2b.'; }
});
box.addEventListener('submit', async (e) => {
  e.preventDefault();
  const n = readAmount(field('amount').value), note = field('note').value.trim(), out = field('gift-said'), give = field('give'), name = openName;
  if (!n) { out.textContent = 'Write how much to give, like 750000 or 5m.'; return field('amount').focus(); }
  if (!ready) { ready = { username: name, amount: n, note, ticket: crypto.randomUUID() }; give.textContent = `Give ${cash(n)} to @${name}`; give.classList.add('sure'); return; }
  const gift = ready; give.disabled = true; give.textContent = 'Giving…';
  try {
    fresh(await call('gift', gift)); say(`${cash(gift.amount)} is on its way to @${gift.username}. They collect it in the game.`);
    if (openName === name && box.open) show(name);
  } catch (x) {
    if (openName !== name || !field('give')) return say(x.message);
    // The same ticket goes again, so trying twice can never give twice.
    out.textContent = x.rejected || x.code ? x.message : 'No reply came back. Tap again to check: it will not be given twice.';
    field('give').disabled = false; field('give').textContent = `Give ${cash(gift.amount)} to @${gift.username}`; if (x.code) unready();
  }
});
box.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (e.target === box || b?.dataset.close !== undefined) return box.close();
  if (b?.dataset.mute !== undefined) {
    b.disabled = true; const name = openName, days = Number(b.dataset.mute);
    try { data.talk = await chat('mute', { username: name, days }); say(days ? `@${name} cannot post for ${days} day${days === 1 ? '' : 's'}.` : `@${name} can post again.`); if (openName === name && box.open) show(name); } catch (x) { say(x.message); b.disabled = false; }
    return;
  }
  if (!b?.dataset.list) return;
  b.disabled = true; const name = openName;
  try { fresh(await call(b.dataset.list, { username: name })); say(b.dataset.list === 'list_off' ? `@${name} is off Campus Ballers.` : `@${name} can be ranked again.`); if (openName === name && box.open) show(name); }
  catch (x) { say(x.message); b.disabled = false; }
});
load(); setInterval(() => { if (!document.hidden && data) load(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
