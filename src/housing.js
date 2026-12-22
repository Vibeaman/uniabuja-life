import { seededName } from './talk.js';
import { addRel, stageOf, FRIEND_PTS } from './social.js';
import { AREAS } from './campus.js';
import { offCampus, RENT, NEPA_BILL, rentLocked } from './upkeep.js';

const cash = n => '₦' + n.toLocaleString('en-NG');
const types = [
  ['Early riser', 'I like a tidy room and a quiet night.', 'tidy', 0.08],
  ['Social organiser', 'If there’s food and music, count me in!', 'host', 0.3],
  ['Practical planner', 'I always keep an extra bucket and a little garri.', 'water', 0.15]
];
export function housemate(s) {
  const name = seededName(`roomie:${s.residence}:${s.name}`, s.gender === 'female' ? 'female' : 'male');
  const index = [...name].reduce((n,c) => n + c.charCodeAt(0), 0) % types.length;
  const [style, quote, favourite, noise] = types[index];
  return {name, style, quote, favourite, noise, points: s.rel?.[name]?.pts || 0};
}

function situation(s) {
  const lodge = offCampus(s);
  const scenes = [
    ['🪣 The tap is running!', 'The queue is growing. Can we fill both buckets before the water stops?',
      ['water','Carry both buckets',6,{energy:-6,hygiene:12},'Two full buckets. We can finally wash up!'],
      ['queue','Keep our place in line',3,{social:5},'You held the spot while I fetched the buckets.']],
    ['🍜 Missing provisions', 'I used your last seasoning cube. I should have asked.',
      ['share','Share supper from your shelf',8,{pantry:-1,hunger:25},'We made a pot of noodles. Next meal is on me.'],
      ['label','Label the shelves together',4,{fun:4},'Your shelf, my shelf. No more mix-ups.']],
    [lodge ? '🧹 Compound clean-up' : '🧹 Hostel inspection', lodge ? 'Everyone is sweeping the compound. Can you help?' : 'The porter is checking rooms. Our floor is a mess.',
      ['tidy','Sweep and mop together',7,{energy:-5,hygiene:10},'Look at that floor shine!'],
      ['sort','Sort the laundry',3,{energy:-2},'At least we can see the bed again.']],
    ['🎶 Visitors tonight', 'My friends want to come over. Where should we meet?',
      ['host','Meet outside for music',6,{fun:12,energy:-4},'Nobody lost sleep and we still had a good time.'],
      ['quiet','Ask for a quiet night',3,{energy:5},'Fair enough. We’ll catch up tomorrow.']],
    ['🥘 Cooking challenge', 'Who makes the best student jollof around here?',
      ['cook','Enter together with one food pack',8,{pantry:-1,hunger:20,fun:10},'Smoky rice and crispy onions. Even the judges asked for seconds.'],
      ['judge','Join the tasting panel',3,{fun:7},'Three pots, one winner. The debate is still going.']]
  ];
  return scenes[(s.day - 1) % scenes.length];
}

const labels = {pantry:'food pack', energy:'energy', hygiene:'hygiene', hunger:'food', social:'social', fun:'fun'};
const gain = (mate, choice) => choice[2] + (choice[0] === mate.favourite ? 3 : 0);
const affordable = (s, fx) => Object.entries(fx).every(([key,n]) => n >= 0 || s[key] >= -n);
const inside = (s, room) => room === s.residence && !rentLocked(s);
const canSplit = (s, mate) => offCampus(s) && mate.points >= 10 && s.nepaBill?.amount > 0 && !s.nepaBill.paid && !s.nepaBill.sharedBy;

export function housingAction(s, command, room) {
  const [day, id, sem] = command.split(':');
  if (+day !== s.day) return;
  const mate = housemate(s);
  if (id === 'split') {
    const bill = s.nepaBill;
    if (!canSplit(s,mate) || +sem !== bill.sem) return;
    // The housemate pays the provider directly. Both payment routes use the remaining balance.
    bill.contribution = Math.floor(bill.amount / 2);
    bill.amount -= bill.contribution;
    bill.sharedBy = mate.name;
    return mate.name + ' paid ' + cash(bill.contribution) + '. Your share is ' + cash(bill.amount) + '.';
  }
  if (!inside(s, room) || s.homeChoice?.day === s.day) return;
  const choice = situation(s).slice(2).find(c => c[0] === id);
  if (!choice || !affordable(s,choice[3])) return;
  for (const [key,n] of Object.entries(choice[3])) s[key] = n < 0 ? s[key] + n : Math.min(100, (s[key] || 0) + n);
  const message = addRel(s,mate.name,gain(mate,choice),offCampus(s) ? 'Housemate' : 'Roommate');
  s.homeChoice = {day:s.day, reply:choice[4]};
  return message || choice[4];
}

export function housingApp(s, esc, room) {
  const mate = housemate(s), [title,line,...choices] = situation(s);
  const lodge = offCampus(s), bill = s.nepaBill;
  const buttons = choices.map(c => {
    const effects = Object.entries(c[3]).map(([k,v]) => (v > 0 ? '+' : '') + v + ' ' + labels[k]);
    return `<button data-house="${s.day}:${c[0]}" ${inside(s, room) && affordable(s,c[3]) ? '' : 'disabled'}>${c[1]}
      <small>+${gain(mate,c)} base friendship · ${effects.join(' · ')}</small></button>`;
  }).join('');
  return `<section class="home-life housing"><header>${lodge ? 'OFF CAMPUS · HOUSEMATE' : 'HOSTEL · ROOMMATE'}
    <h2>${esc(mate.name)} · ${mate.style}</h2>“${mate.quote}”
    <p>${stageOf(mate.points)} · ${mate.points} points</p>
    ${mate.points < FRIEND_PTS ? `<progress aria-label="Friendship" value="${mate.points}" max="${FRIEND_PTS}"></progress> ${FRIEND_PTS - mate.points} to friendship` : ''}</header>
    <article><strong>${title}</strong>${s.homeChoice?.day === s.day ? `<p>${esc(s.homeChoice.reply)}</p>New story tomorrow` :
      `<p>${line}</p>${!inside(s, room) ? (rentLocked(s) ? 'Pay overdue rent to get back inside.' : 'Enter your residence to take part.') : 'Pick one today'}${buttons}`}</article>
    ${lodge && bill ? `<article><strong>💡 Electricity · ${bill.paid ? 'Paid' : cash(bill.amount) + ' left'}</strong>
      ${bill.sharedBy ? `<p>${esc(bill.sharedBy)} contributed ${cash(bill.contribution)}.</p>` : ''}
      ${bill.paid ? '' : `<p>Due Day ${bill.due}</p>${canSplit(s,mate) ? `<button data-house="${s.day}:split:${bill.sem}">Split equally with ${esc(mate.name)}</button>` : !bill.sharedBy ? 'Reach 10 friendship points to split the bill.' : ''}`}</article>` : ''}
    ${lodge ? '<button data-app="wallet">Open OPay →</button>' : ''}
    <details class="perk-list"><summary>🏘️ Compare off-campus lodges</summary>
      ${AREAS.map(a => `<article><strong>${a.name}${s.residence === a.id ? ' · Home' : ''}</strong>
        <p>${cash(RENT[a.id])} rent per session<br>${cash(NEPA_BILL[a.id])} electricity per semester</p>Base trip · ${cash(a.fare)} · ${a.mins} min</article>`).join('')}
    </details><button data-app="room">My Room →</button></section>`;
}
