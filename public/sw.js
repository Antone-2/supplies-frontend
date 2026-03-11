// Medhelm Supplies Service Worker - Optimized for FCP
const CACHE_VERSION = 'medhelm-v3';
const STATIC_CACHE = `medhelm-static-${CACHE_VERSION}`;
const API_CACHE = `medhelm-api-${CACHE_VERSION}`;
const IMAGE_CACHE = `medhelm-images-${CACHE_VERSION}`;

// Static assets to precache for instant loading
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.webmanifest',
    '/medhelm-logo.svg',
    '/placeholder.svg',
    '/favicon.ico',
    '/robots.txt'
];

// API endpoints for caching
const API_ENDPOINTS = [
    '/api/products',
    '/api/categories',
    '/api/products/featured',
    '/api/reviews',
    '/api/users/reviews',
    '/api/users/purchase-verification',
    '/api/orders/track'
];

// Offline fallback data
const OFFLINE_FALLBACKS = {
    '/api/products': {
        products: [],
        message: 'Products not available offline. Please check your connection.'
    },
    '/api/categories': {
        categories: [],
        message: 'Categories not available offline.'
    },
    '/api/products/featured': {
        products: [],
        message: 'Featured products not available offline.'
    },
    '/api/reviews': {
        reviews: [],
        message: 'Reviews not available offline.'
    }
};

// Install: Precache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker installing.');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Precaching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating.');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // Delete old version caches
                    if (cacheName.startsWith('medhelm-') &&
                        cacheName !== STATIC_CACHE &&
                        cacheName !== API_CACHE &&
                        cacheName !== IMAGE_CACHE) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch: Stale-while-revalidate for dynamic content
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // API requests: Network-first with cache fallback
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirstWithCache(request, API_CACHE));
        return;
    }

    // Images: Only cache same-origin images, fetch external directly
    if (request.destination === 'image') {
        // Only cache internal images, let external images pass through directly
        if (!url.origin.includes('medhelmsupplies.co.ke')) {
            // External image - don't cache, fetch directly
            event.respondWith(fetch(request));
            return;
        }
        event.respondWith(cacheFirstWithNetwork(request, IMAGE_CACHE));
        return;
    }

    // Static assets (JS, CSS, fonts): Cache-first for fastest FCP
    if (request.destination === 'script' ||
        request.destination === 'style' ||
        request.destination === 'font') {
        event.respondWith(cacheFirstWithNetwork(request, STATIC_CACHE));
        return;
    }

    // HTML pages: Network-first with cache fallback
    if (request.destination === 'document') {
        event.respondWith(networkFirstWithCache(request, STATIC_CACHE));
        return;
    }

    // Default: Network with cache fallback
    event.respondWith(networkFirstWithCache(request, STATIC_CACHE));
});

// Cache-first strategy: Check cache first, then network
async function cacheFirstWithNetwork(request, cacheName) {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
        // Return cached version immediately (fastest FCP)
        // Update cache in background for next time
        fetchAndCache(request, cacheName);
        return cachedResponse;
    }

    // Not in cache, fetch from network
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.log('Fetch failed:', error);
        return new Response('Offline', { status: 503 });
    }
}

// Network-first strategy: Try network, fallback to cache
async function networkFirstWithCache(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.log('Network failed, serving from cache:', request.url);
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline fallback for API
        if (request.url.startsWith('/api/')) {
            const fallbackData = OFFLINE_FALLBACKS[url.pathname] || {
                error: 'Offline',
                message: 'Content not available offline. Please check your connection.'
            };
            return new Response(JSON.stringify(fallbackData), {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Return offline page for documents
        if (request.destination === 'document') {
            const offlinePage = await caches.match('/');
            return offlinePage || new Response('Offline - Please check your connection', {
                status: 503,
                headers: { 'Content-Type': 'text/plain' }
            });
        }

        return new Response('', { status: 503 });
    }
}

// Fetch and cache helper
async function fetchAndCache(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
    } catch (error) {
        // Silently fail - we already served from cache
    }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {
    console.log('Background sync triggered');
    // Implement background sync logic here
}

// Push notifications
self.addEventListener('push', (event) => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: '/medhelm-logo.svg',
            badge: '/medhelm-logo.svg',
            vibrate: [100, 50, 100],
            data: {
                dateOfArrival: Date.now(),
                primaryKey: data.primaryKey
            }
        };

        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        clients.openWindow(event.notification.data.url || '/')
    );
});
