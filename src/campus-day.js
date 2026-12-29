import { seatsFor } from './lecture-seats.js';
import { timetable } from './campus.js';
import { notices, VENUE_NAMES } from './academics.js';
import { CLIMATES, climateNow } from './climate.js';

// Use the same day, notice and attendance keys as lectureStatus.
export function campusDay(s) {
  const minute = Math.floor(s.minutes), weekday = (s.day - 1) % 7;
  const { moved, cancelled } = notices(s);
  const lessons = (timetable(s.deptCode)[weekday] || []).map(l => {
    const venue = moved[l.start] || s.faculty, until = l.start * 60 - s.minutes;
    const seats = seatsFor(s, l);
    const status = s.strike > 0 ? 'On strike' : cancelled.includes(l.start) ? 'Cancelled'
      : s.attended === s.day + '-' + l.start ? 'Attended' : seats.full ? 'Class full' : until < -30 ? 'Doors locked' : '';
    return { ...l, seats, venue, place: VENUE_NAMES[venue], moved: !!moved[l.start], until, status };
  });
  const next = lessons.find(l => !l.status);
  const session = lessons.find(l => l.until <= 25 && l.until > -90 && !['Cancelled', 'On strike'].includes(l.status));
  // Short, repeatable showers. Reopening a save cannot change the weather.
  const shower = 720 + ((s.day * 137 + Math.floor(s.day / 5) * 47) % 340);
  const climate = climateNow(s);
  const rain = s.day % 5 < CLIMATES[climate].showers && minute >= shower && minute < shower + 32;
  const practice = !rain && minute >= 360 && minute < 1200;
  const football = practice && minute >= 960 && minute < 1110;
  const night = minute < 360 || minute >= 1320;
  const prayer = weekday === 4 && minute >= 750 && minute < 840;
  const meal = minute >= 420 && minute < 480 || minute >= 720 && minute < 840 || minute >= 1080 && minute < 1260;
  const headline = rain ? '🌧️ Students taking shelter' : night ? '🌙 Hostels settling down'
    : prayer ? 'Friday prayers at the mosque' : football ? '⚽ Five-a-side at Sports Complex'
    : session ? '🎓 ' + session.code + ' · ' + session.place : meal ? '🍲 Cafeteria rush' : 'Campus life';
  return { climate, minute, lessons, next, session, rain, night, practice, football, prayer, meal, headline };
}

export function openVenue(id, m) {
  if (id === 'market') return m >= 400 && m < 1410;
  if (id === 'cafeteria') return m >= 420 && m < 1260;
  if (id === 'library') return m >= 480 && m < 1320;
  return true;
}

export function studentStops(pair, d, home) {
  const { minute, night, session, football, meal, prayer } = d;
  if (night) return [home];
  if (prayer && pair < 2) return ['mosque', home];
  if (session && pair < 3) return [session.venue, home];
  if (pair === 7 && (minute < 390 || minute >= 1260)) return [home];
  if (pair === 7) return ['keke', session?.venue || 'science'];
  if (football && (pair < 5 || pair === 8)) return ['sports', 'sug'];
  if (meal && pair < 8 && (pair >= 4 || !session)) return ['cafeteria', pair % 2 ? 'market' : home];
  const stop = ['library', 'senate', 'sug', 'market', 'library', 'market', 'senate', 'keke', 'market', 'library'][pair];
  return [openVenue(stop, minute) ? stop : 'sug', home];
}
