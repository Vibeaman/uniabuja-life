// Preferences belong to this student. Older saves can omit all these fields.
export const wallpapers = {
  dusk: 'Abuja dusk', lagoon: 'Blue hour', palm: 'Palm grove', bloom: 'Hibiscus',
};
export function wallpaper(s) {
  return Object.hasOwn(wallpapers, s.wallpaper) ? s.wallpaper : 'dusk';
}
export function toggleFavourite(s, id) {
  const favourites = new Set(s.favourites || []);
  if (!favourites.delete(id)) favourites.add(id);
  s.favourites = [...favourites];
}
export function recordAlert(s, t, msg, kind, app = '') {
  // Chat apps already own their unread counters. Mirror those events only once.
  const unread = app !== 'whatsapp' && app !== 'chats';
  (s.inbox ??= []).unshift({ t, msg, kind, app, unread });
  s.inbox.length = Math.min(s.inbox.length, 40);
}
export const unreadAlerts = s => (s.inbox || []).filter(m => m.unread).length;
export function readAlerts(s) {
  for (const m of s.inbox || []) m.unread = false;
}
export function following(s) {
  if (!s.ms || s.ms.day !== s.day) return;
  return s.ms.list.find(m => !m.done && m.id === s.ms.follow);
}
export function toggleFollow(s, id) {
  if (!s.ms || s.ms.day !== s.day || !s.ms.list.some(m => m.id === id && !m.done)) return;
  s.ms.follow = s.ms.follow === id ? null : id;
}
export function activity(id, day) {
  if (day.session?.venue === id) return '🎓 ' + day.session.code;
  if (id === 'sports' && day.football) return '⚽ Five-a-side';
  if (id === 'sports' && day.practice) return '🏃 Track practice';
  if (id === 'mosque' && day.prayer) return 'Friday prayers';
  if (id === 'cafeteria' && day.meal) return '🍲 Meal rush';
  if (id === 'keke' && day.minute >= 390 && day.minute < 1260) return '🛺 Keke service';
  return '';
}
