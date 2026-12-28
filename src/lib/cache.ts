/**
 * L1 In-Memory + L2 LocalStorage micro-cache for instant responsiveness
 * and offline-resilient state across VNT Boutiques.
 */
const PREFIX = 'vnt_boutiques_v1:';
const memoryCache = new Map<string, unknown>();

export function cacheGet<T>(key: string, fallback: T): T {
  const fullKey = PREFIX + key;
  if (memoryCache.has(fullKey)) {
    return memoryCache.get(fullKey) as T;
  }
  try {
    const raw = window.localStorage.getItem(fullKey);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw) as T;
    memoryCache.set(fullKey, parsed);
    return parsed;
  } catch {
    return fallback;
  }
}

export function cacheSet<T>(key: string, value: T): void {
  const fullKey = PREFIX + key;
  memoryCache.set(fullKey, value);
  try {
    window.localStorage.setItem(fullKey, JSON.stringify(value));
  } catch {
    // Storage quota full or private browsing — keep L1 memory intact
  }
}

const preloadedImages = new Set<string>();

export function preloadImageIdle(src: string): void {
  if (!src || preloadedImages.has(src)) return;
  preloadedImages.add(src);
  const run = () => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  };
  if ('requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback(run, { timeout: 1800 });
  } else {
    globalThis.setTimeout(run, 180);
  }
}
