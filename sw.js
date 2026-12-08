const CACHE = 'lista-web-v2';
const ARCHIVOS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './Icono-192.png',
  './Icono-512.png',
  './imagenes/img1.png',
  './imagenes/img2.png',
  './imagenes/img3.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      )
    )
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request))
  );
});
