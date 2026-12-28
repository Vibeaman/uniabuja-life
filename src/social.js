import { hasPerk } from './perks.js';
// Friendships that grow, dating, gestures, and running for SUG office.
// Pure game logic (no DOM or 3D), testable in Node. People are keyed by name today; in a
// multiplayer version the same records can be keyed by player id.

import { logTx } from './ledger.js';
import { addClout, PRESIDENT_CLOUT } from './festivals.js';
const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const butterfly = (s) => (s.traits || []).includes('butterfly');

// ---------- Relationships ----------
export const STAGES = [[0, 'Stranger'], [10, 'Acquaintance'], [30, 'Friend'], [60, 'Close friend'], [100, 'Best friend']];
export const FRIEND_PTS = 30, CLOSE_PTS = 60, MAX_PTS = 150;
export const stageOf = (pts) => STAGES.filter(([p]) => pts >= p).pop()[1];
export function relOf(s, name) {
  s.rel ??= {};
  return (s.rel[name] ??= { pts: 0, seen: s.day || 1, done: {} });
}
// Adds friendship points; returns a message when you reach a new stage.
export function addRel(s, name, pts, title) {
  if (!name) return null;
  const r = relOf(s, name), before = stageOf(r.pts);
  r.pts = Math.max(0, Math.min(MAX_PTS, r.pts + (pts > 0 && hasPerk(s, 'friends') ? 1 : 0) + Math.round(pts * (pts > 0 && butterfly(s) ? 1.4 : 1))));
  r.seen = s.day; if (title) r.title = title;
  const after = stageOf(r.pts);
  if (after !== before && pts > 0) { addClout(s, 2); return `${name} is now your ${after.toLowerCase()}! 💛`; }
  return null;
}
export const friendsCount = (s, min = FRIEND_PTS) => Object.values(s.rel || {}).filter((r) => r.pts >= min).length;
export function relList(s) {
  return Object.entries(s.rel || {}).map(([name, r]) => ({ name, ...r, stage: s.partner === name ? 'Dating ❤️' : stageOf(r.pts) })).sort((a, b) => b.pts - a.pts);
}
const doneToday = (s, name, id) => relOf(s, name).done?.[id] === s.day;
const markDone = (s, name, id) => { const r = relOf(s, name); r.done ??= {}; r.done[id] = s.day; };

export const GESTURES = [
  { id: 'wave', label: 'Wave', icon: '👋', pts: 2, mins: 2, need: 0, fx: { social: 2 }, say: 'Hey! 👋' },
  { id: 'compliment', label: 'Compliment them', icon: '💬', pts: 3, mins: 5, need: 0, fx: { social: 3, fun: 2 }, say: 'Thank you o! 😊' },
  { id: 'highfive', label: 'High five', icon: '✋', pts: 3, mins: 2, need: 10, fx: { social: 3, fun: 3 }, say: 'Up top! ✋' },
  { id: 'treat', label: 'Buy them a snack', icon: '🍩', pts: 8, mins: 15, cost: 800, need: 10, fx: { social: 5, fun: 3 }, say: 'Ahh, you too much! 🍩' },
  { id: 'dance', label: 'Dance together', icon: '💃', pts: 4, mins: 10, need: FRIEND_PTS, fx: { fun: 10, social: 4, energy: -3 }, say: 'Shayo no dey, but we dey vibe! 💃' },
  { id: 'hug', label: 'Hug', icon: '🤗', pts: 5, mins: 2, need: FRIEND_PTS, fx: { social: 6 }, say: 'Good to see you! 🤗' },
];

// The things you can do with someone you are talking to. `npc` has { name, title }.
export function socialActions(s, npc) {
  const name = npc.name, r = relOf(s, name), list = [];
  for (const G of GESTURES) {
    list.push({
      label: `${G.icon} ${G.label}`, mins: G.mins, cost: G.cost, fx: G.fx, emote: G.id, sayLine: G.say, rel: { name, pts: G.pts, title: npc.title },
      cond: (st) => relOf(st, name).pts >= G.need && !doneToday(st, name, G.id),
      condMsg: (st) => (relOf(st, name).pts < G.need ? `Get to know ${name} better first (${stageOf(G.need)})` : 'Done today'),
      onceRel: G.id, msg: `${G.icon} ${G.label}: ${name} liked that.`,
    });
  }
  if (s.partner !== name && npc.role !== 'mamagate' && canDate(npc)) {
    list.push({
      label: `❤️ Ask ${name} out`, mins: 10, emote: 'wave', rel: { name, pts: 0, title: npc.title },
      cond: (st) => canAsk(st, name),
      condMsg: (st) => (st.partner || st.realLove ? `You are dating ${st.partner || '@' + st.realLove}.` : relOf(st, name).pts < CLOSE_PTS ? `Become close friends with ${name} first` : 'Give them some time.'),
      run: (st, ctx) => askOut(st, name, ctx.rng),
    });
  }
  return list;
}

