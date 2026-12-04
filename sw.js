/* Activity Diary service worker
   Strategy: precache the app shell, then stale-while-revalidate.
   The app opens instantly offline; a fresh copy is fetched in the background
   and used on the next launch. Bump CACHE only if you rename/remove shell files. */
'use strict';
const CACHE = 'activity-diary-v2';
const SHELL = [
  './', './index.html', './manifest.json', './icon.svg',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', ev => {
  ev.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('activity-diary-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Every page navigation is the single-page app. Share links live in the #hash, which never reaches the network.
  const key = req.mode === 'navigate' ? './index.html' : req;
  ev.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res.ok && res.type === 'basic' && !res.redirected) cache.put(key, res.clone());
      return res;
    }).catch(() => hit || Response.error());
    if (hit) { ev.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
