const CACHE_VERSION = 'prephub-v1';

const getScopeUrl = () => self.registration.scope;

const PRECACHE_PATHS = [
  '',
  'index.html',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      const scope = getScopeUrl();
      await Promise.all(
        PRECACHE_PATHS.map(async (relPath) => {
          try {
            const url = new URL(relPath, scope).href;
            await cache.add(url);
          } catch {
            // Skip individual optional precache misses
          }
        })
      );
      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigations so deploys propagate immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          const cache = await caches.open(CACHE_VERSION);
          cache.put(new URL('index.html', getScopeUrl()).href, networkResponse.clone());
          return networkResponse;
        } catch {
          const cached =
            (await caches.match(request)) ||
            (await caches.match(new URL('index.html', getScopeUrl()).href));
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  // Cache-first with background refresh for static same-origin assets
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) {
        event.waitUntil(
          fetch(request)
            .then(async (networkResponse) => {
              if (networkResponse.ok) {
                const cache = await caches.open(CACHE_VERSION);
                await cache.put(request, networkResponse);
              }
            })
            .catch(() => {})
        );
        return cached;
      }

      try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch {
        return Response.error();
      }
    })()
  );
});
