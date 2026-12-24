// Çevrimdışı çalışma ve kendiliğinden güncelleme.
// Oyun sayfası: önce ağdan (değişmediyse sunucu yalnızca "aynı" der), ağ yoksa ya da çok yavaşsa kayıtlı kopyadan açılır.
const K = 'bfs-1', D = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(K).then(c => Promise.all(D.map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(u, r)))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k !== K).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('surum.json')) return;
  const oyun = q.mode === 'navigate' || u.href === self.registration.scope, ad = oyun ? './' : q;
  const ag = fetch(oyun ? self.registration.scope : q, { cache: q.cache === 'reload' ? 'reload' : 'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(K); await c.put(ad, r.clone()); } return r; });
  e.respondWith((async () => {
    const eski = await caches.match(ad); if (!eski) return ag; if (!oyun) { ag.catch(() => { }); return eski; }
    if (q.cache === 'reload') return ag.catch(() => eski);
    return Promise.race([ag.catch(() => eski), new Promise(t => setTimeout(t, 5000, eski))]); })()); e.waitUntil(ag.catch(() => { }));
});
