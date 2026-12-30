// The money shop: real naira for game money. This only shows the prices and opens Paystack's own page. The server
// asks Paystack whether it was paid, and the money then comes as a gift to collect. Nothing here can add money.
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
export const THANKS = 'Thank you for supporting the game!'; // the note the database puts on bought money
export const PAID = /^ual-[0-9a-f]{32}$/;
export const NO = { closed: 'The shop is closed right now.', pack: 'That one is no longer sold. Open the page again.', full: 'You have reached the limit for today. Come back tomorrow.', slow: 'You have tried many times. Wait an hour and try again.', later: 'Paystack did not answer. Nothing was charged. Try again soon.', offline: 'You need to be online on campus to buy. Check your network and try again.' };
const checkoutOk = (u) => /^https:\/\/checkout\.paystack\.com\/[\w-]+$/.test(u || '');

export function createShop({ call, send, changed = () => {}, leave, later = setTimeout }) {
  let info = null, note = '', busy = '', at = 0, coming = null, asked = '';
  const paint = (n = note) => { note = n; changed(); };
  return {
    get open() { return !!info?.open; }, get info() { return info; }, get note() { return note; }, get busy() { return busy; }, get coming() { return coming; },
    async load(force = false) { if (!force && Date.now() - at < 60000) return; at = Date.now(); try { const r = await call({}); info = r?.open ? r : { open: false }; } catch { if (!info) info = { open: false }; } changed(); },
    buy(id) {
      if (busy || !info?.packs?.some((p) => p.id === id)) return;
      if (!send({ t: 'buy', pack: id })) return paint(NO.offline);
      busy = id; paint('Opening Paystack…'); later(() => { if (busy === id) { busy = ''; paint(NO.later); } }, 25000);
    },
    // Back from Paystack with an order number in the address: ask until the server knows.
    returned(ref) { if (PAID.test(ref || '')) coming = { ref, tries: 0 }; },
    check() { if (!coming || coming.tries >= 8) return false; if (!send({ t: 'paid', ref: coming.ref })) return false; coming.tries += 1; return true; },
    // Answers 'paid', 'waiting' or '' for the game to act on.
    hear(m) {
      if (m.t === 'pay') { if (!busy) return ''; busy = ''; if (checkoutOk(m.url)) { paint('Opening Paystack…'); leave(m.url); } else paint(NO[m.no] || NO.later); return ''; }
      if (m.t === 'paid' && coming?.ref === m.ref) { if (m.status === 'waiting') { if (coming.tries < 8) return 'waiting'; coming = null; return 'slow'; } coming = null; at = 0; note = ''; return m.status === 'paid' ? 'paid' : 'slow'; }
      return '';
    },
  };
}

export function shopPage(shop, head) {
  const i = shop.info; let h = head('Add money', 'wallet', { bg: '#065f46' });
  if (!i) return h + '<p class="ph-sub">Opening the shop…</p>';
  if (!i.open) return h + `<p class="ph-sub">${NO.closed}</p>`;
  const base = i.packs[0].cash / i.packs[0].naira;
  if (i.test) h += '<p class="sh-test"><b>Test mode.</b> No real money moves. Only testers can see this page.</p>';
  h += '<p class="ph-sub">Pay with your card, bank transfer or USSD on Paystack. The game money goes into your spending cash.</p><div class="sh-list">' + i.packs.map((p) => {
    const more = Math.round((p.cash / p.naira / base - 1) * 100), off = p.naira > i.left;
    return `<button type="button" data-shop="${p.id}" ${off || shop.busy ? 'disabled' : ''}><span><b>${naira(p.cash)}</b><small>game money${more > 0 ? ` · ${more}% extra` : ''}</small></span><em>${shop.busy === p.id ? 'Opening…' : naira(p.naira)}</em></button>`;
  }).join('') + `</div><p class="sh-note" role="status">${shop.note || ''}</p>`;
  if (i.orders.length) h += '<h3 class="ph-section">Your payments</h3>' + i.orders.map((o) => `<div class="ph-row"><span>${naira(o.cash)} game money<small>${new Date(o.at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} · ${naira(o.naira)}</small></span><b>${o.status === 'paid' ? 'Paid' : 'Not finished'}</b></div>`).join('');
  return h + '<p class="sh-rules">Game money is only for this game. It cannot be changed back into real money. If you paid and nothing came after an hour, write to <a href="mailto:uniabujalife@gmail.com">uniabujalife@gmail.com</a> with your username.</p>';
}
