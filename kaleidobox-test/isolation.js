// This folder's service worker, for the Mac app's page and pocket/ alike. It does two jobs:
//  1. GitHub Pages can't send the two headers (COOP and COEP) that turn on shared memory, so it adds them.
//     The first visit reloads once to start using it (shell.html does that, behind the loading screen).
//  2. It keeps the big files, so a return visit starts fast. Their names carry a hash of what's in them
//     (make_page.py), so a kept one is never out of date; a new build has new names, and the old ones go.
//     Everything else, index.html first of all, comes from the network whenever there is one.
// Nothing here can strand anyone on an old build: a new worker takes over at once, and Retry on the
// "couldn't load" card throws the worker and all it kept away.
const FILES = 'kaleidobox-files', PAGES = 'kaleidobox-pages';
const hashed = /^(.*-)[0-9a-f]{12}\.(js|wasm)$/;

function isolated(r) {
  if (r.status === 0) return r;      // (a redirect: the browser follows it itself)
  const headers = new Headers(r.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
}

// Storage can be full, or switched off (some private windows): then it's simply not kept.
async function kept(name, request) { try { return await (await caches.open(name)).match(request); } catch (e) {} }
async function keep(name, request, response) {
  try {
    const cache = await caches.open(name);
    await cache.put(request, response);    // (a download that breaks off is never kept)
    const mine = hashed.exec(new URL(request.url).pathname);
    if (!mine) return;
    for (const old of await cache.keys()) {
      const other = hashed.exec(new URL(old.url).pathname);
      if (old.url !== request.url && other && other[1] === mine[1] && other[2] === mine[2]) await cache.delete(old);
    }
  } catch (e) {}
}

async function answer(e) {
  const request = e.request;
  if (hashed.test(new URL(request.url).pathname)) {
    const have = await kept(FILES, request);
    if (have) return isolated(have);
    const r = await fetch(request);
    if (r.ok) e.waitUntil(keep(FILES, request, r.clone()));
    return isolated(r);
  }
  try {
    // (no-cache: ask the server if it's changed, whatever the browser's own cache says)
    const r = await fetch(request.url, { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin', signal: request.signal });
    if (r.ok) e.waitUntil(keep(PAGES, request, r.clone()));
    if (r.status < 500) return isolated(r);
    const have = await kept(PAGES, request);
    return isolated(have || r);
  } catch (error) {
    const have = await kept(PAGES, request);
    if (have) return isolated(have);
    throw error;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { for (const name of await caches.keys()) if (name.startsWith('kaleidobox-') && name !== FILES && name !== PAGES) await caches.delete(name); } catch (error) {}
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || (r.cache === 'only-if-cached' && r.mode !== 'same-origin')) return;
  e.respondWith(answer(e));
});
