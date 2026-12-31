const CACHE_NAME = 'aastanah-v10';
const MAX_TOOLS = 786;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const files = ['./', 'index.html', 'manifest.json'];
    for (const file of files) {
      try { await cache.add(file); } catch (e) {}
    }
    let misses = 0;
    for (let i = 1; i <= MAX_TOOLS; i++) {
      try {
        const resp = await fetch('tool' + i + '.html');
        if (resp.ok) {
          misses = 0;
          await cache.put('tool' + i + '.html', resp);
        } else {
          misses++;
        }
      } catch (e) {
        misses++;
      }
      if (i > 20 && misses >= 10) break;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => {
      if (key !== CACHE_NAME) return caches.delete(key);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    try {
      const resp = await fetch(event.request);
      if (resp && resp.status === 200) {
        cache.put(event.request, resp.clone());
      }
      return resp;
    } catch (e) {
      if (cached) return cached;
      return new Response('', { status: 404 });
    }
  })());
});
