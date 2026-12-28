// "Still here", once a minute while the game is open and on screen. Lets the owner see who is online and
// how long people play. Only a short summary goes along: never chats, email or real location.
const text = (v, n = 40) => String(v ?? '').slice(0, n), whole = (v) => Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.round(Number(v)) || 0));
export const PING_EVERY = 60000;
export const aboutStudent = (s, { faculty = '', level = 100, place = '' } = {}) => ({ n: text(s.name), f: text(faculty), d: text(s.dept), l: whole(level), y: whole(s.day), m: whole(s.money), s: whole(s.savings), p: text(place) });
