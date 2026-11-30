/* いちど開いたデータを端末に保存し、次からは通信なしでも遊べるようにする（Web版用） */
const CACHE = 'byunbyun-f61fca1c76';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './audio/manifest.json']).catch(() => { }))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const page = r.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(r.url).pathname);
  e.respondWith(caches.open(CACHE).then(async (c) => {
    if (page) { try { const res = await fetch(r, { cache: 'no-store' }); if (res.ok) c.put(r, res.clone()).catch(() => { }); return res; } catch (err) { const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit; throw err; } } /* ページ本体は毎回ネットから新しい版を取り、つながらないときだけ保存分を使う */
    const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit; const res = await fetch(r); if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => { }); return res; })); });
