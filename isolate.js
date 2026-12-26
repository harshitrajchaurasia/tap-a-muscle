// SQLite in the browser needs two response headers that GitHub Pages cannot send, so a service worker adds them.
// This one file is both the page script (registers the worker) and the worker itself.
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', e => {
    if (e.request.cache === 'only-if-cached' && e.request.mode !== 'same-origin') return;
    e.respondWith(fetch(e.request).then(r => {
      if (r.status === 0) return r;
      const headers = new Headers(r.headers);
      headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
      headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
    }));
  });
} else if (!window.crossOriginIsolated && navigator.serviceWorker) {
  navigator.serviceWorker.register(document.currentScript.src).then(() => navigator.serviceWorker.ready).then(() => {
    if (sessionStorage.getItem('isolated')) return;  // once only, never a reload loop
    sessionStorage.setItem('isolated', '1');
    location.reload();
  });
}
