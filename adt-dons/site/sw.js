// Service worker : rend l'application installable et ouvre la page même avec un réseau faible
const CACHE = 'adt-dons-v1';
const SHELL = ['/', '/config.js', '/logo.webp', '/icon-192.png', '/manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // seulement nos propres fichiers, en GET ; jamais les appels Google / Wave
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // réseau d'abord (pour avoir toujours la dernière version), cache si hors ligne
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
