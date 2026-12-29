// The night clubs off campus: Kayzees Lounge (Iddo), Tozy Hotel (Gwagwalada) and Club Harmattan (Giri).
// Prices, passes for the night, what you can do inside, and the floor plan of each. No DOM or 3D.
export const CLUBS = {
  kayzees: { id: 'kayzees', area: 'iddo', name: 'Kayzees Lounge', sign: 'KAYZEES', sub: 'LOUNGE', icon: '👑', price: 1, neon: ['#ff2fa8', '#ffb400', '#8b5cf6'], wall: '#1b1030', music: 'amapiano', side: 'Snooker corner',
    blurb: 'Iddo’s own lounge. Purple lights, amapiano and the longest bar this side of Airport Road.' },
  tozy: { id: 'tozy', area: 'gwagwalada', name: 'Tozy Hotel', sign: 'TOZY', sub: 'HOTEL & CLUB', icon: '⭐', price: 1.6, neon: ['#38bdf8', '#facc15', '#f472b6'], wall: '#101a33', music: 'afrobeats', side: 'Hotel suite',
    blurb: 'Five floors of hotel in Gwags with the biggest club in the ground floor. Dress well and bring money.' },
  harmattan: { id: 'harmattan', area: 'giri', name: 'Club Harmattan', sign: 'HARMATTAN', sub: 'CLUB', icon: '🔥', price: 0.7, neon: ['#fb923c', '#2dd4bf', '#facc15'], wall: '#2a1710', music: 'highlife', side: 'Fire garden',
    blurb: 'Red walls, fire bowls and highlife in Giri. The easiest door of the three, but the bottles still bite.' },
};
export const CLUB_IDS = Object.keys(CLUBS);
export const clubIn = (area) => Object.values(CLUBS).find((c) => c.area === area) || null;
export const OPENS = 20, CLOSES = 4; // 8 PM to 4 AM
export const clubOpen = (minutes) => { const h = (minutes / 60) % 24; return h >= OPENS || h < CLOSES; };
export const CLOSED = 'Opens at 8 PM and closes at 4 AM';
// After midnight it is still the same night out.
export const nightOf = (s) => (s.minutes / 60 < 12 ? s.day - 1 : s.day);
export function night(s) { const n = nightOf(s); if (s.club?.night !== n) s.club = { night: n, paid: [], vip: [], spent: 0, drinks: 0 }; return s.club; }
const now = (s) => (s.club?.night === nightOf(s) ? s.club : { paid: [], vip: [], spent: 0, drinks: 0 });
export const paidIn = (s, id) => now(s).paid.includes(id);
export const isVip = (s, id) => now(s).vip.includes(id);
export const spentTonight = (s) => now(s).spent;
const round = (n) => Math.round(n / 500) * 500;
export const ENTRY = 10000, VIP = 150000;
export const priceAt = (id, n) => round(n * CLUBS[id].price);
export const doorFee = (s, id, vip = false) => (paidIn(s, id) ? 0 : priceAt(id, ENTRY)) + (vip && !isVip(s, id) ? priceAt(id, VIP) : 0);
export function payDoor(s, id, vip = false) {
  if (!clubOpen(s.minutes)) return { ok: false, msg: CLOSED };
  const fee = doorFee(s, id, vip); if (s.money < fee) return { ok: false, msg: `You need ₦${fee.toLocaleString('en-NG')}.` };
  const N = night(s); s.money -= fee; N.spent += fee; if (!N.paid.includes(id)) N.paid.push(id); if (vip && !N.vip.includes(id)) N.vip.push(id);
  return { ok: true, fee };
}
// Three strong drinks and you hand over the car keys for the night.
export const TIPSY = 3, ENOUGH = 5;
export const tipsy = (s) => now(s).drinks >= TIPSY;
export const NO_DRIVING = 'You have been drinking. Leave the car and take a keke or okada tonight.';

