// שומר את קבצי האפליקציה בטלפון, כדי שהיא תיפתח גם בלי רשת.
const V = 'shop-v2';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const FILES = ['./', './index.html', './config.js', './items.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  FB + 'firebase-app.js', FB + 'firebase-auth.js', FB + 'firebase-firestore.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === location.origin;
  if (!own && !r.url.startsWith(FB)) return;            // סנכרון מול Firebase עובר ישר לרשת
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: own });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }           // מהטלפון מיד, ועדכון ברקע
    return (await net) || (r.mode === 'navigate' ? c.match('./index.html') : Response.error());
  }));
});
