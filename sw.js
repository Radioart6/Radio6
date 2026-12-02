// Incrémentation de la version pour forcer la mise à jour du cache (v=1.10)
const CACHE_NAME = 'radio6-v1.10';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './LogoÉmission.jpg' // Le logo Noël est ajouté ici pour être mis en cache
];

// Installation et mise en cache immédiate
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Activation et suppression des anciens caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Interception des requêtes : Stratégie "Réseau d'abord" pour forcer les mises à jour auto
self.addEventListener('fetch', (e) => {
  if (!e.request.url.startsWith('http')) return;

  e.respondWith(
    fetch(e.request)
      .then((response) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, response.clone());
          return response;
        });
      })
      .catch(() => {
        return caches.match(e.request);
      })
  );
});
