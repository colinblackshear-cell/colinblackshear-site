// GitHub Pages can't send the two headers (COOP and COEP) that turn on shared memory. This service
// worker adds them to this folder's files and its subfolders' (pocket/ uses this same one); the first
// visit reloads once to start using it.
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', e => {
    if (e.request.cache === 'only-if-cached' && e.request.mode !== 'same-origin') return;
    e.respondWith(fetch(e.request).then(r => {
      if (r.status === 0) return r;
      const headers = new Headers(r.headers);
      headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
      headers.set('Cross-Origin-Resource-Policy', 'same-origin');
      return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
    }));
  });
} else if (!window.crossOriginIsolated) {
  const worker = document.currentScript.src;
  window.isolationReady = (async () => {
    if (!navigator.serviceWorker || sessionStorage.getItem('kaleidobox-reloaded')) return;
    await navigator.serviceWorker.register(worker);
    await navigator.serviceWorker.ready;
    sessionStorage.setItem('kaleidobox-reloaded', '1');
    location.reload();
    await new Promise(() => {});
  })().catch(() => {});
} else sessionStorage.removeItem('kaleidobox-reloaded');
