// Upstream API Caching & Rate Limiting Manager
// Protects sankavollerei.web.id from exceeding 30 req/min limit
// Uses Memory Cache + SWR + In-flight Deduplication + Outgoing Request Throttler

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

const cacheStore = new Map<string, CacheEntry<any>>();
const inFlightRequests = new Map<string, Promise<any>>();

// Outgoing rate limit tracker (max 20 requests per 60s to stay safely below 30)
const MAX_OUTGOING_PER_MINUTE = 20;
const OUTGOING_WINDOW_MS = 60 * 1000;
const outgoingTimestamps: number[] = [];

// Determine TTL based on endpoint type
export function getEndpointTTL(endpoint: string): number {
  const ep = endpoint.toLowerCase();
  if (ep.includes('/genres') || ep.includes('/formats') || ep.includes('/types')) {
    return 24 * 60 * 60 * 1000; // 24 hours
  }
  if (ep.includes('/read/')) {
    return 2 * 60 * 60 * 1000; // 2 hours (chapter images are static)
  }
  if (ep.includes('/detail/') || ep.includes('/chapters/')) {
    return 15 * 60 * 1000; // 15 minutes
  }
  if (ep.includes('/search/')) {
    return 5 * 60 * 1000; // 5 minutes
  }
  // Default for home, slider, latest, popular, recommended
  return 5 * 60 * 1000; // 5 minutes
}

// Outgoing request queue limiter
async function throttleOutgoingRequest(): Promise<void> {
  const now = Date.now();
  
  // Clean up timestamps older than 60s
  while (outgoingTimestamps.length > 0 && now - outgoingTimestamps[0] > OUTGOING_WINDOW_MS) {
    outgoingTimestamps.shift();
  }

  // If we reached limit, wait until oldest request expires from window
  if (outgoingTimestamps.length >= MAX_OUTGOING_PER_MINUTE) {
    const oldest = outgoingTimestamps[0];
    const waitTime = Math.max(500, OUTGOING_WINDOW_MS - (now - oldest) + 200);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
    return throttleOutgoingRequest();
  }

  outgoingTimestamps.push(Date.now());
}

/**
 * Cached & Throttled Fetcher for Shinigami Upstream API
 */
export async function safeFetchShinigami<T>(url: string, ttlMs?: number): Promise<T> {
  const now = Date.now();
  const ttl = ttlMs ?? getEndpointTTL(url);
  const cacheKey = url;

  // 1. Check in-memory cache
  const cached = cacheStore.get(cacheKey);
  if (cached) {
    const isExpired = now - cached.timestamp > cached.ttl;
    if (!isExpired) {
      // Fresh cache hit!
      return cached.data as T;
    }
    // Stale cache exists: trigger background revalidation and return stale data immediately!
    revalidateInBackground(url, ttl);
    return cached.data as T;
  }

  // 2. Check if identical request is currently in-flight (deduplication)
  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey) as Promise<T>;
  }

  // 3. Execute new network request with rate throttling
  const fetchPromise = (async () => {
    try {
      await throttleOutgoingRequest();

      const res = await fetch(url, {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (!res.ok) {
        // If 429 Too Many Requests from upstream, check if existing cache entry exists
        const fallback = cacheStore.get(cacheKey);
        if (fallback?.data) {
          console.warn(`Upstream returned ${res.status}, serving stale cache for ${url}`);
          return fallback.data as T;
        }
        throw new Error(`Upstream API status ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      
      // Save to cache
      cacheStore.set(cacheKey, {
        data,
        timestamp: Date.now(),
        ttl,
      });

      return data as T;
    } catch (error) {
      const fallback = cacheStore.get(cacheKey);
      if (fallback?.data) {
        console.warn(`Fetch failed, returning fallback cache for ${url}`);
        return fallback.data as T;
      }
      throw error;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, fetchPromise);
  return fetchPromise;
}

// Background revalidation for Stale-While-Revalidate
async function revalidateInBackground(url: string, ttl: number) {
  if (inFlightRequests.has(url)) return;
  try {
    const fetchPromise = (async () => {
      try {
        await throttleOutgoingRequest();
        const res = await fetch(url, {
          headers: {
            'Accept': 'application/json, text/plain, */*',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        });
        if (res.ok) {
          const data = await res.json();
          cacheStore.set(url, {
            data,
            timestamp: Date.now(),
            ttl,
          });
        }
      } catch (e) {
        // Ignore background errors
      } finally {
        inFlightRequests.delete(url);
      }
    })();
    inFlightRequests.set(url, fetchPromise);
  } catch (e) {}
}