// Only local campus peers participate. An online profile is never an NPC invitation.
export const canDate = r => !!r && !r.playerId && (!r.title || /^(student|roommate|housemate|coursemate|neighbour)$/i.test(r.title));
const seed = name => [...name].reduce((v,c) => (v * 31 + c.charCodeAt(0)) >>> 0, 7);
export const daysToBirthday = (name,day) => (seed(name) % 56 + 1 - day % 56 + 56) % 56;
export const admirer = (s,name,r) => !s.partner && canDate(r) && r.pts >= FRIEND_PTS &&
  !r.splitDay && (seed(name) + s.day) % 7 === 0 && r.noteDay !== s.day;

export function canAsk(s, name) {
  const r = s.rel?.[name];
  return !s.partner && !s.realLove && canDate(r) && r.pts >= CLOSE_PTS && r.done?.askout !== s.day && r.splitDay !== s.day;
}
export function askOut(s, name, rng = Math.random) {
  if (!canAsk(s, name)) return {kind:'warn', msg:'You need to be single and close friends. Give them time after a breakup or invitation.'};
  markDone(s, name, 'askout');
  const r = relOf(s, name);
  const p = Math.max(0.1, Math.min(0.9, 0.35 + (r.pts - CLOSE_PTS) / 100 + ((s.hygiene ?? 70) - 50) / 200 + ((s.fun ?? 60) - 50) / 300));
  if (rng() < p) { s.partner = name; delete s.crush; delete r.splitDay; delete r.conflict; r.together = s.day; r.pts = Math.min(MAX_PTS, r.pts + 10); return { msg: `${name} said YES! ❤️ You are now dating. Go on dates at the cafeteria or in town.`, kind: 'good' }; }
  r.pts = Math.max(0, r.pts - 5);
  return { msg: `${name} smiled and said they would rather stay friends for now. It is okay.`, kind: 'warn' };
}
export function breakUp(s) {
  if (!s.partner) return { ok: false, msg: 'You are not dating anyone.' };
  const n = s.partner, r = relOf(s,n);
  s.partner = null;
  r.splitDay = s.day;
  delete r.together;
  delete r.conflict;
  r.pts = Math.max(0, r.pts - 30);
  return { ok: true, msg: `You and ${n} broke up. Take care of yourself.` };
}
export function textFriend(s, name) {
  const r = s.rel?.[name];
  if (!r) return { ok: false, msg: 'You do not know them yet.' };
  if (r.done?.text === s.day) return { ok: false, msg: `You already texted ${name} today.` };
  markDone(s, name, 'text');
  const up = addRel(s, name, 2);
  s.social = Math.min(100, (s.social || 0) + 2);
  return { ok: true, msg: `You texted ${name}. They replied with three laughing emojis. 😂` + (up ? ' ' + up : '') };
}
// A date with your partner. `where` is the place name.
export function dateAction(s, where, cost = 2500) {
  if (!s.partner) return null;
  const name = s.partner;
  return {
    label: `❤️ Date with ${name} at ${where}`, seconds: 90, mins: 120, cost, fx: { fun: 25, social: 15, hunger: 15 }, clout: 1, rel: { name, pts: 6 }, emote: 'dance',
    cond: (st) => st.partner === name && !relOf(st,name).conflict && relOf(st, name).done?.date !== st.day, condMsg: st => st.rel?.[name]?.conflict ? 'Talk things through in Friends first.' : 'One date a day is enough.', onceRel: 'date',
    msg: `You and ${name} had a lovely date at ${where}. ❤️`,
  };
}
// Mark a once-a-day social action as done (called by the game after it runs).
export function markRel(s, a) { if (a.rel?.name && a.onceRel) markDone(s, a.rel.name, a.onceRel); }

