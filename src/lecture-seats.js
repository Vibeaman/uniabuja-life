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
// A relocated class only reserves its actual venue. Drop-in GST runs on the
// hour at the other faculties and TETFund while their GST action is open.
export function roomLesson(s, session, venue, offersGST) {
  if (session && session.venue === venue) return session;
  if (!offersGST || s.strike > 0 || s.minutes < 480 || s.minutes >= 960) return null;
  const start = Math.floor(s.minutes / 60), until = start * 60 - s.minutes;
  const lesson = { code: 'GST', place: 'Use of English', start, until, venue };
  const seats = seatsFor(s, lesson);
  return { ...lesson, seats, status: seats.full ? 'Class full' : until < -30 ? 'Doors locked' : '' };
}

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

// Fictional teaching staff. The course code, not the room or day, determines
// the instructor, so a venue change doesn't change who teaches the course.
const staff = [
  ['Dr Amaka Nwosu','female',13], ['Prof Musa Danjuma','male',12],
  ['Dr Kemi Afolabi','female',17], ['Dr Chidi Eze','male',5],
  ['Prof Amina Bello','female',23], ['Dr Bassey Ekong','male',9],
  ['Dr Ene Idoko','female',7], ['Prof Tunde Ajayi','male',20],
  ['Dr Safiya Garba','female',19], ['Dr Emeka Okafor','male',15],
  ['Prof Zainab Sani','female',11], ['Dr David Otobo','male',18]
].map(([name,gender,look]) => ({ name, gender, look, short: name.split(' ')[0] + ' ' + name.split(' ')[2] }));

export function lecturerFor(code = 'GST') {
  if (/^GST\b/.test(code)) return staff[0];
  let key = 0;
  for (const c of code) key = (key * 31 + c.charCodeAt(0)) >>> 0;
  return staff[1 + key % (staff.length - 1)];
}

export const rearDoor = 6.94;
export function aislePath(position, z = rearDoor) {
  // Step sideways off the bench first. Even a second tap during that step
  // must not cut diagonally through a desk.
  const path = position.x === 0 ? [] : [{ x:0, z:position.z }];
  path.push({ x:0, z:Math.max(studentSeat.z,Math.min(rearDoor,z)) });
  return path;
}
