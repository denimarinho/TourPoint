const C = 'tourpoint-v22';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon.svg', './icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.includes('overpass') || u.hostname.includes('wikipedia')) return;
  // Rede primeiro (sempre a versão mais nova); cache só quando estiver sem internet.
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && (u.origin === location.origin || u.hostname.includes('unpkg') || u.hostname.includes('tile.openstreetmap'))) {
      const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp));
    }
    return res;
  }).catch(() => caches.match(e.request)));
});
