// service-worker.js
const CACHE_NAME = 'lumina-cards-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/base.css',
  './styles/components.css',
  './src/app.js',
  './src/services/db.js',
  './src/services/srs.js',
  './src/services/theme.js',
  './src/services/pwa.js',
  './src/components/Header.js',
  './src/components/BottomNav.js',
  './src/pages/StudyPage.js',
  './src/pages/CreatePage.js',
  './src/pages/LibraryPage.js',
  './src/pages/SettingsPage.js',
  // Fallback externo: se offline e sem cache, tenta pegar das fontes do Google
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block'
];

// Instala e adiciona os arquivos ao cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Fazendo cache dos arquivos estáticos');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting()) // Ativa imediatamente
  );
});

// Ativa e limpa caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Limpando cache antigo', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Assume controle das páginas abertas
  );
});

// Intercepta requisições (Cache-First com fallback para network)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse; // Retorna do cache se existir
      }
      return fetch(event.request).then((response) => {
        // Se for uma requisição GET válida, guarda uma cópia no cache dinâmico
        if (event.request.method === 'GET' && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }).catch(() => {
        // Fallback opcional se offline e sem cache
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});