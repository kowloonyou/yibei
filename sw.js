const CACHE = 'yibei-dev-v136';
const ASSETS = ['./', './index.html', './manifest.json', './sw.js', './icon.png',
  './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('message', event => {
  if (event.data === 'skip') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^yibei-dev-v\d+$/.test(key) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const navigation = request.mode === 'navigate';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(request, navigation ? {cache: 'no-cache'} : undefined);
    } catch {
      return await cache.match(request) ||
        (navigation ? await cache.match('./index.html') : undefined) || Response.error();
    }
    const html = /^text\/html(?:;|$)/i.test(response.headers.get('content-type') || '');
    if (response.ok && navigation === html) {
      try { await cache.put(request, response.clone()); } catch {}
    }
    return response;
  })());
});