// ---------- SUG elections ----------
// Elections hold on days 10, 24, 38… (every 14 days). Declare before election day, campaign,
// and the result comes out the next morning. Winners hold office until the next election.
export const ELECTION_EVERY = 14, ELECTION_MOD = 10;
export const isElectionDay = (day) => day % ELECTION_EVERY === ELECTION_MOD;
export const nextElection = (day) => day + ((ELECTION_MOD - (day % ELECTION_EVERY) + ELECTION_EVERY) % ELECTION_EVERY);
export const OFFICES = [
  { id: 'president', name: 'SUG President', fee: 20000, cgpa: 3.5, pay: 4000, hard: 80 },
  { id: 'vp', name: 'Vice President', fee: 15000, cgpa: 3.0, pay: 3000, hard: 60 },
  { id: 'gensec', name: 'General Secretary', fee: 10000, cgpa: 2.5, pay: 2500, hard: 48 },
  { id: 'welfare', name: 'Welfare Director', fee: 8000, cgpa: 2.5, pay: 2000, hard: 40 },
  { id: 'sports', name: 'Director of Sports', fee: 6000, cgpa: 2.0, pay: 1500, hard: 32 },
];
export const officeById = (id) => OFFICES.find((o) => o.id === id);
const cgpaOf = (s) => (s.grades?.length ? s.grades.reduce((a, g) => a + g.points, 0) / s.grades.length : null);

export function declare(s, id) {
  const O = officeById(id);
  if (!O) return { ok: false, msg: 'Unknown office.' };
  s.sug ??= {};
  if (s.sug.run) return { ok: false, msg: `You are already running for ${officeById(s.sug.run.office).name}.` };
  if (isElectionDay(s.day)) return { ok: false, msg: 'Nominations are closed today. It is election day.' };
  const g = cgpaOf(s);
  if (g === null) return { ok: false, msg: 'You need at least one test result before you can run.' };
  if (g < O.cgpa) return { ok: false, msg: `${O.name} needs a CGPA of ${O.cgpa.toFixed(2)} (yours is ${g.toFixed(2)}).` };
  if (O.id === 'president' && (s.clout || 0) < PRESIDENT_CLOUT) return { ok: false, msg: `Only well-known students can run for president. You need ${PRESIDENT_CLOUT} Clout (you have ${Math.round(s.clout || 0)}). Join festivals, book photoshoots and make friends.` };
  if (s.money < O.fee) return { ok: false, msg: `The nomination form costs ${money(O.fee)}.` };
  s.money -= O.fee;
  s.sug.run = { office: id, election: nextElection(s.day), support: 0, campaigned: {} };
  return { ok: true, cost: O.fee, msg: `You bought the nomination form for ${O.name}. Election day is Day ${s.sug.run.election}. Start campaigning!` };
}
export function withdraw(s) {
  if (!s.sug?.run) return { ok: false, msg: 'You are not running for anything.' };
  s.sug.run = null;
  return { ok: true, msg: 'You stepped down from the race. The form fee is not refundable.' };
}

