const CACHE_NAME = 'medhelm-v1';
const STATIC_CACHE = 'medhelm-static-v1';
const API_CACHE = 'medhelm-api-v1';


const STATIC_ASSETS = [
    '/',
    '/manifest.json',
    '/medhelm-logo.svg',
    '/favicon.ico',
    '/robots.txt'
];


const API_ENDPOINTS = [
    '/api/products',
    '/api/categories',
    '/api/products/featured',
    '/api/reviews',
    '/api/users/reviews',
    '/api/users/purchase-verification',
    '/api/orders/track'
];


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


self.addEventListener('install', (event) => {
    console.log('Service Worker installing.');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});


self.addEventListener('activate', (event) => {
    console.log('Service Worker activating.');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE && cacheName !== API_CACHE) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});


self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);


    if (url.pathname.startsWith('/api/') && request.method === 'GET') {
        event.respondWith(
            caches.open(API_CACHE).then((cache) => {
                return cache.match(request).then((cachedResponse) => {

                    if (cachedResponse) {

                        fetch(request).then((networkResponse) => {
                            if (networkResponse.ok) {
                                cache.put(request, networkResponse.clone());
                            }
                        }).catch(() => {

                        });
                        return cachedResponse;
                    }


                    return fetch(request).then((networkResponse) => {
                        if (networkResponse.ok) {
                            cache.put(request, networkResponse.clone());
                        }
                        return networkResponse;
                    }).catch(() => {

                        const fallbackData = OFFLINE_FALLBACKS[url.pathname] || {
                            error: 'Offline',
                            message: 'Content not available offline. Please check your connection.'
                        };

                        console.log('Serving offline fallback for:', url.pathname);
                        return new Response(JSON.stringify(fallbackData), {
                            status: 503,
                            headers: {
                                'Content-Type': 'application/json',
                                'X-Offline-Fallback': 'true'
                            }
                        });
                    });
                });
            })
        );
        return;
    }


    if (STATIC_ASSETS.includes(url.pathname) || request.destination === 'image' || request.destination === 'style' || request.destination === 'script') {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(request).then((networkResponse) => {

                    if (networkResponse.ok && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(STATIC_CACHE).then((cache) => {
                            cache.put(request, responseClone);
                        });
                    }
                    return networkResponse;
                }).catch(() => {

                    if (request.destination === 'document') {
                        return caches.match('/').then((fallbackResponse) => {
                            return fallbackResponse || new Response('Offline - Please check your connection', {
                                status: 503,
                                headers: { 'Content-Type': 'text/plain' }
                            });
                        });
                    }
                    return new Response('', { status: 503 });
                });
            })
        );
        return;
    }


    event.respondWith(
        fetch(request).catch(() => {
            return new Response('Offline - Please check your connection', {
                status: 503,
                headers: { 'Content-Type': 'text/plain' }
            });
        })
    );
});


self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {

    console.log('Background sync triggered');
}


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