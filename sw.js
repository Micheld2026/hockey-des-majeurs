// ══════════════════════════════════════════════════════
// SPORTIFY / HDM — Service Worker v21
// Cache offline + Background sync
// ══════════════════════════════════════════════════════
const CACHE_NAME = 'hdm-v21';
const ASSETS = ['/', '/index.html'];

// Install
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — Network first, cache fallback
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('supabase')) return; // Pas de cache Supabase
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Push notifications
self.addEventListener('push', e => {
  const data = e.data?.json() || {};
  e.waitUntil(
    self.registration.showNotification(data.title || 'Hockey des Majeurs', {
      body: data.body || 'Nouvelle notification',
      icon: '/icon-192.png',
      badge: '/icon-72.png',
      data: data,
      vibrate: [100, 50, 100],
      actions: [
        { action: 'confirm', title: '✓ OUI' },
        { action: 'decline', title: '✗ NON' }
      ]
    })
  );
});

// Notification click
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'confirm' && e.notification.data?.confirm_url) {
    e.waitUntil(clients.openWindow(e.notification.data.confirm_url));
  } else {
    e.waitUntil(clients.openWindow('/'));
  }
});
