// keeps the game on the phone so it opens without a connection. The page is checked for a newer version each time
const V = 'game-353a90fa54.bin', C = 'ifs-app', KEEP = ['./', 'manifest.json', 'icon-192.png', V];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(KEEP))); });
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(C); for (const r of await c.keys()) if (/game-\w+\.bin$/.test(r.url) && !r.url.endsWith(V)) await c.delete(r); await self.clients.claim(); })()));
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\.bin$/.test(r.url)) return e.respondWith((async () => { const c = await caches.open(C), h = await c.match(r); if (h) return h; const n = await fetch(r); if (n.ok) await c.put(r, n.clone()); return n; })());
  const key = r.mode === 'navigate' ? './' : r; e.respondWith((async () => { const c = await caches.open(C), net = fetch(r, { cache: 'no-cache' }).then(async n => { if (n.ok) await c.put(key, n.clone()); return n; }), old = await c.match(key); if (!old) return net; return Promise.race([net.catch(() => old), new Promise(s => setTimeout(() => s(old), 3000))]); })()); });
