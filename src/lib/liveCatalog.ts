import type { StoreContact } from '../data/brand';
import { cacheGet, cacheSet } from './cache';

export interface CatalogItemOverride {
  price?: number;
  compareAtPrice?: number;
  stock?: number;
  visible?: boolean;
  image?: string;
}

export interface LiveCatalogPayload {
  version: number;
  updatedAt: string;
  storeBanner?: string;
  contact?: Partial<StoreContact>;
  items: Record<string, CatalogItemOverride>;
}

const CACHE_KEY = 'live_catalog_v1';

const EMPTY_CATALOG: LiveCatalogPayload = {
  version: 1,
  updatedAt: '',
  items: {},
};

/**
 * Returns cached live catalog synchronously for instant 0ms mount (L1/L2 cache).
 */
export function getCachedCatalog(): LiveCatalogPayload {
  return cacheGet<LiveCatalogPayload>(CACHE_KEY, EMPTY_CATALOG);
}

/**
 * Stale-while-revalidate fetch from optional separate Admin API URL
 * (VITE_CATALOG_API_URL) or static CDN override file (/data/catalog.json).
 */
export async function fetchLiveCatalog(): Promise<LiveCatalogPayload> {
  const apiUrl = import.meta.env.VITE_CATALOG_API_URL as string | undefined;
  const endpoint = apiUrl && apiUrl.trim() ? apiUrl.trim() : '/data/catalog.json';

  try {
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      cache: 'no-cache',
    });
    if (!res.ok) return getCachedCatalog();
    const data = (await res.json()) as LiveCatalogPayload;
    if (!data || typeof data.items !== 'object') return getCachedCatalog();
    cacheSet(CACHE_KEY, data);
    return data;
  } catch {
    return getCachedCatalog();
  }
}
