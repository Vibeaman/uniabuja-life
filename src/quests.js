// Recurring campus characters with favours, quests and drama: your strict HOD, the handout
// plug, the campus photographer and your noisy roommate. Pure (no DOM or 3D): each option
// returns { msg, kind } and changes the save.
import { seededName } from './talk.js';
import { buyHandouts, hasHandouts, openCarryovers, semOf } from './academics.js';
import { addClout, festivalsToday } from './festivals.js';
import { addSkill } from './career.js';
import { addRel } from './social.js';
import { logTx } from './ledger.js';

const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const doneToday = (s, k) => (s.qDone || {})[k] === s.day;
const markDone = (s, k) => { (s.qDone ??= {})[k] = s.day; };
const pay = (s, n, label) => { s.money += n; logTx(s, label, n, 'hustle'); };

export const CHARACTERS = {
  hod: { title: 'Head of Department', look: { hair: 'bald', beard: 'moustache', glasses: 'square', body: 'plus', height: 'average', full: 'senator', fullColor: 'navy', shoes: 'loafers', skin: 'deep' },
    lines: ['Young person, where is your course form?', 'In my department, we do not do "sorting".', 'Attendance is 30 percent of your grade. Don\'t test me.'] },
  plug: { title: 'Handout plug', look: { hair: 'fade', beard: 'stubble', body: 'slim', height: 'tall', top: 'hoodie', topColor: 'black', bottom: 'jeans', shoes: 'sneakers', bag: 'sling', skin: 'brown', hat: 'cap' },
    lines: ['Handout? Past question? I get everything.', 'Same handout, half the price. Abi you no want pass?', 'Don\'t tell your course rep say na me sell am.'] },
  photo: { title: 'Campus photographer', look: { hair: 'boxbraids', body: 'average', height: 'average', top: 'jacket', topColor: 'mustard', bottom: 'jeans', shoes: 'boots', bag: 'tote', skin: 'warm', earrings: 'hoops' },
    lines: ['Smile! No, not like that. Like you won NELFUND.', 'Rag Day pictures go trend, trust me.', 'Your face na money. Make we shoot.'] },
};
export const characterName = (id, s) => (id === 'hod' ? `Prof. ${seededName(`hod:${s.deptCode}`, 'male')}` : id === 'plug' ? 'Femi the Plug' : 'Hadiza Snaps');

