import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export class DataLoader {
  private static instance: DataLoader;
  private retryAttempts = 3;
  private retryDelay = 1000;

  static getInstance(): DataLoader {
    if (!DataLoader.instance) {
      DataLoader.instance = new DataLoader();
    }
    return DataLoader.instance;
  }


  async loadWithGuarantee<T>(
    primaryLoader: () => Promise<T>,
    fallbacks: Array<() => Promise<T> | T> = [],
    options: {
      retries?: number;
      cacheKey?: string;
      enableCache?: boolean;
    } = {}
  ): Promise<T> {
    const { retries = this.retryAttempts, cacheKey, enableCache = true } = options;


    if (enableCache && cacheKey) {
      const cached = this.getCache<T>(cacheKey);
      if (cached) {
        console.log(` Loaded ${cacheKey} from cache`);
        return cached;
      }
    }


    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(` Attempting to load data (attempt ${attempt}/${retries})`);
        const data = await primaryLoader();


        if (enableCache && cacheKey) {
          this.setCache(cacheKey, data);
        }

        console.log(` Successfully loaded data on attempt ${attempt}`);
        return data;
      } catch (error) {
        console.warn(` Attempt ${attempt} failed:`, error);

        if (attempt < retries) {
          console.log(`⏳ Retrying in ${this.retryDelay}ms...`);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }


    for (let i = 0; i < fallbacks.length; i++) {
      try {
        console.log(` Trying fallback ${i + 1}/${fallbacks.length}`);
        const fallback = fallbacks[i];
        const data = typeof fallback === 'function' ? await fallback() : fallback;


        if (enableCache && cacheKey) {
          this.setCache(cacheKey, data);
        }

        console.log(` Loaded data from fallback ${i + 1}`);
        return data;
      } catch (error) {
        console.warn(` Fallback ${i + 1} failed:`, error);
      }
    }


    throw new Error(
      `All data loading attempts failed. ` +
      `Tried ${retries} primary attempts and ${fallbacks.length} fallbacks. ` +
      `Please check your internet connection and try again.`
    );
  }


  private getCache<T>(key: string): T | null {
    try {
      const cached = localStorage.getItem(`data_cache_${key}`);
      if (cached) {
        const parsed = JSON.parse(cached) as { data: T; timestamp: number };

        if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
          return parsed.data as T;
        } else {
          localStorage.removeItem(`data_cache_${key}`);
        }
      }
    } catch (error) {
      console.warn('Cache read error:', error);
    }
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    try {
      localStorage.setItem(`data_cache_${key}`, JSON.stringify({
        data,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.warn('Cache write error:', error);
    }
  }


  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }


  isOnline(): boolean {
    return navigator.onLine;
  }


  async waitForNetwork(timeout = 10000): Promise<boolean> {
    if (this.isOnline()) return true;

    return new Promise((resolve) => {
      const timeoutId = setTimeout(() => {
        window.removeEventListener('online', onlineHandler);
        resolve(false);
      }, timeout);

      const onlineHandler = () => {
        clearTimeout(timeoutId);
        window.removeEventListener('online', onlineHandler);
        resolve(true);
      };

      window.addEventListener('online', onlineHandler);
    });
  }
}


export const dataLoader = DataLoader.getInstance();
