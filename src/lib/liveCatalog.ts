import type { BrandMeta, StoreContact } from '../data/brand';
import type {
  BridalLamp,
  LoomSilkOption,
  MoodArch,
  MotionReel,
  RackGarment,
  SilkPalette,
  StyledLook,
} from '../data/catalog';
import { cacheGet, cacheSet } from './cache';

export interface FullCatalogData {
  brand?: Partial<BrandMeta>;
  sarees: SilkPalette[];
  rack: RackGarment[];
  moods: MoodArch[];
  looks: StyledLook[];
  reels: MotionReel[];
  bridalLamps: BridalLamp[];
  loomSilks: LoomSilkOption[];
}

export interface LiveCatalogPayload {
  version: number;
  updatedAt: string;
  storeBanner: string;
  contact: Partial<StoreContact>;
  items: FullCatalogData;
}

const CACHE_KEY = 'live_catalog_v4';
const DEFAULT_API_URL = 'https://vnt-admin.vercel.app/api/catalog';

export const EMPTY_FULL_CATALOG: FullCatalogData = {
  sarees: [],
  rack: [],
  moods: [],
  looks: [],
  reels: [],
  bridalLamps: [],
  loomSilks: [],
};

export const EMPTY_PAYLOAD: LiveCatalogPayload = {
  version: 4,
  updatedAt: '',
  storeBanner: '',
  contact: {},
  items: EMPTY_FULL_CATALOG,
};

export function getCachedCatalog(): LiveCatalogPayload {
  const cached = cacheGet<LiveCatalogPayload>(CACHE_KEY, EMPTY_PAYLOAD);
  if (!cached || !cached.items || !Array.isArray(cached.items.sarees)) {
    return EMPTY_PAYLOAD;
  }
  return cached;
}

/**
 * Fetches 100% of catalog data directly from Supabase via the live DB gateway API.
 * Uses `cache: 'no-store'` so admin edits appear immediately without stale CDN lag.
 */
export async function fetchLiveCatalog(): Promise<LiveCatalogPayload | null> {
  const envUrl = import.meta.env.VITE_CATALOG_API_URL as string | undefined;
  const endpoint = envUrl && envUrl.trim() ? envUrl.trim() : DEFAULT_API_URL;

  try {
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as LiveCatalogPayload;
    if (!data || !data.items || !Array.isArray(data.items.sarees)) return null;
    cacheSet(CACHE_KEY, data);
    return data;
  } catch {
    return null;
  }
}
