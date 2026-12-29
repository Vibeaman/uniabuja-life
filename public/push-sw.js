// Shows notifications and opens the game when one is tapped. It keeps no copy of the game and never
// touches its downloads, so an update always arrives straight away.
const GO = /^(chats(:[a-z][a-z0-9_]{2,19})?|love|ludo)$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data.json(); } catch { /* show something, or the phone complains */ }
  const text = (v, other, n) => (typeof v === 'string' && v ? v.slice(0, n) : other);
  e.waitUntil(self.registration.showNotification(text(m.title, 'UniAbuja Life', 60), { body: text(m.body, 'Something is waiting for you on campus.', 200), icon: '/icon.png', tag: text(m.tag, 'news', 20), renotify: true, data: { go: GO.test(m.go) ? m.go : '' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const go = e.notification.data?.go || '';
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => new URL(c.url).pathname === '/');
    if (open) { open.postMessage({ go }); return open.focus().catch(() => {}); }
    return self.clients.openWindow(go ? '/?go=' + go : '/');
  })());
});
