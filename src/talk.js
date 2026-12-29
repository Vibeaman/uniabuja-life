// People inside buildings: names, what they say, and the small jobs they offer.
// Pure game logic (no DOM or 3D) so it can be tested in Node.

// Names follow gender: men get male names, women get female names. Unisex names are left out.
export const MALE_NAMES = ['Chidi', 'Tunde', 'Emeka', 'Musa', 'Ibrahim', 'Yusuf', 'Sani', 'Segun', 'Obinna', 'Danjuma', 'Kabir', 'Nnamdi', 'Garba', 'Femi',
  'Ikenna', 'Abdullahi', 'Babatunde', 'Chukwudi', 'Olumide', 'Suleiman', 'Ahmed', 'Kayode', 'Bello', 'Victor', 'Samuel'];
export const FEMALE_NAMES = ['Aisha', 'Zainab', 'Fatima', 'Ngozi', 'Kemi', 'Amaka', 'Hauwa', 'Halima', 'Funke', 'Ifeoma', 'Rukayya', 'Bisi', 'Chiamaka', 'Maryam',
  'Adaeze', 'Folake', 'Hadiza', 'Nkechi', 'Yetunde', 'Amina', 'Chioma', 'Blessing', 'Esther', 'Precious', 'Grace'];
export const NAMES = [...MALE_NAMES, ...FEMALE_NAMES];
export const nameGender = (name) => (FEMALE_NAMES.includes(name) ? 'female' : MALE_NAMES.includes(name) ? 'male' : null);

export const ROLES = {
  student: { title: 'Student', lines: ['Abeg, which course you dey offer?', 'This GST lecture no be here o.', 'Light don come? I wan charge my phone.', 'Who get the past questions for test?', 'Hostel water don finish again.', 'I hear say the ASUU strike go soon finish.'] },
  porter: { title: 'Hostel porter', lines: ['Sign the visitors book before you go up.', 'No cooking with hot plate inside room o!', 'Your parcel dey here since morning.', 'Lights out by midnight, hope you hear.'] },
  cook: { title: 'Cook', lines: ['Food don ready, come chop.', 'Who finish my pepper?', 'Today na jollof special.', 'Make you wash plate after use o.'] },
  lecturer: { title: 'Lecturer', lines: ['Read chapter four before Thursday.', 'Attendance is compulsory for this course.', 'My office hours are on the notice board.', 'Do not copy assignments. I will know.'] },
  librarian: { title: 'Librarian', lines: ['Quiet, please. This is a library.', 'Return that book within two weeks.', 'The e-library password changed this morning.', 'No eating between the shelves.'] },
  clerk: { title: 'Office staff', lines: ['Come back after lunch.', 'Bring two passport photographs.', 'The queue starts from that door.', 'Your file is with the HOD.'] },
  nurse: { title: 'Nurse', lines: ['Drink plenty water in this heat.', 'Sleep well, you look tired.', 'Wash your hands before you eat.', 'Next patient, please.'] },
  patient: { title: 'Patient', lines: ['Malaria no be small thing o.', 'Nurse say I go fit go home tomorrow.'] },
  seller: { title: 'Trader', lines: ['Customer, wetin you wan buy?', 'Na fresh one, I just bring am.', 'I fit reduce small for you.', 'Come back tomorrow, more go dey.'] },
  driver: { title: 'Keke driver', lines: ['Where you dey go? Enter make we move.', 'Fuel price don go up again o.', 'Na last seat remain, come quick.'] },
  mamagate: { title: 'Dress code inspector', lines: ['A decent student is known by the hair on his head.', 'In my time, we did not carry bush on our heads to lectures!', 'I have been sitting at this gate since 2009. I have seen everything.', 'If your hair is longer than my patience, you will not pass.', 'Good morning is free. Greet your elders.', 'My cane is not for beating. It is for pointing at offenders.'] },
  security: { title: 'Security', lines: ['Show your ID card, please.', 'Gate closes at ten tonight.', 'No loitering here after dark.'] },
  coach: { title: 'Coach', lines: ['Warm up before you play!', 'We need strikers for the inter-faculty cup.', 'Three laps, no excuses.'] },
  leader: { title: 'SUG official', lines: ['Come for the meeting on Friday.', 'We are fighting for better hostel water.', 'Vote wisely this election.'] },
  imam: { title: 'Imam', lines: ['Assalamu alaikum. You are welcome here.', 'Make your ablution well before you pray.', "The study circle meets after Asr. Come and join us.", 'Be patient with your exams. Hard work and prayer go together.'] },
  dj: { title: 'DJ', lines: ['Request na twenty k and above, my guy.', 'If the floor is empty, blame NEPA, not me.', 'You wan make I call your name? Bring something.', 'This next one go finish una.'] },
  bartender: { title: 'Bartender', lines: ['Chapman or something stronger?', 'Drink water too, abeg.', 'That bottle on top? E don pass your school fees.', 'Tips are welcome, thank you.'] },
  bouncer: { title: 'Bouncer', lines: ['Easy. Everybody will enter.', 'No pass, no VIP. Simple.', 'Eighteen and above. Show me ID.', 'Fight inside and you sleep outside.'] },
  hostess: { title: 'Hostess', lines: ['Welcome! Table or bar?', 'We need waiters tonight if you want work.', 'Big Dorime? I will arrange the girls and the lights.', 'Enjoy your night.'] },
  clubber: { title: 'Clubber', lines: ['This DJ is mad!', 'My 8am lecture will hear it tomorrow.', 'I came with ₦10k. I am drinking water.', 'Who is that person spraying money?', 'My feet are finished but I am not going home.', 'They just did Dorime for table four!'] },
  neighbour: { title: 'Neighbour', lines: ['Abeg reduce your music small.', 'NEPA take light again, generator dey?', 'Landlord say rent go increase.'] },
};

