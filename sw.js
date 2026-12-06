// שומר את קבצי האפליקציה בטלפון, כדי שהיא תיפתח גם בלי רשת.
// בכל עדכון משנים את מספר הגרסה כאן, והאפליקציה מציגה "יש עדכון".
const V = 'shop-v5';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const FILES = ['./', './index.html', './config.js', './items.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  FB + 'firebase-app.js', FB + 'firebase-auth.js', FB + 'firebase-firestore.js'];

self.addEventListener('install', e => {
  // מוריד את הגרסה החדשה ישר מהרשת, בלי עותקים ישנים
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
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
    if (hit) return hit;
    try { return await fetch(r); }
    catch (err) { return r.mode === 'navigate' ? (await c.match('./index.html')) : Response.error(); }
  }));
});
