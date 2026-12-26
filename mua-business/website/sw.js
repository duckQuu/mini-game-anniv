/* by.reikaa studio: keeps the app working offline. Always tries the network first, so updates arrive. */
const CACHE = 'byreikaa-v1';
const SHELL = ['app.html', 'app.css', 'common.js', 'app-core.js', 'app-screens.js', 'app-forms.js', 'app-studio.js', 'manifest.webmanifest',
  'assets/wordmark-dark.png', 'assets/monogram-dark.png', 'assets/icon-192.png', 'assets/favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok && new URL(req.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});
