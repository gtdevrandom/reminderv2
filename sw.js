const CACHE = 'reminders-v1';
const ASSETS = ['/', '/index.html', '/manifest.json'];

// Install & cache
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

// Activate & clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

// Fetch from cache first
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

// Background check: alarm every minute via setInterval in SW
self.addEventListener('message', e => {
  if (e.data?.type === 'PING') {
    checkDueReminders(e.data.reminders);
  }
});

// Push notification from server (optional)
self.addEventListener('push', e => {
  const data = e.data?.json() || { title: 'Rappel', body: 'Vous avez un rappel !' };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🔔</text></svg>',
      tag: data.tag || 'reminder',
      requireInteraction: true,
      actions: [
        { action: 'done', title: '✅ Fait' },
        { action: 'snooze', title: '⏱ +10 min' }
      ]
    })
  );
});

// Notification click handler
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'snooze') {
    // Send snooze info to clients
    self.clients.matchAll().then(clients =>
      clients.forEach(c => c.postMessage({ type: 'SNOOZE', tag: e.notification.tag }))
    );
  } else {
    // Focus or open the app
    e.waitUntil(
      self.clients.matchAll({ type: 'window' }).then(clients => {
        if (clients.length) return clients[0].focus();
        return self.clients.openWindow('/');
      })
    );
  }
});

// Check reminders and fire notifications
function checkDueReminders(reminders = []) {
  const now = Date.now();
  reminders.forEach(r => {
    if (!r.done && r.time <= now && !r.notified) {
      self.registration.showNotification(`⏰ ${r.title}`, {
        body: r.note || 'Rappel !',
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>',
        tag: r.id,
        requireInteraction: true,
        actions: [
          { action: 'done', title: '✅ Fait' },
          { action: 'snooze', title: '⏱ +10 min' }
        ]
      });
    }
  });
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', e => {
  if (e.tag === 'check-reminders') {
    e.waitUntil(
      self.clients.matchAll().then(clients => {
        // If no client open, try to get reminders from IndexedDB
        if (clients.length === 0) {
          // No active window — can't access localStorage, skip
          return;
        }
        clients[0].postMessage({ type: 'REQUEST_REMINDERS' });
      })
    );
  }
});
