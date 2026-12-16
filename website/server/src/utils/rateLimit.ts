interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// Upper bound on tracked identifiers so a flood of distinct keys cannot grow
// the map without limit. Well above the number of distinct clients expected
// within one window.
const DEFAULT_MAX_ENTRIES = 10_000;

export class RateLimiter {
  // Entries are kept in insertion order, and every (re)start of a window
  // re-inserts the key at the end. Because windowMs is fixed, the map is
  // therefore ordered by resetTime, so expired entries are always at the front
  // and the oldest entry is the first key.
  private limits: Map<string, RateLimitEntry> = new Map();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxEntries: number;

  constructor(windowMs = 60000, maxRequests = 10, maxEntries = DEFAULT_MAX_ENTRIES) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.maxEntries = Math.max(1, maxEntries);
  }

  isAllowed(identifier: string): boolean {
    const now = Date.now();
    this.pruneExpired(now);

    let entry = this.limits.get(identifier);
    // Guard against clock adjustments breaking the resetTime ordering that
    // pruneExpired relies on.
    if (entry && now > entry.resetTime) {
      this.limits.delete(identifier);
      entry = undefined;
    }

    if (!entry) {
      // Evict the oldest entries to stay within the cap before adding a new key.
      while (this.limits.size >= this.maxEntries) {
        const oldestKey = this.limits.keys().next().value;
        if (oldestKey === undefined) break;
        this.limits.delete(oldestKey);
      }
      this.limits.set(identifier, { count: 1, resetTime: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      return false;
    }

    entry.count += 1;
    return true;
  }

  getRemainingTime(identifier: string): number {
    const entry = this.limits.get(identifier);
    if (!entry) return 0;
    return Math.max(0, entry.resetTime - Date.now());
  }

  get size(): number {
    return this.limits.size;
  }

  // Amortized O(1): only expired entries at the front of the map are visited,
  // so no background timer is needed to keep the map from accumulating them.
  private pruneExpired(now: number): void {
    for (const [key, entry] of this.limits) {
      if (now <= entry.resetTime) break;
      this.limits.delete(key);
    }
  }
}
