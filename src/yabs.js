// Yabbing real players. Only these ready-made lines can be sent, by number, so nobody can type an insult.
// Never about looks, tribe, religion, money or the body. Only ever add lines at the end: the number is what travels.
export const PLAYER_YABS = [
  'Your shoe has seen three VCs.', 'NEPA is more reliable than you.', 'You have been “on your way” since Monday.', 'If sleeping was a course, you would be the lecturer.', 'Even Google is tired of your questions.',
  'You read all night and still asked if there is a test.', 'You greet the keke man better than your HOD.', 'The library has never met you. It has only heard of you.', 'You type “I’m outside” from your bed.', 'Mama Gate asked me if you have graduated.',
  'Your voice note is longer than our timetable.', 'You were in the group project the way salt is in tea.', 'You clap for the lecturer and still don’t know the course.', 'You trek like somebody is pushing you.', 'Your Ludo token has never left the house.',
  'You enter class when they are sharing attendance.', 'You say “last one” in every argument.', 'Your alarm rings and the whole hostel wakes up except you.', 'You study with your eyes closed. It’s called sleeping.', 'Your “five minutes” has its own time zone.',
  'You joined the queue and forgot what they are selling.', 'You borrow a pen in every exam since 100 level.', 'The course rep has muted YOU.', 'You ask “which class are we in?” inside the class.',
];
export const yabText = (n) => PLAYER_YABS[n] || '';
// Three to choose from, different each time you ask for others.
export function pickYabs(turn = 0, seed = 0) { const at = (seed * 7 + turn * 3) % PLAYER_YABS.length; return [0, 1, 2].map((i) => (at + i) % PLAYER_YABS.length); }
export const YAB_WHY = { away: 'They have moved away. Get closer and try again.', off: 'They have turned yabs off.', enough: 'That’s two already. Wait for them to yab you back.', slow: 'Easy! Let them breathe small.', hidden: 'You are hidden. Show yourself first, under ••• and Players.', lost: 'You are not connected right now. Try again in a moment.' };