// What the DJ says over the microphone. Set words only, with your own username.
export const SHOUTS = ['is in the building!', 'is celebrating a birthday tonight!', 'says big love to all their course mates!', 'made it! Carryover could not stop them!', 'is spending. Respect the big spender!', 'says this one is for their hostel!'];
export const DORIME = [['Dorime', 500000, 6], ['Big Dorime', 1500000, 12], ['Odogwu Dorime', 5000000, 25]];
export const SPRAY = [[20000, 1], [100000, 4], [500000, 12]];
// Labels are made up for the game.
const WINE = [['Valle Rosso red wine', 120000, 2], ['Zuma Gold sparkling wine', 350000, 5], ['Midnight Reserve 1998', 950000, 10], ['The Crown Jewel magnum', 3000000, 20]];

// A show the whole club sees: [kind, which one]. What it is called and what it costs here.
export const SHOWS = { bottle: WINE.length, dorime: DORIME.length, spray: SPRAY.length, shout: SHOUTS.length, song: 1, battle: 1 };
export const isShow = (kind, n) => Object.hasOwn(SHOWS, kind) && Number.isInteger(n) && n >= 0 && n < SHOWS[kind];
export const showInfo = (id, kind, n) => ({ n, text: kind === 'bottle' ? WINE[n][0] : '', cost: kind === 'bottle' ? priceAt(id, WINE[n][1]) : kind === 'dorime' ? priceAt(id, DORIME[n][1]) : kind === 'spray' ? SPRAY[n][0] : 0 });