// One small daily job per person. Money is modest so it never replaces hustles.
const HELP = {
  student: { label: 'Study together for 30 min', mins: 30, fx: { knowledge: 3, social: 4 }, msg: 'You compared notes. Two heads are better than one.' },
  porter: { label: 'Help the porter sort parcels', mins: 30, earn: 400, fx: { energy: -4 }, msg: 'Parcels sorted. The porter tipped you ₦400.' },
  cook: { label: 'Help wash the pots', mins: 30, earn: 500, fx: { energy: -5, hunger: 10 }, msg: 'Pots shining. You got ₦500 and a plate of food.' },
  lecturer: { label: 'Ask a question after class', mins: 20, fx: { knowledge: 4 }, msg: 'The lecturer explained it again, slowly this time.' },
  librarian: { label: 'Help shelve returned books', mins: 40, earn: 400, fx: { knowledge: 2, energy: -4 }, msg: 'Books shelved. +₦400 and you found a useful textbook.' },
  clerk: { label: 'Help file some papers', mins: 40, earn: 500, fx: { energy: -5 }, msg: 'Files sorted. +₦500.' },
  nurse: { label: 'Ask for health tips', mins: 15, fx: { energy: 3 }, msg: 'Drink water, sleep well, eat fruit. Noted.' },
  patient: { label: 'Keep the patient company', mins: 20, fx: { social: 5 }, msg: 'They smiled for the first time today.' },
  seller: { label: 'Help arrange the stall', mins: 30, earn: 300, fx: { hunger: 8, energy: -3 }, msg: 'Stall arranged. ₦300 and a small snack.' },
  driver: { label: 'Help wash the keke', mins: 30, earn: 400, fx: { hygiene: -8, energy: -4 }, msg: 'Keke clean. +₦400.' },
  mamagate: { label: 'Fetch Mama Gate a cold sachet of water', mins: 10, cost: 50, fx: { social: 2 }, friend: 'Mama Gate', msg: '"Thank you my child." She drank it in one go. She is softening.' },
  security: { label: 'Help direct visitors', mins: 30, earn: 300, fx: { social: 3, energy: -3 }, msg: 'Visitors sorted. +₦300.' },
  coach: { label: 'Help set out the cones', mins: 20, fx: { social: 4, energy: -3 }, msg: 'The coach noticed you. Maybe a spot on the team?' },
  leader: { label: 'Help paste election posters', mins: 30, earn: 400, fx: { social: 6, energy: -4 }, msg: 'Posters up all over. +₦400.' },
  imam: { label: 'Help roll up the prayer mats', mins: 15, fx: { social: 5, energy: -2 }, msg: 'Mats rolled and stacked. The imam prayed for your exams.' },
  dj: { label: 'Hype the DJ', mins: 10, fx: { social: 5, fun: 3 }, msg: '"I feel you!" He pointed at you from the booth.' },
  bartender: { label: 'Help polish the glasses', mins: 20, earn: 500, fx: { energy: -3, social: 3 }, msg: 'Fifty glasses. ₦500 and a free water.' },
  bouncer: { label: 'Greet the bouncer properly', mins: 5, fx: { social: 4 }, msg: '"I will remember your face." That is a good thing.' },
  hostess: { label: 'Help arrange the tables', mins: 20, earn: 500, fx: { energy: -4, social: 3 }, msg: 'Tables set. ₦500 for you.' },
  clubber: { label: 'Take a photo for them', mins: 5, fx: { social: 5 }, msg: 'They took forty. You smiled in two.' },
  neighbour: { label: 'Help carry water up', mins: 20, earn: 200, fx: { energy: -4, social: 3 }, msg: 'Two jerrycans later, +₦200 and a happy neighbour.' },
};

const hashKey = (key) => { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// Each person's gender comes from their id; their name then comes from the matching list.
export const genderOf = (key) => (hashKey(key + ':g') % 2 ? 'female' : 'male');
export function seededName(key, gender = genderOf(key)) {
  const list = gender === 'female' ? FEMALE_NAMES : MALE_NAMES;
  return list[hashKey(key) % list.length];
}
// People in the background, who are never one of the twenty students you get to know (students.js).
const KNOWN = 10; // the first ten of each list are theirs
export const backgroundName = (key, gender = genderOf(key)) => { const list = (gender === 'female' ? FEMALE_NAMES : MALE_NAMES).slice(KNOWN); return list[hashKey(key) % list.length]; };
export const roleOf = (r) => (ROLES[r] ? r : 'student');
export function lineFor(role, n = Math.random()) { const L = ROLES[roleOf(role)].lines; return L[Math.floor(n * L.length) % L.length]; }

function today(s) { if (!s.helped || s.helped.day !== s.day) s.helped = { day: s.day, ids: [] }; return s.helped.ids; }
export const doneToday = (s, id) => today(s).includes(id);
export function markDone(s, id) { const ids = today(s); if (!ids.includes(id)) ids.push(id); }

// The actions offered when you talk to someone. `id` is unique per person and place.
export function talkActions(npc, line) {
  const role = roleOf(npc.role), help = HELP[role];
  return [
    { label: `Gist with ${npc.name}`, mins: 15, fx: { social: 6 }, msg: `${npc.name}: "${line}" (+6 Social)`, chat: true, friend: npc.name, onceId: `gist:${npc.id}`,
      cond: (s) => !doneToday(s, `gist:${npc.id}`), condMsg: () => `You already gisted with ${npc.name} today.` },
    { ...help, onceId: `help:${npc.id}`, cond: (s) => !doneToday(s, `help:${npc.id}`), condMsg: () => `${npc.name} has nothing else for you today.` },
  ];
}
