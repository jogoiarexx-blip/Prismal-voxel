'use strict';
const PREFIX = 'prisma-pages:' + self.registration.scope + ':';
const CACHE = PREFIX + '0.9.49',
  FILES = [
    './',
    './index.html',
    './art/prisma.png',
    './art/prisma.ttf',
    './art/expedicao.webp',

    './js/game.js',
    './js/icons.js',
    './art/items.png',
    './js/render.js',
    './js/store.js',
    './js/touch-layout.js',
    './js/ui.js',
    './js/held.js',
    './js/performance.js',
    './js/navigation.js',
    './js/multiplayer.js',
    './js/coop.js',
    './js/worker.js',
    './js/world.js',
    './style.css',
  ];
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const c = await caches.open(CACHE);
      return (
        (await c.match(event.request)) ||
        (event.request.mode === 'navigate' ? await c.match('./index.html') : null) ||
        Response.error()
      );
    }),
  );
});
