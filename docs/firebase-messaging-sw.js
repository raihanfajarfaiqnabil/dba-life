/* Service Worker PWA + Firebase Cloud Messaging (Web Push) untuk DBA Life */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const CACHE = 'dbalife-v4';
const SHELL = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png', '/assets/css/app.css'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const cl = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); }
      return r;
    }).catch(() => caches.match(e.request))
  );
});

try {
  firebase.initializeApp({
    apiKey: "AIzaSyCq2DWdK4M20KvZ-5m51nsrlVn5vi7_YUo",
    authDomain: "evermoreproject23.firebaseapp.com",
    databaseURL: "https://evermoreproject23-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "evermoreproject23",
    storageBucket: "evermoreproject23.firebasestorage.app",
    messagingSenderId: "906519048038",
    appId: "1:906519048038:web:cdfd75b7335a09871a22a7"
  });
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage(payload => {
    const n = payload.notification || {};
    const title = n.title || payload.data?.title || 'DBA Life';
    const body = n.body || payload.data?.body || 'Ada tugas baru atau pengingat menunggumu!';
    self.registration.showNotification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: payload.data?.tag || 'dbalife-push',
      data: { url: payload.data?.url || '/' }
    });
  });
} catch (e) { console.warn('FCM SW init:', e); }

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = e.notification.data?.url || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if (c.url.includes(location.origin) && 'focus' in c) return c.focus();
      return self.clients.openWindow(target);
    })
  );
});
