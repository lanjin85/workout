const CACHE = 'lanjin-workout-v5-pwa-1';
const root = new URL('./', self.registration.scope);
const app = new URL('index.html', root).href;
const assets = ['index.html','manifest.json','pwa.js','icon-192.png','icon-512.png'].map(p => new URL(p, root).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('lanjin-workout-v5-pwa-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== root.origin) return;
  if (req.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === new URL(app).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req);
        if (!response.ok) throw Error('Network response unavailable');
        await cache.put(app, response.clone());
        return response;
      } catch (err) {return (await cache.match(app)) || Response.error();}
    })());
  } else if (assets.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {const response = await fetch(req); if (!response.ok) throw Error('Asset unavailable'); await cache.put(req, response.clone()); return response;}
      catch {return (await cache.match(req)) || Response.error();}
    })());
  }
});
