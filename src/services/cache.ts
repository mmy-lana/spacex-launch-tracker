interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttlMs: number;
}

/**
 * Lightweight in-memory and LocalStorage caching service with TTL support.
 */
class ClientCache {
  private memoryStore = new Map<string, CacheItem<unknown>>();

  public set<T>(key: string, data: T, ttlSeconds = 300): void {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttlMs: ttlSeconds * 1000,
    };
    this.memoryStore.set(key, item);

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`spacex_cache_${key}`, JSON.stringify(item));
      } catch {
        // Safe fail for private browsing quota limits
      }
    }
  }

  public get<T>(key: string): T | null {
    const memItem = this.memoryStore.get(key) as CacheItem<T> | undefined;
    if (memItem) {
      if (Date.now() - memItem.timestamp < memItem.ttlMs) {
        return memItem.data;
      }
      this.memoryStore.delete(key);
    }

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(`spacex_cache_${key}`);
        if (raw) {
          const item: CacheItem<T> = JSON.parse(raw);
          if (Date.now() - item.timestamp < item.ttlMs) {
            this.memoryStore.set(key, item);
            return item.data;
          }
          localStorage.removeItem(`spacex_cache_${key}`);
        }
      } catch {
        return null;
      }
    }

    return null;
  }

  public clear(): void {
    this.memoryStore.clear();
    if (typeof window !== 'undefined') {
      try {
        Object.keys(localStorage)
          .filter((key) => key.startsWith('spacex_cache_'))
          .forEach((key) => localStorage.removeItem(key));
      } catch {
        // Ignore storage access errors
      }
    }
  }
}

export const clientCache = new ClientCache();