const strong = (n) => ({ cond: (s) => now(s).drinks < ENOUGH, condMsg: () => 'The bartender says you have had enough. Drink some water', pour: n });
function actionsOf(id) {
  const C = CLUBS[id], open = (s) => clubOpen(s.minutes);
  const act = (label, base, fx, msg, more = {}) => {
    const { cond, condMsg, pour = 0, run, vip, seconds = 15, ...rest } = more, cost = base ? priceAt(id, base) : 0;
    return { label, seconds, mins: 15, ...(cost ? { cost } : {}), fx, msg, club: id, ...(vip ? { show: (s) => isVip(s, id) } : {}), ...rest,
      cond: (s) => open(s) && (!vip || isVip(s, id)) && (!cond || cond(s)), condMsg: (s) => (!open(s) ? CLOSED : vip && !isVip(s, id) ? 'For VIP only' : condMsg(s)),
      run: (s, o) => { const N = night(s); N.spent += cost; N.drinks = Math.max(0, N.drinks + pour); const r = run?.(s, o); return pour > 0 && N.drinks >= TIPSY && N.drinks - pour < TIPSY ? { msg: `${msg} Your head is turning small. No driving tonight.`, kind: 'warn' } : r; } };
  };
  return [
    act('Dance floor: dance with the crowd', 0, { fun: 25, social: 8, energy: -8, hygiene: -6 }, 'You danced till your shirt was wet.', { seconds: 40, mins: 40 }),
    act('Dance floor: start a dance battle', 0, { fun: 18, social: 14, energy: -12, hygiene: -8 }, 'They made a circle for you. The whole floor was shouting!', { seconds: 30, mins: 20, clout: 1, stage: ['battle', 0], onceNight: true }),
    act('Bar: cold bottle of water', 2000, { energy: 4 }, 'Water. The best decision of the night.', { pour: -1 }),
    act('Bar: Chapman', 6000, { fun: 8, energy: 3 }, 'Red, cold, with cucumber on top. No alcohol inside.'),
    act('Bar: pineapple mocktail', 9000, { fun: 10, social: 2 }, 'It came with a small umbrella. No alcohol inside.'),
    act('Bar: Harmattan Haze cocktail', 18000, { fun: 14, social: 4 }, 'Smoke came out of the glass.', strong(1)),
    act('Bar: glass of red wine', 25000, { fun: 14, social: 4 }, 'You held the glass like someone who owns land.', strong(1)),
    act('Bar: peppered chicken & chips', 15000, { hunger: 45, fun: 8 }, 'Hot pepper, cold night.'),
    ...WINE.map(([name, n, clout], i) => act(`Bottle service: ${name}`, n, { fun: 25, social: 12 }, `${name} landed on your table with sparklers. People are looking.`, { ...strong(2), clout, stage: ['bottle', i], seconds: 20 })),
    ...DORIME.map(([name, n, clout], i) => act(`Bottle service: ${name}!`, n, { fun: 40, social: 20 }, `The lights went down, the choir came in, and they carried your name through the club. ${name}!`, { clout, stage: ['dorime', i], seconds: 24 })),
    ...SPRAY.map(([n, clout], i) => act(`Spray money: ₦${n >= 1e6 ? n / 1e6 + 'M' : n / 1000 + 'k'}`, n / C.price, { fun: 14 + i * 8, social: 10 }, ['Clean notes in the air!', 'The DJ stopped the song to praise you.', 'Money everywhere. They will talk about you till next semester.'][i], { clout, stage: ['spray', i], seconds: 12 })),
    act('DJ booth: request your song', 20000, { fun: 12 }, 'The DJ nodded. Your song is next.', { stage: ['song', 0], seconds: 10 }),
    act('DJ booth: call out my name', 50000, { fun: 16, social: 10 }, 'Everybody heard your name.', { clout: 3, ask: 'shout', seconds: 10 }),
    act('Photo wall: take club photos', 5000, { fun: 10, social: 6 }, 'Three good ones and one with your eyes closed.', { clout: 1, onceNight: true }),
    act('Front desk: wait tables tonight', 0, { energy: -18, social: 8 }, 'Big tables, good tips.', { earn: 4500, gig: 'town:club-work', seconds: 120, mins: 180, skill: { business: 4 }, cond: (s) => !(s.gigsDay === s.day && s.gigsDone?.includes('town:club-work')), condMsg: () => 'Done for today. Come back tomorrow' }),
    { label: 'VIP rope: buy a VIP pass for tonight', seconds: 5, mins: 5, cost: priceAt(id, VIP), club: id, pass: true, fx: { fun: 10 }, clout: 3, msg: 'The rope is open for you.', show: (s) => !isVip(s, id), cond: open2(id), condMsg: () => CLOSED, run: (s) => { const N = night(s); N.spent += priceAt(id, VIP); N.vip.push(id); if (!N.paid.includes(id)) N.paid.push(id); } },
    act('VIP lounge: relax on the big sofa', 0, { fun: 14, energy: 12, social: 6 }, 'Soft sofa, soft life.', { vip: true, seconds: 25, mins: 30 }),
    act('VIP lounge: seafood platter', 60000, { hunger: 60, fun: 18 }, 'Prawns, croaker and snails, for the whole table.', { vip: true }),
    act('VIP lounge: gist with the big names', 0, { social: 20, fun: 10 }, 'Somebody’s uncle knows somebody at NNPC.', { vip: true, clout: 1, onceNight: true, seconds: 25, mins: 30 }),
    { label: 'Use the toilet at the club', mins: 5, fx: { bladder: 100 }, msg: 'Relief.' },
    ...({ kayzees: [act('Snooker corner: play a frame of snooker', 4000, { fun: 18, social: 8 }, 'You cleared the black with style.', { seconds: 45, mins: 30 })],
      harmattan: [act('Fire garden: hot suya by the fire', 5000, { hunger: 35, fun: 12, social: 4 }, 'Smoke, pepper and highlife from inside.'), act('Fire garden: sit and gist outside', 0, { social: 14, energy: 6 }, 'Cool air. You can hear your own voice again.', { seconds: 25, mins: 20 })],
      tozy: [{ label: 'Hotel suite: book the room and sleep', mins: 480, sleep: true, cost: 90000, club: id, fx: { energy: 80, hygiene: 15 }, msg: 'White sheets, cold AC. You slept like a governor.', cond: open2(id), condMsg: () => CLOSED, run: (s) => { night(s).spent += 90000; } }] }[id]),
  ].map((a) => (a.onceNight ? { ...a, cond: (s) => a.cond(s) && !now(s).done?.includes(a.label), condMsg: (s) => (now(s).done?.includes(a.label) ? 'You already did this tonight' : a.condMsg(s)), run: (s, o) => { const r = a.run(s, o); (night(s).done ??= []).push(a.label); return r; } } : a));
}
function open2() { return (s) => clubOpen(s.minutes); }
export const CLUB_ACTIONS = Object.fromEntries(CLUB_IDS.map((id) => [id, actionsOf(id)]));
// The door in town.
export const doorAction = (area) => { const C = clubIn(area); return { label: `Enter ${C.name}`, seconds: 5, mins: 5, venue: C.id, cond: (s) => clubOpen(s.minutes), condMsg: () => CLOSED, msg: '' }; };

