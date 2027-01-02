const PREFIX = 'agora-shell:' + self.registration.scope + ':';
const VERSION = PREFIX + '183fb405e430b3e932d0';
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const response = await fetch('./precache.json', { cache: 'no-store' });
      if (!response.ok) throw Error('Missing asset manifest');
      const paths = await response.json();
      const cache = await caches.open(VERSION);
      await cache.addAll(
        paths.map((path) => {
          const url = new URL(path, self.registration.scope);
          if (!url.href.startsWith(self.registration.scope)) throw Error('Outside app scope');
          return new Request(url, { cache: 'reload' });
        }),
      );
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(PREFIX) && key !== VERSION) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  // Download responses and high-resolution previews should never receive the app shell.
  const relativePath = new URL(req.url).pathname.slice(
    new URL(self.registration.scope).pathname.length,
  );
  if (relativePath.endsWith('.pdf') || relativePath.startsWith('prompt-library/preview-')) return;
  const handbook = ['prompt-library', 'prompt-library/', 'prompt-library/index.html'].includes(
    relativePath,
  );
  const chat = ['api-chat', 'api-chat/', 'api-chat/index.html'].includes(relativePath);
  const documentPath = chat ? './api-chat/index.html' : handbook ? './prompt-library/index.html' : './index.html';
  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION);
      const match = await cache.match(req.mode === 'navigate' ? documentPath : req, {
        ignoreVary: true,
      });
      if (match) return match;
      const response = await fetch(req);
      if (response.ok && new URL(req.url).pathname.endsWith('.wasm') && !req.headers.has('range')) {
        await cache.put(req, response.clone()).catch(() => {});
      }
      return response;
    })(),
  );
});
