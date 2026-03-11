import React from 'react';
import { cacheManager, CacheUtils } from './cache';

/**
 * Standard debounce utility — delays invoking `fn` until after `delay` ms
 * have elapsed since the last invocation.
 */
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

export const LazyUtils = {

  lazyLoad: (importFn: () => Promise<any>) => {
    return React.lazy(() =>
      importFn().catch(error => {
        console.error('Lazy loading failed:', error);

        return {
          default: () => React.createElement('div', {
            className: 'p-4 text-center text-red-500'
          }, 'Failed to load component. Please refresh the page.')
        };
      })
    );
  },


  preloadComponent: (importFn: () => Promise<any>) => {

    const schedulePreload = window.requestIdleCallback ||
      ((callback: () => void) => setTimeout(callback, 1));

    schedulePreload(() => {
      importFn().catch(error => {
        console.warn('Preload failed:', error);
      });
    });
  },


  preloadRoute: (route: string) => {
    const routeMap: Record<string, () => Promise<any>> = {
      '/products': () => import('../pages/Products'),
      '/cart': () => import('../pages/Cart'),
      '/profile': () => import('../pages/Profile'),
      '/about': () => import('../pages/About'),
      '/contact': () => import('../pages/Contact'),
    };

    const importFn = routeMap[route];
    if (importFn) {
      LazyUtils.preloadComponent(importFn);
    }
  }
};


export const PreloadUtils = {

  preloadImage: (src: string, priority: 'high' | 'low' = 'low') => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = reject;
      img.src = src;

      if (priority === 'high' && 'fetchPriority' in img) {

        img.fetchPriority = 'high';
      }
    });
  },


  preloadCriticalImages: async () => {
    const criticalImages = [
      '/medhelm-logo.svg',
      '/assets/hero-Medhelm-supplies.jpg',
      '/assets/hero-supplies.jpg',
      '/assets/hero-laboratory.jpg',
      '/assets/hero-delivery.jpg'
    ];

    const promises = criticalImages.map(src => PreloadUtils.preloadImage(src, 'high'));
    await Promise.allSettled(promises);
    console.log('Critical images preloaded.');
  },


  preloadFonts: () => {
    const fontLinks: string[] = [
    ];

    fontLinks.forEach(href => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = href;
      link.as = 'style';
      document.head.appendChild(link);
    });
    console.log('Fonts preloaded.');
  },


  preloadApiData: async () => {
    try {

      const categories = CacheUtils.getCachedCategories();
      if (!categories) {
        console.log('Preloading categories...');

      } else {
        console.log('Categories found in cache.');
      }




      const featured = CacheUtils.getCachedFeaturedProducts();
      if (!featured) {
        console.log('Preloading featured products...');




      } else {
        console.log('Featured products found in cache.');
      }
    } catch (error) {
      console.warn('API preloading failed:', error);
    }
  }
};


export const PerformanceMonitor = {

  measure: (name: string, startMark?: string, endMark?: string): number | null => {
    try {
      if (startMark && endMark) {
        performance.mark(startMark);
        performance.mark(endMark);
        performance.measure(name, startMark, endMark);
      }

      const measureEntry = performance.getEntriesByName(name)[0];
      if (measureEntry) {
        console.log(`Performance: ${name} took ${measureEntry.duration.toFixed(2)}ms`);
        return measureEntry.duration;
      }
    } catch (error) {
      console.warn('Performance measurement failed:', error);
    }
    return null;
  },


  monitorWebVitals: () => {

    new PerformanceObserver((list) => {
      const entries = list.getEntriesByName('largest-contentful-paint');
      if (entries.length > 0) {
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
      }
    }).observe({ entryTypes: ['largest-contentful-paint'] });


    new PerformanceObserver((list) => {
      const entries = list.getEntriesByName('first-input');
      entries.forEach((entry: any) => {

        console.log('FID:', entry.processingStart - entry.startTime);
      });
    }).observe({ entryTypes: ['first-input'] });


    let clsValue = 0;
    new PerformanceObserver((list) => {
      const entries = list.getEntriesByName('layout-shift');
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });
      console.log('CLS:', clsValue);
    }).observe({ entryTypes: ['layout-shift'] });
  },


  monitorResources: () => {
    new PerformanceObserver((list) => {
      const entries = list.getEntriesByType('resource');
      entries.forEach((entry: any) => {
        if (entry.duration > 1000) {
          console.warn('Slow resource:', entry.name, `${entry.duration.toFixed(2)}ms`);
        }
      });
    }).observe({ entryTypes: ['resource'] });
  },


  init: () => {

    if (typeof window !== 'undefined') {
      PerformanceMonitor.monitorWebVitals();
      PerformanceMonitor.monitorResources();
      console.log('Performance monitoring initialized.');
    }
  }
};


