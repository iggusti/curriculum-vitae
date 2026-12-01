const CACHE = 'iggusti-1.9.0';

const ASSETS = [
  './',
  './404.html',
  './index.html',
  './reader.html',
  './manifest.json',
  './robots.txt',
  './sitemap.xml',
  './assets/css/fonts.css',
  './assets/css/main.css',
  './assets/css/reader.css',
  './assets/css/pages/aquarium.css',
  './assets/css/pages/bima-sakti.css',
  './assets/css/pages/clock.css',
  './assets/css/pages/gelinding.css',
  './assets/css/pages/keyboard.css',
  './assets/css/pages/love-cube.css',
  './assets/css/pages/sini.css',
  './assets/css/pages/stack.css',
  './assets/fonts/fa-brands-400.woff2',
  './assets/fonts/fa-solid-900.woff2',
  './assets/fonts/montserrat-latin-200-normal.woff2',
  './assets/fonts/montserrat-latin-400-normal.woff2',
  './assets/fonts/montserrat-latin-700-normal.woff2',
  './assets/images/icons/apple-touch-icon.png',
  './assets/images/icons/favicon.ico',
  './assets/images/icons/icon-192.png',
  './assets/images/icons/icon-512.png',
  './assets/images/icons/icon-maskable-512.png',
  './assets/images/logos/bpjs-kesehatan.webp',
  './assets/images/logos/c++.webp',
  './assets/images/logos/c.webp',
  './assets/images/logos/codeigniter.webp',
  './assets/images/logos/digitalent.webp',
  './assets/images/logos/igracias.webp',
  './assets/images/logos/ish.webp',
  './assets/images/logos/jquery.gif',
  './assets/images/logos/kolega_kapital_indonesia.webp',
  './assets/images/logos/logo-usu.webp',
  './assets/images/logos/lumen.svg',
  './assets/images/logos/ms-sql-server.webp',
  './assets/images/logos/next-js.webp',
  './assets/images/logos/oracle.webp',
  './assets/images/logos/qarirlabs.webp',
  './assets/images/logos/sanbercode.webp',
  './assets/images/logos/sea-lab.webp',
  './assets/images/logos/semantic_ui.webp',
  './assets/images/logos/smansa_crb.webp',
  './assets/images/logos/tailwind.webp',
  './assets/images/logos/telkom-indonesia.svg',
  './assets/images/logos/telu_logo.webp',
  './assets/images/logos/typescript.webp',
  './assets/images/logos/visual-basic.webp',
  './assets/images/photos/cc-bg-wadukan.webp',
  './assets/images/photos/cikawung-terisi.webp',
  './assets/images/photos/jakarta-barat.webp',
  './assets/images/photos/rumput.webp',
  './assets/images/photos/telaga-biru-cicerep.webp',
  './assets/images/photos/waduk-cipancuh.webp',
  './assets/images/profile/iggusti-150.webp',
  './assets/images/profile/iggusti.webp',
  './assets/images/projects/aquarium.webp',
  './assets/images/projects/bima-sakti.webp',
  './assets/images/projects/clock.webp',
  './assets/images/projects/cover-journal-tektrika-247.webp',
  './assets/images/projects/cover-journal-tektrika-494.webp',
  './assets/images/projects/gelinding-ball.webp',
  './assets/images/projects/gelinding.webp',
  './assets/images/projects/keyboard.webp',
  './assets/images/projects/love-cube.webp',
  './assets/images/projects/love-cube/gugum-6.png',
  './assets/images/projects/love-cube/nia-1.png',
  './assets/images/projects/love-cube/nia-2.png',
  './assets/images/projects/love-cube/nia-3.png',
  './assets/images/projects/love-cube/nia-4.png',
  './assets/images/projects/love-cube/nia-5.png',
  './assets/images/projects/sini.webp',
  './assets/images/projects/stack.webp',
  './assets/images/screenshots/desktop.jpg',
  './assets/images/screenshots/mobile.jpg',
  './assets/images/social/og-cover.jpg',
  './assets/js/main.js',
  './assets/js/pages/keyboard.js',
  './assets/js/pwa.js',
  './assets/js/reader.js',
  './assets/vendor/aos.css',
  './assets/vendor/aos.js',
  './assets/vendor/bootstrap.min.css',
  './assets/vendor/bootstrap.min.js',
  './assets/vendor/fontawesome.css',
  './assets/vendor/jquery-3.7.1.min.js',
  './assets/vendor/now-ui-kit.js',
  './assets/vendor/popper.min.js',
  './pdf/iggusti-cv.pdf',
  './portfolio/aquarium.html',
  './portfolio/bima-sakti.html',
  './portfolio/clock.html',
  './portfolio/gelinding.html',
  './portfolio/keyboard.html',
  './portfolio/love-cube.html',
  './portfolio/sini.html',
  './portfolio/stack.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.addAll(ASSETS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return key !== CACHE;
            })
            .map(function (key) {
              return caches.delete(key);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE).then(function (cache) {
              cache.put(request, copy);
            });
          }

          return response;
        })
        .catch(function () {
          return caches.match(request, { ignoreSearch: true }).then(function (cached) {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      const network = fetch(request)
        .then(function (response) {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE).then(function (cache) {
              cache.put(request, copy);
            });
          }

          return response;
        })
        .catch(function () {
          return cached;
        });

      return cached || network;
    })
  );
});