// Options for a character. `ctx` carries { registered } etc. from the save.
export function characterOptions(id, s) {
  const sem = semOf(s.day), fest = festivalsToday(s.day).length > 0;
  if (id === 'hod') return [
    { id: 'sign', label: 'Get your course form signed', small: s.registered ? 'Signed forms please your HOD (+2 on tests this semester)' : 'Register your courses at the Senate first',
      disabled: !s.registered || s.hodSigned === sem, done: s.hodSigned === sem,
      run: () => { s.hodSigned = sem; addRel(s, characterName('hod', s), 3, 'HOD'); return { msg: '"Hmm. Good. Now go and read." He signed with a red biro.', kind: 'good', mins: 30 }; } },
    { id: 'advice', label: 'Ask for advice on your courses', small: 'Once a day · +6 Test prep', disabled: doneToday(s, 'hod-advice'),
      run: () => { markDone(s, 'hod-advice'); s.knowledge = Math.min(100, (s.knowledge || 0) + 6); return { msg: '"Read your handouts, attend every class, and stop playing FIFA." Wise words.', kind: 'good', mins: 20 }; } },
    { id: 'waive', label: 'Beg for a carryover waiver', small: openCarryovers(s).length ? 'He rarely agrees…' : 'You have no carryovers', disabled: !openCarryovers(s).length || doneToday(s, 'hod-waive'),
      run: () => { markDone(s, 'hod-waive'); if (Math.random() < 0.08) { openCarryovers(s)[0].cleared = s.day; return { msg: 'He sighed, checked your file and said the marks were wrongly entered. Carryover cleared!', kind: 'good', mins: 30 }; } return { msg: '"Waiver? Go to the Senate and register it like everybody." He pointed at the door.', kind: 'bad', mins: 15 }; } },
  ];
  if (id === 'plug') return [
    { id: 'handouts', label: 'Buy photocopied handouts (40% cheaper)', small: hasHandouts(s) ? 'You have this semester\'s handouts' : 'Cheaper, but pages may be missing', disabled: hasHandouts(s),
      run: () => { const r = buyHandouts(s, { plug: true }); return { msg: r.msg, kind: r.ok ? 'good' : 'bad', mins: 10 }; } },
    { id: 'pastq', label: 'Buy past questions (₦1,500)', small: s.pastQ === sem ? 'Already bought this semester' : '+5 on tests this semester', disabled: s.pastQ === sem || s.money < 1500,
      run: () => { s.money -= 1500; logTx(s, 'Past questions from the plug', -1500, 'school'); s.pastQ = sem; return { msg: 'He handed you a stapled bundle: "Na the same questions dem dey set every year."', kind: 'good', mins: 10 }; } },
    { id: 'sell', label: 'Help him sell handouts (earn ₦1,500)', small: 'Once a day · 1 hour · +Business skill', disabled: doneToday(s, 'plug-sell'),
      run: () => { markDone(s, 'plug-sell'); pay(s, 1500, 'Selling handouts with the plug'); addSkill(s, 'business', 6); return { msg: 'You sold 14 handouts in front of the faculty. +₦1,500', kind: 'good', mins: 60 }; } },
  ];
  if (id === 'photo') return [
    { id: 'shoot', label: 'Book a photoshoot (₦2,500)', small: (s.qDone?.['photo-shoot'] || -99) > s.day - 3 ? 'One shoot every 3 days' : '+8 Clout, your pictures go round campus', disabled: (s.qDone?.['photo-shoot'] || -99) > s.day - 3 || s.money < 2500,
      run: () => { s.money -= 2500; logTx(s, 'Photoshoot', -2500, 'other'); (s.qDone ??= {})['photo-shoot'] = s.day; addClout(s, 8); s.fun = Math.min(100, (s.fun || 0) + 10); return { msg: 'Golden hour, a ring light and 200 pictures. The best one is already on the Gist blog. +8 Clout', kind: 'good', mins: 60 }; } },
    { id: 'assist', label: `Assist at ${fest ? 'today\'s festival' : 'an event'} (earn ${money(fest ? 4000 : 2000)})`, small: 'Once a day · 2 hours · +Creative skill', disabled: doneToday(s, 'photo-assist'),
      run: () => { markDone(s, 'photo-assist'); pay(s, fest ? 4000 : 2000, 'Photography assistant'); addSkill(s, 'creative', 8); addClout(s, 1); return { msg: `You carried the tripod and shot the crowd. +${money(fest ? 4000 : 2000)}`, kind: 'good', mins: 120 }; } },
  ];
  return [];
}

// ---------- The noisy roommate (or neighbour) at night ----------
export function roommateEvent(s, rnd = Math.random) {
  const h = (s.minutes || 0) / 60;
  if (!(h >= 22 || h < 2) || s.roomieDay === s.day || rnd() > 0.2) return null;
  s.roomieDay = s.day;
  const who = seededName(`roomie:${s.residence}:${s.name}`, s.gender === 'female' ? 'female' : 'male');
  return {
    who, line: `${who} is blasting Afrobeats with four friends in your room. It is past midnight.`,
    options: [
      { id: 'join', label: 'Join the jam', small: '+20 Fun, −15 Energy, +friendship', run: () => { s.fun = Math.min(100, (s.fun || 0) + 20); s.energy = Math.max(0, (s.energy || 0) - 15); addRel(s, who, 4, 'Roommate'); return { msg: `You danced till 2am with ${who}. Worth it.`, kind: 'good' }; } },
      { id: 'complain', label: 'Complain politely', small: 'Quiet, but they will not be happy', run: () => { addRel(s, who, -4, 'Roommate'); return { msg: `"Ehen? Okay o." ${who} turned it down and hissed.`, kind: 'warn' }; } },
      { id: 'plugs', label: s.gear?.earplugs ? 'Put in your earplugs' : 'Buy earplugs from the shop (₦300)', small: 'Sleep through it', disabled: !s.gear?.earplugs && s.money < 300,
        run: () => { if (!s.gear?.earplugs) { s.money -= 300; logTx(s, 'Earplugs', -300, 'other'); (s.gear ??= {}).earplugs = true; } return { msg: 'Earplugs in. You can still feel the bass, but you will sleep.', kind: 'good' }; } },
    ],
  };
}
