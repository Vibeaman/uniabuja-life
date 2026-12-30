import test from 'node:test';
import assert from 'node:assert/strict';
import { createPay, modeOf } from '../server/campus/pay.mjs';
import { createShop, shopPage } from '../src/shop.js';
const REF = 'ual-' + 'a'.repeat(32), KEY = 'sk_test_' + 'x1'.repeat(12), res = (b, ok = true, status = 200) => ({ ok, status, json: async () => b });

function world({ tx = {}, start = { ref: REF, naira: 1000, cash: 110000, email: 'a@b.c' }, look = { status: 'waiting', cash: 110000 }, waiting = [], key = KEY } = {}) {
  const seen = []; const request = async (u, o) => {
    if (u.startsWith('https://api.paystack.co')) { seen.push(['ps', u.slice(23), o.body && JSON.parse(o.body), o.headers.authorization]); return u.includes('initialize') ? res({ status: true, data: { authorization_url: tx.url || 'https://checkout.paystack.com/abc123' } }) : tx.missing ? res({ status: false }, false, 404) : res({ status: true, data: { status: 'success', reference: REF, domain: 'test', amount: 100000, currency: 'NGN', ...tx } }); }
    const b = JSON.parse(o.body); seen.push([b.operation, b.params, b.word]); assert.ok(!o.body.includes('sk_'), 'the key never goes to the database');
    return res({ start, look, waiting, mode: {}, settle: { status: b.params.kobo === 100000 ? 'paid' : 'wrong', cash: 110000 } }[b.operation]);
  };
  return { seen, pay: createPay({ key, word: 'w', url: 'https://db', apikey: 'k', request, log: () => {} }) };
}
test('buying opens an order first, then Paystack, with the price from the database', async () => {
  const { pay, seen } = world(), r = await pay.buy('ada', 'p1000'); assert.deepEqual(r, { url: 'https://checkout.paystack.com/abc123', ref: REF });
  assert.equal(seen[0][0], 'start'); assert.equal(seen[0][1].live, false); const [, path, body, auth] = seen[1]; assert.equal(path, '/transaction/initialize'); assert.equal(body.amount, 100000); assert.equal(body.reference, REF); assert.equal(auth, 'Bearer ' + KEY); assert.equal(body.callback_url, 'https://uniabujalife.xyz/?paid=' + REF);
  assert.deepEqual(await world({ start: { no: 'full' } }).pay.buy('ada', 'p1000'), { no: 'full' }); assert.deepEqual(await world({ tx: { url: 'https://evil.example/x' } }).pay.buy('ada', 'p1000'), { no: 'later' });
});
test('money only comes when Paystack says this order was paid, in the same mode', async () => {
  assert.equal((await world().pay.paid('ada', REF)).status, 'paid');
  for (const tx of [{ status: 'abandoned' }, { status: 'failed' }, { reference: 'other' }, { domain: 'live' }, { missing: true }]) { const w = world({ tx }); assert.equal((await w.pay.paid('ada', REF)).status, 'waiting', JSON.stringify(tx)); assert.ok(!w.seen.some((x) => x[0] === 'settle')); }
  assert.equal((await world({ tx: { amount: 100 } }).pay.paid('ada', REF)).status, 'wrong');
  assert.equal((await world({ tx: { amount: 101523, requested_amount: 100000 } }).pay.paid('ada', REF)).status, 'paid', 'the customer paid the fee on top');
  assert.equal((await world({ tx: { amount: 40000, requested_amount: 100000 } }).pay.paid('ada', REF)).status, 'wrong', 'paid only part');
  const L = world({ key: 'sk_live_' + 'x1'.repeat(12), tx: { domain: 'live' } }); assert.equal((await L.pay.paid('ada', REF)).status, 'paid'); assert.equal(L.seen.at(-1)[1].live, true); const other = world({ look: { status: 'none' } }); assert.equal((await other.pay.paid('bola', REF)).status, 'none'); assert.ok(!other.seen.some((x) => x[0] === 'ps'), 'not their order');
  assert.equal((await world().pay.paid('ada', 'ual-../../x')).status, 'none');
});
test('the server tells the database which key it has and looks again at unfinished orders', async () => {
  const w = world({ waiting: [REF] }); await w.pay.round(); w.pay.close(); assert.deepEqual(w.seen.map((x) => x[0]), ['mode', 'waiting', 'ps', 'settle']); assert.equal(w.seen[0][1].mode, 'test');
  assert.equal(modeOf('sk_live_abcdefghij12'), 'live'); assert.equal(modeOf('pk_test_abcdefghij12'), 'off'); assert.equal(modeOf(''), 'off'); assert.equal(createPay({ key: KEY, word: '' , log: () => {} }), null);
  const shut = world({ key: 'pk_test_abcdefghij12' }); assert.deepEqual(await shut.pay.buy('ada', 'p1000'), { no: 'closed' }); await shut.pay.round(); assert.equal(shut.seen[0][1].mode, 'off');
});
test('the page: prices, one press at a time, only Paystack’s address is opened, and coming back', async () => {
  const sent = [], left = [], packs = [{ id: 'p500', naira: 500, cash: 50000 }, { id: 'p1000', naira: 1000, cash: 110000 }];
  const shop = createShop({ call: async () => ({ open: true, test: true, left: 600, packs, orders: [] }), send: (m) => sent.push(m), leave: (u) => left.push(u), later: () => {} }), head = () => '';
  await shop.load(); const page = shopPage(shop, head); assert.ok(page.includes('₦110,000') && page.includes('10% extra') && page.includes('Test mode')); assert.match(page, /data-shop="p1000" disabled/);
  shop.buy('p500'); shop.buy('p500'); assert.equal(sent.length, 1); shop.hear({ t: 'pay', url: 'https://checkout.paystack.com.evil.com/a' }); assert.equal(left.length, 0); shop.buy('p500'); shop.hear({ t: 'pay', url: 'https://checkout.paystack.com/ok1' }); assert.deepEqual(left, ['https://checkout.paystack.com/ok1']);
  shop.returned('<b>'); assert.equal(shop.coming, null); shop.returned(REF); assert.ok(shop.check()); assert.equal(shop.hear({ t: 'paid', ref: REF, status: 'waiting' }), 'waiting'); assert.equal(shop.hear({ t: 'paid', ref: REF, status: 'paid' }), 'paid'); assert.equal(shop.coming, null);
  const closed = createShop({ call: async () => { throw Error('missing'); }, send: () => {}, leave: () => {} }); await closed.load(); assert.equal(closed.open, false); assert.ok(shopPage(closed, head).includes('closed'));
});