const CAMPAIGN = {
  cafeteria: { label: 'Campaign: share flyers in the cafeteria', mins: 45, hours: [8, 21], support: 6, fx: { social: 4, energy: -4 } },
  hostel: { label: 'Campaign: room-to-room hostel visits', mins: 60, hours: [16, 23], support: 8, fx: { social: 5, energy: -6 } },
  faculty: { label: 'Campaign: address a lecture hall', mins: 30, hours: [9, 17], support: 7, fx: { social: 4, energy: -3 } },
  library: { label: 'Campaign: meet students at the library', mins: 45, hours: [9, 21], support: 5, fx: { social: 3, energy: -3 } },
  gate: { label: 'Campaign: print posters', mins: 30, hours: [8, 20], cost: 2000, support: 10, fx: { energy: -2 } },
  sug: { label: 'Campaign: hold a rally', mins: 90, hours: [14, 20], cost: 5000, support: 15, fx: { social: 10, fun: 10, energy: -8 } },
};
export function campaignAction(s, placeKey) {
  const C = CAMPAIGN[placeKey], run = s.sug?.run;
  if (!C || !run || s.day > run.election) return null;
  return {
    ...C, campaign: true,
    cond: (st) => st.sug?.run && st.sug.run.campaigned[placeKey] !== st.day, condMsg: () => 'You already campaigned here today.',
    run: (st) => {
      const R = st.sug.run;
      R.campaigned[placeKey] = st.day;
      const gain = Math.round(C.support * (1 + (st.social || 0) / 200));
      R.support += gain;
      if (placeKey === 'sug' || placeKey === 'gate') addClout(st, placeKey === 'sug' ? 3 : 1);
      return { msg: `${C.label.replace('Campaign: ', '')}: +${gain} support (total ${R.support}).`, kind: 'good' };
    },
  };
}
export function officeHoursAction(s) {
  const O = currentOffice(s);
  if (!O) return null;
  return {
    label: `Hold office hours as ${O.name}`, mins: 60, hours: [10, 18], fx: { social: 10, energy: -4 },
    cond: (st) => st.sug.office.hours !== st.day, condMsg: () => 'You already held office hours today.',
    run: (st) => { st.sug.office.hours = st.day; st.sug.office.service = (st.sug.office.service || 0) + 1; return { msg: 'Students brought complaints about water and light. You promised to follow up.', kind: 'good' }; },
  };
}
export const currentOffice = (s) => (s.sug?.office && s.day <= s.sug.office.until ? officeById(s.sug.office.id) : null);

export function resolveElection(s, rng = Math.random) {
  const R = s.sug.run, O = officeById(R.office);
  const mine = R.support + friendsCount(s) * 3 + friendsCount(s, CLOSE_PTS) * 3 + (s.social || 0) * 0.2 + (s.sug.office?.service || 0) * 2 + rng() * 25;
  const theirs = O.hard + rng() * 30;
  const turnout = Math.round((O.id === 'president' ? 2600 : 1600) + rng() * 900);
  const share = mine / (mine + theirs), votes = Math.round(turnout * share);
  s.sug.run = null;
  s.sug.history ??= [];
  s.sug.history.push({ day: R.election, office: O.id, votes, turnout, won: share > 0.5 });
  if (share > 0.5) {
    s.sug.office = { id: O.id, from: R.election + 1, until: R.election + ELECTION_EVERY };
    if (O.id === 'president') s.sug.wasPresident = true;
    addClout(s, O.id === 'president' ? 25 : 12);
    return { won: true, msg: `🎉 You WON! You are the new ${O.name} with ${votes.toLocaleString()} of ${turnout.toLocaleString()} votes. You get ${money(O.pay)} a day until the next election.`, kind: 'good' };
  }
  return { won: false, msg: `The results are out: you lost the ${O.name} race with ${votes.toLocaleString()} of ${turnout.toLocaleString()} votes. Campaign harder next time.`, kind: 'bad' };
}

// Called by the game on every new day.
export function socialDay(s, notify, rng = Math.random) {
  const contacts = Object.entries(s.rel || {}).filter(([,person])=> !person.playerId && person.pts >= FRIEND_PTS);
  const birthdays = contacts.filter(([name])=>daysToBirthday(name,s.day) === 0);
  if (birthdays.length) notify('🎂 Birthday today · ' + birthdays.map(([name])=>name).join(', ') + '. Open Friends to celebrate.', 'good');
  if (contacts.some(([name,person])=>admirer(s,name,person))) notify('💌 A secret admirer left you a note in Friends.', 'good');
  const r = s.partner && s.rel?.[s.partner];
  if (r && !r.playerId && !r.conflict && s.day - Math.max(r.seen || s.day, r.together || 0) >= 3) {
    r.conflict = 'distance';
    notify(s.partner + ' misses you. Check Friends to talk things through.', 'warn');
  }
  if (s.sug?.run && s.day > s.sug.run.election) { const r = resolveElection(s, rng); notify(r.msg, r.kind); }
  if (s.sug?.office) {
    const O = officeById(s.sug.office.id);
    if (s.day <= s.sug.office.until) { s.money += O.pay; logTx(s, `SUG allowance (${O.name})`, O.pay, 'hustle'); notify(`SUG allowance as ${O.name}: +${money(O.pay)}`, 'good'); }
    else { notify(`Your tenure as ${O.name} has ended.`, 'warn'); s.sug.office = null; }
  }
}
