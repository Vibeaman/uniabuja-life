import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { pack, unpack, unload } from '../src/move-home.js';
import { createCloud, packSave, unpackSave } from '../src/cloud-save.js';

// The same rules as supabase/migrations/202612270001_student_save.sql.
function server() {
  const rows = new Map(); let down = false;
  return { rows, set down(v) { down = v; }, call: (who) => async (p) => {
    if (down) throw Error('offline');
    const r = rows.get(who()) || { revision: 0 };
    if (p.operation === 'store') {
      if (r.revision !== p.base_revision) return { conflict: true, ...r, body: undefined };
      const n = { revision: r.revision + 1, student: p.student_id, label: p.save_label, body: p.save_body, saved_at: '2026-12-27T13:00:00Z' }; rows.set(who(), n); return { revision: n.revision, saved_at: n.saved_at };
    }
    return p.operation === 'load' ? { ...r } : { ...r, body: undefined };
  } };
}
function phone(S, who = 'ada') {
  const m = new Map(), asked = []; let clock = 1000, answer = null, reloads = 0;
  const P = { who, m, asked, storage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }, set answer(v) { answer = v; }, get reloads() { return reloads; },
    play(name, day) { const old = m.get('uniabuja-life-v1'), s = old ? JSON.parse(old).state : newState(name); s.name = name; s.day = day; m.set('uniabuja-life-v1', JSON.stringify({ state: s, pos: [0, 0], rot: 0, at: ++clock + Math.random() })); },
    open() { P.cloud = createCloud({ call: S.call(() => P.who), player: () => P.who, storage: P.storage, reload: () => { reloads++; }, ask: (t, x, c) => { asked.push([t, c.map((q) => q[0])]); if (answer !== null) queueMicrotask(c[answer][1]); } }); return P.cloud; },
    get day() { const s = m.get('uniabuja-life-v1'); return s ? JSON.parse(s).state.name + JSON.parse(s).state.day : null; } };
  P.open(); return P;
}

test('a student saved on one phone opens on a new one', async () => {
  const S = server(), a = phone(S), b = phone(S); a.play('Benson', 7);
  assert.equal(await a.cloud.start(), 'kept'); assert.equal(await b.cloud.start(), 'restored'); assert.equal(b.day, 'Benson7'); assert.equal(b.reloads, 1);
  assert.equal(b.m.get('uniabuja-life-v1'), a.m.get('uniabuja-life-v1')); assert.equal(a.asked.length + b.asked.length, 0);
});
test('taking turns on two phones follows the newest one without asking', async () => {
  const S = server(), a = phone(S), b = phone(S); a.play('Benson', 7); await a.cloud.start(); await b.cloud.start(); b.open(); b.play('Benson', 8); assert.equal(await b.cloud.push(), 'saved');
  a.open(); assert.equal(await a.cloud.start(), 'restored'); assert.equal(a.day, 'Benson8'); assert.equal(a.asked.length, 0);
  assert.match(a.m.get('uniabuja-life-v1:before-cloud'), /Benson/);
});
test('an old phone can never overwrite newer progress: both changed, so the player chooses', async () => {
  for (const [answer, want] of [[0, 'Benson9'], [1, 'Benson8']]) {
    const S = server(), a = phone(S), b = phone(S); a.play('Benson', 7); await a.cloud.start(); await b.cloud.start(); b.open();
    b.play('Benson', 9); await b.cloud.push(); a.play('Benson', 8); a.answer = answer; await a.cloud.push();
    assert.equal(a.asked.length, 1); assert.match(a.asked[0][1][0], /Day 9.*account/); assert.equal(a.day, want); assert.match(S.rows.get('ada').label, new RegExp('Day ' + want.slice(-1)));
  }
});
test('a different student in the account is never replaced silently', async () => {
  const S = server(), a = phone(S), b = phone(S); a.play('Benson', 40); await a.cloud.start(); b.play('Tolu', 1); b.answer = null; b.cloud.start(); await new Promise((r) => setTimeout(r, 5));
  assert.equal(b.asked[0][0], 'Which student is yours?'); assert.equal(S.rows.get('ada').label, 'Benson · Day 40'); assert.equal(await b.cloud.push(), 'off');
});
test('someone else signing in on a shared phone does not take over the student there', async () => {
  const S = server(), a = phone(S); a.play('Benson', 7); await a.cloud.start(); a.who = 'bola'; a.open();
  assert.equal(await a.cloud.start(), 'not-yours'); assert.equal(S.rows.has('bola'), false); assert.equal(a.day, 'Benson7');
});
test('offline play is kept and sent later; removing the copy waits for the account to have it', async () => {
  const S = server(), a = phone(S); a.play('Benson', 7); await a.cloud.start(); S.down = true; a.play('Benson', 8);
  assert.equal(await a.cloud.push(), 'offline'); assert.match(a.cloud.line(), /Not saved/); assert.equal(await a.cloud.leave(), false); assert.equal(a.day, 'Benson8');
  S.down = false; assert.equal(await a.cloud.leave(), true); assert.equal(a.day, null); assert.match(S.rows.get('ada').label, /Day 8/); assert.equal(a.cloud.frozen, true);
});
test('coming back to a tab that was fully saved follows another device; signed-out play never calls out', async () => {
  const S = server(), a = phone(S), b = phone(S); a.play('Benson', 7); await a.cloud.start(); await b.cloud.start(); b.open(); assert.equal(await a.cloud.hide(), 'same');
  b.play('Benson', 8); await b.cloud.push(); assert.equal(await a.cloud.show(), 'restored'); assert.equal(a.day, 'Benson8');
  const c = phone(S, null); c.play('X', 1); assert.equal(await c.cloud.start(), 'signed-out'); assert.equal(await c.cloud.push(), 'off');
});
test('packing is exact, compact and refuses damage', () => {
  const raw = JSON.stringify({ state: newState('Chidinma 😎'), pos: [0, 0], rot: 0 }); assert.equal(unpackSave(packSave(raw)), raw); assert.ok(packSave(raw).length < raw.length); assert.equal(unpackSave('junk'), null); assert.equal(unpackSave(packSave('{"a":1}')), null);
});
test('moving to the new address keeps the link with the account, so nobody is asked about their own student', async () => {
  const S = server(), a = phone(S), b = phone(S); a.play('Benson', 7); await a.cloud.start();
  unload(unpack(pack(a.storage).packed), b.storage); assert.equal(await b.cloud.start(), 'same'); assert.equal(b.asked.length, 0);
  a.play('Benson', 8); const c = phone(S); unload(unpack(pack(a.storage).packed), c.storage); assert.equal(await c.cloud.start(), 'kept'); assert.equal(c.asked.length, 0); assert.match(S.rows.get('ada').label, /Day 8/);
});

test('same-day conflicts show both timestamps and preserve both copies until a choice',async()=>{
  const {savedWhen}=await import('../src/cloud-save.js');
  const S=server(),a=phone(S),b=phone(S);
  a.play('Ada',7);await a.cloud.start();await b.cloud.start();
  a.play('Ada',7);await a.cloud.push();b.play('Ada',7);b.answer=1;
  const time=JSON.parse(b.m.get('uniabuja-life-v1')).at;
  await b.cloud.start();
  const [account,local]=b.asked[0][1];
  assert.ok(account.includes(savedWhen('2026-12-27T13:00:00Z')));
  assert.ok(local.includes(savedWhen(time)));
  assert.equal(savedWhen(null),'Time unknown');
});
