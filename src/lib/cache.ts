interface CacheEntry<T> {
    data: T;
    timestamp: number;
    ttl: number;
}

class CacheManager {
    private cache = new Map<string, CacheEntry<any>>();

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        if (!entry) return null;

        const now = Date.now();
        if (now - entry.timestamp > entry.ttl) {
            this.cache.delete(key);
            return null;
        }

        return entry.data;
    }

    set<T>(key: string, data: T, options: { ttl: number }): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl: options.ttl
        });
    }

    clear(): void {
        this.cache.clear();
    }

    delete(key: string): boolean {
        return this.cache.delete(key);
    }
}

export const cacheManager = new CacheManager();

export const CacheUtils = {
    getCachedCategories: () => {
        return cacheManager.get('categories');
    },

    setCachedCategories: (categories: any, ttl = 5 * 60 * 1000) => {
        cacheManager.set('categories', categories, { ttl });
    },

    getCachedFeaturedProducts: () => {
        return cacheManager.get('featuredProducts');
    },

    setCachedFeaturedProducts: (products: any, ttl = 5 * 60 * 1000) => {
        cacheManager.set('featuredProducts', products, { ttl });
    },

    clearCache: () => {
        cacheManager.clear();
    }
};