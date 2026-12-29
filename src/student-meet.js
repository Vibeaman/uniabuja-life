// Talking to the students you know, and letting them come to you: the box when you meet, the walk up to
// you outside, and their texts. What is said and what it changes is in student-life.js; main.js gives the rest.
import { studentBy, isStudent } from './students.js';
import { canCall, callOver, endCall } from './campus-npcs.js';
import * as life from './student-life.js';
import { nextKnock, atDoor, DOOR, answerDoor, seesHome, INSIDE, hostAct } from './visits.js';
import * as out from './night-out.js';
import { INTROS, firstHello } from './greet.js';

const NEAR = [4, 24], FIRST_MEET = 45000, FIRST_TEXT = 100000, FIRST_KNOCK = 60000;
export const CALLS = ['Abeg, one minute!', 'Hey! Wait for me!', 'My person! Come!', 'Can I ask you something?'];

export function studentLife(d) {
  const born = Date.now(); let caller = null, tick = 0, inClub = 0, wait1 = 35;
  const S = () => d.state(), who = (n) => studentBy(n);
  const tell = (r) => { if (r?.up) d.toast(r.up, 'good'); };
  // Three rounds on the dance floor.
  function battle(name) {
    const s = S(), B = out.startBattle(s, name); let r = null;
    const cue = () => `Round ${B.round + 1} of 3. ${B.cues[B.round].text}`;
    d.battle();
    d.dialog({ title: 'Dance battle', sub: `You and ${name}. Pick the move that fits the music`, appearance: who(name).look, cls: 'talk', accent: '#6d28d9', line: cue(), closeLabel: 'Leave the floor', closeSmall: '', onClose: () => { if (!r?.over) toastLost(name); d.changed(); d.dance(name); },
      options: () => (r?.over ? [] : out.MOVES.map((m) => ({ label: m.label, run: () => { r = out.battleMove(s, B, m.id); tell(r); if (r.win) d.cheer(); else if (r.over) d.lost?.(); d.changed(); return { msg: r.over ? `${r.say}  (${r.note})` : `${r.say} ${cue()}`, kind: r.kind, keep: true }; } }))) });
  }
  const toastLost = (name) => d.toast(`You left the floor. ${name} takes it.`, 'info');
  function wahala(id, w) {
    let done = false; const s = S();
    d.dialog({ title: w.who, sub: `${life.standing(s, w.who)} · Needs you`, appearance: who(w.who).look, cls: 'talk', accent: '#6d28d9', line: w.line, closeLabel: 'Walk away', closeSmall: '', onClose: () => { if (!done) life.mark(s, w.who, null, -2); d.changed(); },
      options: () => (done ? [] : out.wahalaOptions(s, id, w.k).map((o) => ({ label: o.label, small: o.small, disabled: o.off, run: () => { const r = out.answerWahala(s, id, w.k, w.who, o.id); done = true; tell(r); return { msg: r.say + (r.note ? `  (${r.note})` : ''), kind: r.kind, keep: true }; } }))) });
  }
  // The box. `view` is which set of choices is showing; every answer keeps it open so talk can go on.
  function meet(name, { npc = null, more = null } = {}) {
    const s = S(), m = who(name); if (!s || !m) return;
    life.castDay(s);
    const ask = life.askNow(s), theirs = ask?.via === 'meet' && ask.who === name; let fresh = !life.feelingsOf(s, name).met && (s.rel?.[name]?.pts || 0) < 10, view = theirs ? 'ask' : fresh ? 'first' : 'main', n = 0;
    if (npc) { npc.pause = 1e6; npc.mesh.lookAt(d.at().x, 0, d.at().z); }
    const said = (r, next = 'main') => { tell(r); view = next; d.changed(); return { msg: r.say + (r.note ? `  (${r.note})` : ''), kind: r.kind === 'bad' || r.ok === false ? 'bad' : '', keep: true }; };
    const to = (v, msg) => ({ label: v === 'main' ? '‹ Something else' : '', run: () => { view = v; return { msg, keep: true }; } });
    const club = d.club(); let danced = false;
    const options = () => {
      const w = life.feelingsOf(s, name);
      if (view === 'ask' && life.askNow(s)) return life.choices(s).map((o) => ({ label: o.label, small: o.small, disabled: o.off, run: () => said(life.answer(s, o.id)) }));
      if (view === 'first') return INTROS.map((o) => ({ label: o.label, run: () => { life.gist(s, name); return said(firstHello(s, name, o.id)); } }));
      if (view === 'yab') return [...life.yabsFor(s, name, n).map((y) => ({ label: `“${y}”`, run: () => { n++; const r = life.yab(s, name); return said(r, r.ok && life.canYab(s, name) ? 'again' : 'main'); } })), to('main', 'You were about to say something. I saw it.')];
      if (view === 'again') return [{ label: '😂 Laugh', small: 'You both needed that', run: () => { s.fun = Math.min(100, (s.fun ?? 60) + 3); return said({ say: 'I’ll get you back. Sleep with one eye open.', note: '+3 Fun' }); } }, { label: 'Yab them again', small: 'Don’t push it too far', run: () => { view = 'yab'; return { msg: 'Oya, bring another one.', keep: true }; } }];
      if (view === 'favour') return [{ label: '💸 Borrow small money', small: 'They will come back for it', run: () => said(life.borrow(s, name)) }, { label: '📚 Ask for their notes', run: () => said(life.notes(s, name)) }, ...(d.lowPhone() ? [{ label: '🔋 Ask for a power bank', small: d.lowPhone(), run: () => { const r = d.powerBank(name); return said({ say: r.msg, kind: r.kind }); } }] : []), to('main', 'Okay, never mind.')];
      const low = life.moodOf(name, s.day).id === 'low' && w.low !== s.day;
      const list = [
        ...(club ? out.clubOptions(s, club, name).map((o) => ({ label: o.label, small: o.small, disabled: o.off, run: () => { if (o.id === 'battle') { setTimeout(() => battle(name), 0); return {}; } const r = out.clubDo(s, club, name, o.id); danced ||= !!r.dance; return said(r); } })) : []),
        ...(low ? [{ label: '💛 Ask what is wrong', small: 'They don’t look okay', run: () => said(life.listen(s, name)) }] : []),
        ...(w.lent ? [{ label: `Pay back ₦${w.lent.amt.toLocaleString('en-NG')}`, disabled: s.money < w.lent.amt, run: () => said(life.payBack(s, name)) }] : []),
        ...(w.owes && life.canNag(s, name) ? [{ label: `Ask for your ₦${w.owes.amt.toLocaleString('en-NG')}`, run: () => said(life.nag(s, name)) }] : []),
        ...(w.feel < 0 && life.SORE.some((k) => life.remembers(s, name, k)) && w.sorry !== s.day ? [{ label: '🙏 Say sorry', run: () => said(life.sorry(s, name)) }] : []),
        { label: '💬 Gist', small: w.gist === s.day ? '' : '+6 Social', run: () => said(life.gist(s, name)) },
        ...(life.canYab(s, name) ? [{ label: '😂 Yab them', run: () => { view = 'yab'; return { msg: 'Why are you smiling like that? What do you want to say?', keep: true }; } }] : []),
        { label: '🙋 Ask a favour', run: () => { view = 'favour'; return { msg: 'Talk. What do you need?', keep: true }; } },
        ...(w.fed === s.day ? [] : [{ label: '🍩 Buy them a snack', small: `₦${life.SNACK}`, disabled: s.money < life.SNACK, run: () => said(life.snack(s, name)) }]),
        ...(more ? [{ label: '✨ More', small: 'Hug, date', run: () => { setTimeout(more, 0); return {}; } }] : []),
      ];
      return list.map((o) => ({ ...o, half: true }));
    };
    const mood = life.moodOf(name, s.day);
    d.dialog({ title: name, sub: `${life.standing(s, name)} · ${mood.text}\n${life.aboutThem(s, name)}`, appearance: m.look, accent: '#7a4a1e', cls: 'talk', near: d.near?.(name, npc),
      line: life.intro(s, name) + (theirs ? life.lineNow(s) : fresh ? '…Hi?' : life.hello(s, name)), options,
      closeLabel: 'Bye', closeSmall: '', onClose: () => { if (life.askNow(s)?.via === 'meet') life.giveUp(s); if (npc) { npc.pause = .4; npc.chatCooldown = 6; } drop(); d.changed(); if (danced) d.dance(name); } });
    if (npc?.call) endCall(npc); if (caller === npc) caller = null;
    d.met(name);
  }
  function drop() { if (!caller) return; endCall(caller); caller = null; }
  // Somebody outside comes over. They never do while you are busy, riding, reading your phone or on the map.
  function callNear() {
    const s = S(), at = d.at(); if (!life.freeForAsk(s, 'meet')) return;
    const far = (n) => Math.hypot(n.mesh.position.x - at.x, n.mesh.position.z - at.z), near = d.npcs.filter((n) => isStudent(n.name) && canCall(n) && far(n) > NEAR[0] && far(n) < NEAR[1]);
    const a = near.length && life.nextAsk(s, 'meet', near.map((n) => n.name)); if (!a) return;
    caller = near.find((n) => n.name === a.who); caller.chatCooldown = 0; callOver(caller, a.who + ': ' + CALLS[Math.floor(Math.random() * CALLS.length)]);
  }
  function text() {
    const s = S(), m = s.minutes; if (m < 420 || m >= 1320 || !life.freeForAsk(s, 'text')) return;
    const party = out.invite(s); if (party) { d.texted(party.who, life.lineNow(s)); d.changed(); return; }
    const known = Object.keys(s.rel || {}).filter((n) => isStudent(n) && s.rel[n].pts >= 3), a = life.nextAsk(s, 'text', [...new Set([...known, 'Segun', 'Ifeoma'])]);
    if (a) { d.texted(a.who, life.lineNow(s)); d.changed(); }
  }
  // ---------- Your door ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function knock() {
    const h = d.home(), v = h && nextKnock(S(), h.kind, S().gender); if (!v) return;
    d.changed(); d.knock(v.type === 'porter' ? `The porter: “${v.who} is downstairs for you”` : 'Somebody is knocking', () => (v.type === 'porter' ? porter(v.who) : door(v.who)));
  }
  function porter(name) {
    d.dialog({ title: 'The porter', sub: 'Downstairs', cls: 'talk', accent: '#7a4a1e', line: `“${name} is here to see you. Visitors stop at the lobby, so come down.”`, closeLabel: 'Say nothing', closeSmall: '', options: [
      { label: `Go down to ${name}`, run: () => { life.startAny(S(), name, 'meet'); setTimeout(() => meet(name), 0); return {}; } }, { label: '“Tell them I’m not around”', run: () => { life.mark(S(), name, null, -1); return { msg: 'The porter looked at you, then went to lie for you.' }; } }] });
  }
  function door(name) {
    const m = who(name); let open = false;
    d.dialog({ title: name, sub: 'At your door', appearance: m.look, cls: 'talk', accent: '#7a4a1e', line: atDoor(name), closeLabel: 'Do nothing', closeSmall: '', onClose: () => { if (open) enter(name); d.changed(); },
      options: DOOR.map((o) => ({ label: o.label, small: o.small, run: () => { const r = answerDoor(S(), name, o.id); open = !!r.open; return r; } })) });
  }
  async function enter(name) {
    const h = d.home(), guest = h?.visitor(name); if (!h) return;
    for (let i = 0; i < 40 && guest && !guest.here; i++) await wait(150);
    await wait(300); if (d.home()?.token !== h.token || d.talking()) return guest?.leave();
    const s = S(); let ask = false, stay = false;
    const intro = life.intro(s, name);
    d.dialog({ title: name, sub: `${life.standing(s, name)} · Visiting you`, appearance: who(name).look, cls: 'talk', accent: '#7a4a1e', line: intro + seesHome(name, h.looks, s.day), closeLabel: 'Say nothing', closeSmall: '',
      options: INSIDE(s).map((o) => ({ label: o.label, small: o.small, disabled: o.off, run: () => { const r = hostAct(s, name, o.id, h.looks); ask = !!r.ask; stay = !!r.stay; return r; } })),
      onClose: () => { d.changed(); if (ask && life.startAny(s, name, 'meet')) meet(name); setTimeout(() => guest?.leave(), stay ? 45000 : ask ? 12000 : 900); } });
  }
  function update(dt) {
    const s = S(); if (!s) return drop();
    if (caller && (!d.outside() || !caller.call || caller.call.wait <= 0 || caller.call.walk <= 0 || !caller.mesh.visible)) { drop(); if (life.askNow(s)?.via === 'meet') life.giveUp(s); }
    if ((tick += dt) < 1) return; tick = 0;
    // In the club: after a while somebody needs you.
    const club = d.club(); if (!club) inClub = 0; else if (d.free() && ++inClub >= wait1) { inClub = 0; wait1 = 110; const w = out.nextWahala(s, club); if (w) { d.changed(); d.knock(w.call, () => wahala(club, w), '🪩'); } }
    if (out.morningAfter(s)) d.changed();
    if (life.askNow(s) && (life.stale(s) || life.askNow(s).via === 'meet' && !caller && !d.talking())) { life.giveUp(s); d.changed(); }
    if (caller || !d.free()) return;
    const age = Date.now() - born;
    if (age > FIRST_MEET && d.outside()) callNear();
    if (age > FIRST_KNOCK && s.minutes >= 480 && s.minutes < 1320 && d.home()) knock();
    if (!life.askNow(s) && age > FIRST_TEXT && !d.phoneOff()) text();
  }
  return { meet, update, get caller() { return caller; }, _soon: () => { callNear(); }, _text: text, _door: door, _knock: knock, _wahala: wahala };
}
