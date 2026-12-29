// The six questions at the gate. Every answer quietly adds to a personality and a dream, and the shadow turns
// into a student who fits them. Each place in the story has three questions, so "New question" has somewhere to go.
// Pure (no DOM or 3D).
import { TRAITS, DREAMS } from './career.js';
import { lookFor, normaliseAppearance } from './wardrobe.js';

// [picture, question, [[answer, trait, dream, second dream] x 4]]
export const STORY = [
  [
    ['sunrise', 'It’s 7 AM on your first day and you’re standing at the gate. What do you do first?', [['Find my lecture hall before anybody', 'bookworm', 'attendance', 'firstclass'], ['Look for food', 'foodie', 'cooking', 'explorer'], ['Greet everybody in the line', 'butterfly', 'circle', 'president'], ['Count the money I have left', 'hustler', 'saver', 'rich']]],
    ['bag', 'Your mum asks what is inside that heavy bag. What is it?', [['Books and a timetable', 'bookworm', 'study', 'deadlines'], ['A speaker. A big one', 'party', 'celeb', 'games'], ['Things to sell', 'hustler', 'mogul', 'business'], ['My own bedsheet and air freshener', 'neat', 'decor', 'collector']]],
    ['map', 'Somebody asks you for directions. You don’t know the way too.', [['We’ll find it together', 'butterfly', 'helper', 'explorer'], ['Point with confidence and pray', 'street', 'influence', 'celeb'], ['Check the map twice', 'neat', 'sleuth', 'certified'], ['Race them there', 'fit', 'fitness', 'versatile']]],
  ], [
    ['money', 'You see ₦5,000 on the ground near the cafeteria.', [['Ask around for the owner', 'butterfly', 'helper', 'office'], ['Buy goods and turn it to ₦10,000', 'hustler', 'mogul', 'business'], ['Suya for everybody!', 'party', 'circle', 'celeb'], ['Save it before I see suya', 'street', 'saver', 'rich']]],
    ['rice', 'Sapa has landed. You have ₦700 till Friday.', [['Cook one big pot and stretch it', 'foodie', 'cooking', 'saver'], ['Find work today', 'hustler', 'shifts', 'boss'], ['I know somebody that knows somebody', 'street', 'business', 'sleuth'], ['Read. Hunger can’t enter a closed book', 'bookworm', 'study', 'firstclass']]],
    ['biz', 'Somebody brings you a “sure business”. Pay ₦20,000 and wait.', [['Ask ten questions first', 'street', 'sleuth', 'office'], ['Start my own instead', 'hustler', 'boss', 'mogul'], ['No thanks, I’ll work with my hands', 'fit', 'shifts', 'saver'], ['Build a better version online', 'owl', 'tech', 'creative']]],
  ], [
    ['candle', 'It’s 1 AM and NEPA has taken light. Where are you?', [['Reading with my torch', 'owl', 'study', 'distinction'], ['In the corridor, where the gist is', 'butterfly', 'love', 'influence'], ['Asleep since nine', 'neat', 'attendance', 'deadlines'], ['Turning it into a party', 'party', 'games', 'celeb']]],
    ['party', 'What is your perfect Friday night?', [['Dancing till my feet resign', 'party', 'celeb', 'influence'], ['Cooking for my friends', 'foodie', 'cooking', 'love'], ['Making something: a beat, a design, a story', 'owl', 'creative', 'writing'], ['Five-a-side under the floodlight', 'fit', 'fitness', 'circle']]],
    ['moon', 'You can’t sleep. What’s on your mind?', [['An idea that won’t leave me', 'owl', 'tech', 'certified'], ['Somebody I like', 'butterfly', 'love', 'decor'], ['Tomorrow’s test', 'bookworm', 'distinction', 'firstclass'], ['Money', 'hustler', 'rich', 'saver']]],
  ], [
    ['heart', 'Your roommate is crying. What do you do?', [['Sit with them', 'butterfly', 'helper', 'circle'], ['Make them food', 'foodie', 'love', 'cooking'], ['Make them laugh', 'party', 'games', 'celeb'], ['Go and face whoever did it', 'street', 'office', 'president']]],
    ['whatsapp', 'The course rep is collecting dues and nobody knows where the money goes.', [['Contest for the post', 'street', 'president', 'office'], ['Write about it and post it', 'owl', 'writing', 'influence'], ['Gather proof, quietly', 'neat', 'sleuth', 'certified'], ['Face my books', 'bookworm', 'distinction', 'attendance']]],
    ['friends', 'Group project. Four strangers and you.', [['I end up doing all of it', 'bookworm', 'firstclass', 'deadlines'], ['I share the work and chase everybody', 'neat', 'deadlines', 'boss'], ['I design the slides', 'owl', 'creative', 'tech'], ['I bring snacks and good vibes', 'foodie', 'circle', 'love']]],
  ], [
    ['tree', 'A free Saturday. Finally! What’s the plan?', [['Walk somewhere I’ve never been', 'fit', 'explorer', 'collector'], ['Rearrange my room', 'neat', 'decor', 'collector'], ['Ludo in the hostel, winner stays', 'party', 'games', 'circle'], ['Learn something online', 'owl', 'certified', 'tech']]],
    ['flag', 'You can join only one club. Which one?', [['The press club', 'owl', 'writing', 'influence'], ['The sports team', 'fit', 'fitness', 'versatile'], ['Student government', 'butterfly', 'president', 'office'], ['The business club', 'hustler', 'business', 'boss']]],
    ['phone', 'Why do your friends always call you?', [['To fix something', 'owl', 'versatile', 'tech'], ['For gist', 'butterfly', 'influence', 'sleuth'], ['For shortcuts', 'street', 'explorer', 'collector'], ['To ask if I’ve cooked', 'foodie', 'cooking', 'helper']]],
  ], [
    ['mortar', 'It’s convocation day. What are they saying about you?', [['“First class! I’m not surprised”', 'bookworm', 'firstclass', 'distinction'], ['“That one? Already rich”', 'hustler', 'rich', 'mogul'], ['“Everybody knows them”', 'party', 'celeb', 'president'], ['“They did everything in this school”', 'fit', 'versatile', 'explorer']]],
    ['star', 'What must you carry out of this school?', [['A result with no carryover', 'neat', 'attendance', 'certified'], ['Friends for life', 'butterfly', 'circle', 'love'], ['A name people remember', 'street', 'influence', 'president'], ['An album full of memories', 'foodie', 'collector', 'decor']]],
    ['speaker', 'They hand you the microphone in front of the whole school.', [['Make them laugh', 'party', 'creative', 'games'], ['Promise to fix the hostels', 'street', 'office', 'president'], ['Say thank you and sit down', 'neat', 'shifts', 'deadlines'], ['Sell something', 'hustler', 'business', 'shifts']]],
  ],
];
export const QUESTIONS = STORY.length;
// `picks`: one [variant, answer] for each question. Ties go to what was answered first.
export function whoAreYou(picks) {
  const t = new Map(), d = new Map(), add = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
  picks.forEach(([v, a], i) => { const [, trait, dream, also] = STORY[i][v][2][a]; add(t, trait, 2); add(d, dream, 3); add(d, also, 2); });
  const top = (m) => [...m.entries()].sort((x, y) => y[1] - x[1]).map(([k]) => k), traits = top(t).slice(0, 2);
  // Somebody who answered everything the same way still has a second side.
  if (traits.length < 2) traits.push(({ bookworm: 'owl', owl: 'bookworm', hustler: 'street', street: 'hustler', party: 'butterfly', butterfly: 'party', foodie: 'butterfly', neat: 'bookworm', fit: 'street' })[traits[0]]);
  return { traits, dream: top(d)[0] };
}
const KIND = { bookworm: 'a real reader', hustler: 'always finding a way', butterfly: 'everybody’s friend', party: 'the life of the place', neat: 'neat and organised', fit: 'full of energy', owl: 'at your best at night', foodie: 'never far from food', street: 'sharp and hard to cheat' };
export function introduce({ traits, dream }) {
  const D = DREAMS.find((x) => x.id === dream), T = traits.map((id) => TRAITS.find((x) => x.id === id));
  return { title: `${T[0].icon} ${T[0].name} & ${T[1].icon} ${T[1].name}`, line: `You’re ${KIND[traits[0]]}, and ${KIND[traits[1]]}.`, dream: `${D.icon} Your dream: ${D.name}` };
}
// A first look that suits the answers. Only what every new student already owns, and all of it can be changed.
const WEARS = {
  bookworm: () => ({ glasses: 'round', topColor: 'navy', top: 'longsleeve' }), hustler: () => ({ wrist: 'gold', topColor: 'black', bottomColor: 'khaki', bottom: 'jeans' }),
  butterfly: (f) => ({ topColor: f ? 'pink' : 'orange', lips: 'smile' }), party: (f) => ({ topColor: 'purple', glasses: 'shades', ...(f ? { earrings: 'hoops' } : { necklace: 'chain' }) }),
  neat: () => ({ topColor: 'white', bottomColor: 'navy', shoeColor: 'white' }), fit: () => ({ top: 'singlet', bottom: 'joggers', bottomColor: 'black', shoes: 'sneakers', wrist: 'sport', body: 'athletic' }),
  owl: () => ({ topColor: 'grey', bottom: 'joggers', bottomColor: 'black', top: 'longsleeve' }), foodie: () => ({ topColor: 'mustard', lips: 'smile' }), street: (f) => ({ topColor: 'olive', ...(f ? {} : { hat: 'cap' }) }),
};
export function dressFor(gender, traits, rnd = Math.random, modest = false) {
  const f = gender === 'female', base = { ...lookFor(gender, rnd), full: 'none', hat: 'none', glasses: 'none' };
  const look = { ...base, ...WEARS[traits[1]](f), ...WEARS[traits[0]](f) };
  if (look.top === 'singlet' && f) look.top = 'tee';
  if (modest) Object.assign(look, f ? { hat: 'hijab', hijabStyle: 'wrapped', hijabColor: 'match', top: 'longsleeve', bottom: 'longskirt', earrings: 'none' } : { full: 'kaftan', fullColor: 'white', hat: 'kufi' });
  return normaliseAppearance({ ...look, gender });
}
