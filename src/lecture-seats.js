// A class shares its arrival curve across the timetable, the door and offline play.
// Stable per course and day so reloading or leaving the building cannot reroll seats.
export const CAPACITY = 100;
export function seatsFor(s, lesson) {
  let seed = s.day * 97 + lesson.start;
  for (const c of s.faculty + '/' + s.deptCode + '/' + lesson.code) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  const late = s.minutes - lesson.start * 60;
  const initial = 72 + seed % 22;
  const fillsAt = 10 + (seed >>> 5) % 28;
  const arrivals = late < 0 ? initial * Math.max(0, 1 + late / 25) : initial + (CAPACITY - initial) * late / fillsAt;
  const occupied = Math.min(CAPACITY, Math.floor(arrivals));
  return { occupied, free: CAPACITY - occupied, full: occupied === CAPACITY };
}
export const fullMessage = 'Class full · 100/100 seats. Wait outside or choose another activity.';
export const gstSlot = s => ({ code: 'GST', start: Math.floor(s.minutes / 60) });

// Two banks of ten benches, five individual places per bench. The player takes
// the front aisle seat. The remaining places fill in a staggered order.
export const desks = Array.from({ length: 20 }, (_, i) => ({
  x: i % 2 ? 2.65 : -2.65, z: -4.4 + Math.floor(i / 2) * 1.13
}));
export const seats = desks.flatMap(({ x, z }) =>
  [-1.6, -.8, 0, .8, 1.6].map(dx => ({ x: x + dx, z: z + .22 })));
export const studentSeat = seats[4];
export const classmates = seats.filter(p => p !== studentSeat).sort((a,b) =>
  (seats.indexOf(a) * 37 % CAPACITY) - (seats.indexOf(b) * 37 % CAPACITY));
