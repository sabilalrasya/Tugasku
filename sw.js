const CACHE = 'tugasku-v1';
const FILES = ['./', './index.html', './logo.svg', './apple-touch-icon.png', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});

// ambil dari internet dulu, kalau gagal pake simpanan
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const salinan = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, salinan));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});