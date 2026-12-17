// Bump CACHE_VERSION on every deploy, since this is what makes installed copies pick up the new build.
const CACHE_VERSION = 'volley-gauntlet-v13';
const LEGACY = ['vg-v1','vg-v2','vg-v3','vg-v4','vg-v5','vg-v6','vg-v7','vg-v8','vg-v9','vg-v10','vg-v11','vg-v12'];
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('volley-gauntlet-') && k !== CACHE_VERSION) || LEGACY.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// The game page tries the network first so updates arrive, and falls back to the saved copy offline.
// Everything else comes from the cache first.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE_VERSION).then(c => c.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
