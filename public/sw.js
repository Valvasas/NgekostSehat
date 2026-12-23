/**
 * Service Worker NgekosSehat — Mode PWA & Offline Ringan.
 *
 * Strategi cache (mudah dijelaskan ke juri):
 * 1. Saat install: precache halaman inti, manifest, ikon, dan foto makanan WebP
 *    memakai Promise.allSettled agar 1 aset gagal tidak membatalkan instalasi.
 * 2. Saat fetch:
 *    - Abaikan request dev-server Vite (/src/, /node_modules/, /@, __vite) agar HMR tetap bersih.
 *    - Navigasi HTML: Network-First dengan fallback ke cache halaman atau index.html.
 *    - Aset statis (/assets/, .css, .js, .woff2, .webp, .png, .svg): Stale-While-Revalidate.
 */

const CACHE_NAME = 'ngekossehat-pwa-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './masuk.html',
  './onboarding.html',
  './profil-gizi.html',
  './hasil.html',
  './beranda.html',
  './dashboard.html',
  './lokasi.html',
  './admin.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './photos/nasi-telur.webp',
  './photos/nasi-ayam.webp',
  './photos/ikan-lauk.webp',
  './photos/tempe-tahu.webp',
  './photos/sayur-tumis.webp',
  './photos/sup-soto.webp',
  './photos/oat-bubur.webp',
  './photos/mi-telur.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));
    }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

function isViteDevAsset(url) {
  return (
    url.pathname.includes('/src/') ||
    url.pathname.includes('/node_modules/') ||
    url.pathname.includes('/@') ||
    url.pathname.includes('__vite') ||
    url.search.includes('t=')
  );
}

function isCacheableStaticAsset(url) {
  return (
    url.pathname.includes('/assets/') ||
    url.pathname.includes('/photos/') ||
    url.pathname.includes('/icons/') ||
    /\.(css|js|woff2?|webp|png|svg|webmanifest)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Jangan pernah meng-cache file modul dev server Vite
  if (isViteDevAsset(url)) {
    return;
  }

  // Navigasi halaman: Network-First dengan fallback cache offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('./beranda.html') || caches.match('./index.html')),
        ),
    );
    return;
  }

  // Aset statis: Stale-While-Revalidate (tampil instan, perbarui diam-diam)
  if (isCacheableStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      }),
    );
  }
});
