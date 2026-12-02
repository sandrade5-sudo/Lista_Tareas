const CACHE = 'mi-app-v1';
const ARCHIVOS = [
  './',
  './html.html',
  './style.CSS',
  './script.js',
  './Icono-192.png',
  './Icono-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
