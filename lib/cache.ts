/**
 * In-memory TTL cache for API responses.
 *
 * In serverless environments (Vercel) each function instance has its own
 * memory, so this cache is per-instance. It still prevents redundant calls
 * within a warm instance and during local development where a single process
 * handles all requests.
 *
 * TTL default: 1 hour (3600 s) – long enough to be useful, short enough that
 * stale results aren't a concern for a literature-review tool.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number; // epoch ms
}

export class TTLCache<T> {
  private store = new Map<string, CacheEntry<T>>();
  private readonly ttlMs: number;
  private readonly maxSize: number;

  constructor(ttlSeconds: number = 3600, maxSize: number = 200) {
    this.ttlMs = ttlSeconds * 1000;
    this.maxSize = maxSize;
  }

  /** Normalise a query key: lowercase, collapse whitespace. */
  static normaliseKey(raw: string): string {
    return raw.trim().toLowerCase().replace(/\s+/g, " ");
  }

  get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    // Evict oldest entry when at capacity
    if (this.store.size >= this.maxSize) {
      const firstKey = this.store.keys().next().value;
      if (firstKey !== undefined) {
        this.store.delete(firstKey);
      }
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  /** Remove all expired entries. Call periodically if needed. */
  purgeExpired(): void {
    const now = Date.now();
    Array.from(this.store.entries()).forEach(([key, entry]) => {
      if (now > entry.expiresAt) this.store.delete(key);
    });
  }

  get size(): number {
    return this.store.size;
  }
}

import type { Paper } from "@/types";

export interface CachedSearchResult {
  papers: Paper[];
  total: number;
}

/** Singleton search-result cache shared across requests in the same instance. */
export const searchCache = new TTLCache<CachedSearchResult>(
  60 * 60, // 1 hour TTL
  200      // max 200 unique queries cached
);