// ---------- Floor plan ----------
// 26 × 20 m. The DJ is at the back, the dance floor in the middle, the bar on the left, tables and
// the roped VIP lounge on the right. The door is in front.
const SIDE = {
  kayzees: { floor: 'checker', items: [['snooker', -9, 8, 0, 'side'], ['notice', -12.8, 8, 90]], station: { id: 'side', label: 'Snooker corner', pattern: '^Snooker corner', at: [-6.6, 8.8] }, people: [[-9, 6.8, 0, 'stand', 'clubber', 'idle']] },
  tozy: { floor: 'wood', items: [['bed', -11.8, 8.6, 180, 'side'], ['wardrobe', -9.6, 9.6, 180], ['armchair', -7.4, 6.8, 0], ['tv', -9.6, 6.4, 0]], station: { id: 'side', label: 'Hotel suite', pattern: '^Hotel suite', at: [-10.7, 8.4] }, people: [] },
  harmattan: { floor: 'dirt', items: [['firebowl', -9, 8, 0, 'side'], ['bench', -9, 9.5, 180, 'side'], ['suya', -11.9, 8, 90, 'side'], ['tree', -12.3, 9.4], ['plant', -5.6, 6.5]], station: { id: 'side', label: 'Fire garden', pattern: '^Fire garden', at: [-7.4, 8.4] }, people: [[-12.5, 7.0, 90, 'stand', 'seller', 'cook'], [-9.4, 9.45, 180, 'sit', 'clubber', 'chat']] },
};
export function clubPlan(id, vip = true) {
  const C = CLUBS[id], S = SIDE[id];
  const crowd = [[-3.4, 1.8], [-1.4, 2.8], [1.2, 3.2], [3.3, 1.9], [-2.4, -.6], [2.3, -.4], [-3.8, -3.2], [3.8, -3.4], [-1.6, -4.4], [1.7, -4.5], [.2, 1.3], [-.4, 4.4]];
  return { name: C.name, entrance: 0, w: 26, d: 20, club: id, floors: [{
    name: C.name, w: 26, d: 20,
    rooms: [
      { name: 'DJ stage', rect: [-5, -10, 5, -7], floor: 'clubdark', lamp: false }, { name: 'Dance floor', rect: [-5, -7, 5, 6], floor: 'clubdark', lamp: false },
      { name: 'Bar', rect: [-13, -10, -5, 6], floor: 'clubwood', lamp: false }, { name: 'VIP lounge', rect: [5, -10, 13, 0], floor: 'red', lamp: false }, { name: 'Tables', rect: [5, 0, 13, 6], floor: 'clubwood', lamp: false },
      { name: 'Front desk', rect: [-5, 6, 5, 10], floor: 'red' }, { name: 'Toilets', rect: [5, 6, 13, 10], floor: 'tile' }, { name: C.side, rect: [-13, 6, -5, 10], floor: S.floor },
    ],
    walls: [[-13, 6, 13, 6, [[0, 2.6]]], [-5, 6, -5, 10, [[9.2, 1.2]]], [5, 6, 5, 10, [[8.6, 1.2]]], [5, -10, 5, 0, [[-1.8, 1.6]], 0.9], [5, 0, 13, 0, [], 0.9]],
    items: [
      ['djbooth', 0, -8.5, 0, 'dj'], ['speaker', -3.8, -8.9], ['speaker', 3.8, -8.9], ['dancefloor', 0, -1, 0, 'dance'],
      ['clubbar', -10.6, -3, 90, 'bar'], ['bottlewall', -12.7, -3, 90], ['barstool', -9.6, -5.4], ['barstool', -9.6, -4.2], ['barstool', -9.6, -1.6], ['barstool', -9.6, -.4],
      ['hightable', -7.4, -8.2], ['hightable', -7.2, 3.6], ['hightable', -10.6, 3.6],
      ['vipsofa', 12.3, -7.4, 270, 'vip'], ['vipsofa', 12.3, -4.2, 270, 'vip'], ['vipsofa', 8.4, -9.4, 0, 'vip'], ['viptable', 10.7, -5.8, 90, 'vip'], ['viptable', 8.4, -7.9, 0, 'vip'],
      ['vipsofa', 12.3, 3, 270, 'table'], ['viptable', 10.7, 3, 90, 'table'], ['vipsofa', 7.6, 5.4, 180, 'table'], ['viptable', 7.6, 3.9, 0, 'table'],
      ['counter', -3.7, 7.5, 90, 'desk'], ['photowall', 3.4, 6.2, 0, 'photo'], ['plant', 4.6, 9.6],
      ['wc', 7, 9.2, 180, 'toilet'], ['wc', 9, 9.2, 180, 'toilet'], ['wc', 11, 9.2, 180, 'toilet'], ['basins', 11, 6.4, 0],
      ['spraymat', 0, -6.1, 0, 'spray'], (vip ? ['ropepost', 4.3, -3.6, 90, 'rope'] : ['ropepost', 5, -1.8, 90, 'rope']), ...S.items],
    stations: [
      { id: 'dance', label: 'Dance floor', pattern: '^Dance floor|dance battle', at: [0, -1.8] }, { id: 'spray', label: 'Spray money', pattern: '^Spray money', at: [0, -5.9] }, { id: 'dj', label: 'DJ booth', pattern: '^DJ booth', at: [2.6, -7.4] },
      { id: 'bar', label: 'Bar', pattern: '^Bar:', at: [-9.2, -3] }, { id: 'table', label: 'Bottle service', pattern: '^Bottle service', at: [9.2, 3] },
      { id: 'vip', label: 'VIP lounge', pattern: '^VIP lounge', at: [9.4, -5] }, { id: 'rope', label: 'VIP rope', pattern: '^VIP rope', at: [4.1, -1.8] },
      { id: 'desk', label: 'Front desk', pattern: '^Front desk', at: [-2.6, 7.5] }, { id: 'photo', label: 'Photo wall', pattern: '^Photo wall', at: [3.2, 7.5] }, { id: 'toilet', label: 'Toilets', pattern: 'toilet', at: [9, 7.6] }, S.station],
    people: [
      [0, -9.4, 0, 'stand', 'dj', 'spin'], [-11.7, -4.4, 90, 'stand', 'bartender', 'cook'], [-11.7, -1.4, 90, 'stand', 'bartender', 'idle'], [-4.45, 7.5, 90, 'stand', 'hostess', 'idle'],
      [1.75, 6.8, 0, 'stand', 'bouncer', 'idle'], [5.7, -3.2, 270, 'stand', 'bouncer', 'idle'],
      ...crowd.map(([x, z], i) => [x, z, (i * 97) % 360, 'stand', 'clubber', 'dance']),
      [-7.4, -7.5, 180, 'stand', 'clubber', 'chat'], [-7.9, 3.6, 90, 'stand', 'clubber', 'chat'], [-6.5, 3.6, 270, 'stand', 'clubber', 'cheer'],
      [12.2, -7.0, 270, 'sit', 'clubber', 'chat'], [8.0, -9.3, 0, 'sit', 'clubber', 'phone'], [12.2, 2.6, 270, 'sit', 'clubber', 'chat'], ...S.people],
  }] };
}