export const DataUtils = {

  fetchWithCache: async <T>(
    url: string,
    options: RequestInit = {},
    cacheOptions: { ttl?: number; force?: boolean } = {}
  ): Promise<T> => {



    const { ttl = 5 * 60 * 1000, force = false } = cacheOptions;




    const urlObj = new URL(url, window.location.origin);
    const baseUrl = urlObj.origin + urlObj.pathname;
    const queryString = urlObj.search;


    const cacheKey = `api_${baseUrl}${queryString}_${JSON.stringify(options)}`;

    if (!force) {
      const cached = cacheManager.get<T>(cacheKey);
      if (cached !== null) {
        console.log(`Cache hit for ${url} (key: ${cacheKey})`);
        return cached;
      }
    }

    const startTime = performance.now();
    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers: {

          'Cache-Control': 'public, max-age=300',
          ...options.headers,
        },
      });
    } catch (networkError) {
      console.error(`Network or fetch error for ${url}:`, networkError);

      const cachedFallback = cacheManager.get<T>(cacheKey);
      if (cachedFallback !== null) {
        console.warn(`Returning stale cache for ${url} due to network error.`);
        return cachedFallback;
      }

      throw new Error(`Failed to fetch ${url} due to network error.`);
    }


    if (!response.ok) {

      const errorText = await response.text();
      console.error(`API Error for ${url}: HTTP ${response.status} - ${response.statusText}. Response body: ${errorText}`);
      throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    const fetchTime = performance.now() - startTime;


    cacheManager.set(cacheKey, data, { ttl });
    console.log(`API fetch for ${url} completed in ${fetchTime.toFixed(2)}ms (key: ${cacheKey}).`);


    if (fetchTime > 1000) {
      console.warn(`Slow API request: ${url} took ${fetchTime.toFixed(2)}ms`);
    }

    return data;
  },


  batchFetch: async <T>(
    requests: Array<{ url: string; options?: RequestInit }>
  ): Promise<T[]> => {
    const promises = requests.map(({ url, options }) =>
      DataUtils.fetchWithCache<T>(url, options)
    );

    return Promise.all(promises);
  },


  prefetchData: (urls: string[]) => {
    urls.forEach(url => {

      setTimeout(() => {
        fetch(url, { priority: 'low' }).catch(() => {

        });
      }, 100);
    });
    console.log('Data prefetching initiated for:', urls);
  }
};


export const ServiceWorkerUtils = {

  register: async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('New content available, refresh to update');
                // Don't auto-refresh, let user decide or just show a toast notification
              } else if (newWorker.state === 'installed') {
                console.log('Service Worker installed for first time');
              }
            });
          }
        });

        // Check for updates every 30 minutes (reduced frequency)
        setInterval(() => {
          registration.update().catch(err => console.warn('SW update check failed:', err));
        }, 30 * 60 * 1000);

      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    } else {
      console.warn('Service Workers not supported in this browser.');
    }
  },


  cacheStaticAssets: async () => {
    if ('caches' in window) {
      try {
        const cache = await caches.open('medhelm-static-v1');
        const staticAssets = [
          '/',
          '/index.html',
          '/manifest.json',
          '/medhelm-logo.svg',
          '/favicon.ico'

        ];

        await cache.addAll(staticAssets);
        console.log('Static assets cached:', staticAssets);
      } catch (error) {
        console.error('Static asset caching failed:', error);
      }
    } else {
      console.warn('Cache Storage API not supported in this browser.');
    }
  }
};


export const ReactOptimizations = {

  useDebounce: (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = React.useState(value);

    React.useEffect(() => {

      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);


      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  },


  useIntersectionObserver: (
    ref: React.RefObject<Element>,
    options: IntersectionObserverInit = {}
  ) => {
    const [isIntersecting, setIsIntersecting] = React.useState(false);

    React.useEffect(() => {
      const element = ref.current;
      if (!element) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          setIsIntersecting(entry.isIntersecting);
        },
        { threshold: 0.1, ...options }
      );

      observer.observe(element);


      return () => {
        observer.unobserve(element);
      };
    }, [ref, options]);

    return isIntersecting;
  }
};



declare global {
  interface RequestInit {
    priority?: 'high' | 'low' | 'auto';
  }
}


if (typeof window !== 'undefined') {
  PerformanceMonitor.init();
}
