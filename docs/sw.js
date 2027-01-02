/* Offline support. Serves the cached copy at once and refreshes it in the background,
   so an update shows up the next time the app is opened. */
const CACHE = 'thali-72a7167a2b65';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'foods.webp', 'zxing.js', 'products.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('thali-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(key, {ignoreSearch: true})) || fetch(e.request).then(r => { if (r.ok && /\/body\/\w+\.webp$/.test(new URL(e.request.url).pathname)) c.put(e.request, r.clone()); return r; })));   // the body drawing is kept once it has been seen
});
