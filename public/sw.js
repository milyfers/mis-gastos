// Service Worker de Mis Gastos
// - Precachea el shell de la app para poder instalarla y abrirla sin conexión.
// - Todo lo del mismo origen (páginas y archivos): red primero, con respaldo
//   en caché si no hay internet. Así nunca se queda con una versión vieja.
// - Supabase (otro origen) nunca se cachea: siempre va a la red.
const CACHE = 'mis-gastos-v2';
const PRECACHE = [
  '/',
  '/manifest.json',
  '/images/icon-192-new.png',
  '/images/icon-512-new.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase y otros: directo a la red

  // Red primero; si falla (sin internet), se usa lo guardado en caché
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((hit) => {
          if (hit) return hit;
          if (request.mode === 'navigate') return caches.match('/');
          return Response.error();
        }),
      ),
  );
});
