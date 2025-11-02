const CACHE_NAME = 'eventseva-cache-v3'; // Bump version to reflect changes
const urlsToCache = [
  // App Shell
  '/',
  '/index.html',
  '/manifest.json',
  '/vite.svg',
  // App sources
  '/index.tsx',
  '/App.tsx',
  '/constants.tsx',
  '/components/About.tsx',
  '/components/AdminLogin.tsx',
  '/components/AdminPanel.tsx',
  '/components/AppDownload.tsx',
  '/components/ConfirmationModal.tsx',
  '/components/FloatingButtons.tsx',
  '/components/Footer.tsx',
  '/components/Gallery.tsx',
  '/components/Header.tsx',
  '/components/Hero.tsx',
  '/components/InstallPWA.tsx',
  '/components/Services.tsx',
  '/components/Testimonials.tsx',
  '/components/VenueFormModal.tsx',
  // External assets
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap'
];

// Install the service worker and cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache, caching app shell');
        return cache.addAll(urlsToCache);
      })
      .catch(err => {
        console.error('Failed to cache during install:', err);
      })
  );
});

// Serve cached content when offline
self.addEventListener('fetch', event => {
  // Let the browser handle requests for development CDN resources
  if (event.request.url.startsWith('https://aistudiocdn.com/')) {
    return; // Fall back to network
  }

  // Use a cache-first strategy
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Not in cache, fetch from network and cache the response
        return fetch(event.request.clone()).then(
          fetchResponse => {
            // Only cache valid, GET responses. This includes opaque responses for cross-origin assets.
            if (
              fetchResponse &&
              event.request.method === 'GET' &&
              (fetchResponse.status === 200 || fetchResponse.type === 'opaque')
            ) {
              const responseToCache = fetchResponse.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseToCache);
                });
            }

            return fetchResponse;
          }
        );
      })
  );
});

// Clean up old caches and take control of the page
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service worker activated, claiming clients.');
      return self.clients.claim(); // Take control of open pages immediately
    })
  );
});
