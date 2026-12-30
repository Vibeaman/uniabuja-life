// The money shop. A player asks for a pack, we open an order and give them Paystack's own page to pay on. Card
// details never touch us. Nothing the browser says counts: we ask Paystack whether the order was really paid.
// PAYSTACK_KEY (Railway only) starts with sk_test_ or sk_live_. Without it the shop is shut.
const API = 'https://api.paystack.co', REF = /^ual-[0-9a-f]{32}$/;
export const modeOf = (key) => /^sk_(test|live)_[A-Za-z0-9]{10,}$/.exec(key || '')?.[1] || 'off';

export function createPay({ key, word, url, apikey, site = 'https://uniabujalife.xyz/', request = fetch, every = 60000, log = console.log }) {
  if (!word) { if (key) log('The shop needs PUSH_KEY too, so it is shut'); return null; }
  const mode = modeOf(key), live = mode === 'live'; if (key && mode === 'off') log('PAYSTACK_KEY does not look like a Paystack secret key, so the shop is shut');
  let wait = 0, quiet = false, stopped = false, told = false;
  async function ask(operation, params = {}) {
    const res = await request(url + '/rest/v1/rpc/campus_pay_server_v1', { method: 'POST', headers: { apikey, 'content-type': 'application/json' }, body: JSON.stringify({ word, operation, params: { live, ...params } }), signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw Error('database said ' + res.status);
    return res.json();
  }
  async function paystack(path, body) {
    const res = await request(API + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) });
    const r = await res.json().catch(() => null); if (!res.ok || !r?.status || !r.data) throw Object.assign(Error('Paystack said ' + res.status), { code: res.status }); return r.data;
  }
  // Paid, for this very order, with a key of the same kind? Then the money is theirs.
  async function check(ref) {
    if (!REF.test(ref)) return 'none';
    const d = await paystack('/transaction/verify/' + ref); if (d.status !== 'success') return 'waiting';
    if (d.reference !== ref || (d.domain && d.domain !== mode)) return 'waiting';
    // When the customer covers Paystack's fee, `amount` is more than the price and `requested_amount` is the price.
    const asked = Number.isInteger(d.requested_amount) ? d.requested_amount : d.amount, kobo = d.amount >= asked ? asked : d.amount;
    const r = await ask('settle', { ref, kobo, currency: d.currency });
    if (r.status === 'wrong') log('Order ' + ref + ' was paid with the wrong amount. Look at it in Paystack.');
    return r.status;
  }
  return { mode,
    async buy(player, pack) {
      if (mode === 'off') return { no: 'closed' };
      try {
        const o = await ask('start', { player, pack: String(pack).slice(0, 20) }); if (!o.ref) return { no: o.no || 'closed' };
        const d = await paystack('/transaction/initialize', { email: o.email, amount: o.naira * 100, currency: 'NGN', reference: o.ref, callback_url: site + '?paid=' + o.ref, metadata: { player, pack } });
        return /^https:\/\/checkout\.paystack\.com\/[\w-]+$/.test(d.authorization_url) ? { url: d.authorization_url, ref: o.ref } : { no: 'later' };
      } catch (e) { log('A payment could not start: ' + e.message); return { no: 'later' }; }
    },
    // They are back from Paystack and want to know.
    async paid(player, ref) {
      if (mode === 'off' || !REF.test(ref)) return { status: 'none' };
      try { const o = await ask('look', { player, ref }); if (o.status !== 'waiting') return { ref, ...o }; return { ref, cash: o.cash, status: await check(ref) }; } catch { return { ref, status: 'waiting' }; }
    },
    async round() {
      let next = every;
      try {
        if (!told) { await ask('mode', { mode }); told = true; }
        if (mode === 'off') { stopped = true; return; }
        for (const ref of await ask('waiting')) { try { await check(ref); } catch (e) { if (e.code !== 404 && e.code !== 400) throw e; } }
        quiet = false;
      } catch (e) { next = Math.min(600000, every * 5); if (!quiet) log('The shop is waiting: ' + e.message); quiet = true; }
      if (!stopped) { wait = setTimeout(() => this.round(), next); wait.unref?.(); }
    },
    start() { wait = setTimeout(() => this.round(), Math.min(every, 2000)); wait.unref?.(); },
    close() { stopped = true; clearTimeout(wait); } };
}
