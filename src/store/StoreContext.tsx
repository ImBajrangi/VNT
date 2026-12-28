import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { EMPTY_BRAND_META, EMPTY_CONTACT, type BrandMeta, type StoreContact } from '../data/brand';
import type {
  BridalLamp,
  LoomSilkOption,
  MoodArch,
  MotionReel,
  RackGarment,
  SilkPalette,
  StyledLook,
} from '../data/catalog';
import { cacheGet, cacheSet } from '../lib/cache';
import {
  EMPTY_FULL_CATALOG,
  fetchLiveCatalog,
  getCachedCatalog,
  type FullCatalogData,
} from '../lib/liveCatalog';

export interface BagItem {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image?: string;
  swatch?: string;
  size?: string;
  tag?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  image?: string;
  swatch?: string;
}

interface StoreContextValue {
  bag: BagItem[];
  wishlist: WishlistItem[];
  bagCount: number;
  wishlistCount: number;
  bagSubtotal: number;
  bagSavings: number;
  isBagOpen: boolean;
  isWishlistOpen: boolean;
  isVisitOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openVisit: () => void;
  closeVisit: () => void;
  addToBag: (item: Omit<BagItem, 'quantity'>) => void;
  updateQty: (id: string, delta: number) => void;
  removeFromBag: (id: string) => void;
  clearBag: () => void;
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (id: string) => boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  activeNavId: string;
  setActiveNavId: (id: string) => void;
  pulseBag: number;

  // 100% live DB collections (zero hardcoded product arrays)
  catalogLoading: boolean;
  catalogError: boolean;
  brand: BrandMeta;
  sarees: SilkPalette[];
  heroSilks: SilkPalette[];
  rack: RackGarment[];
  moods: MoodArch[];
  looks: StyledLook[];
  reels: MotionReel[];
  bridalLamps: BridalLamp[];
  loomSilks: LoomSilkOption[];
  liveBanner: string | null;
  contact: StoreContact;

  // Resolvers reading directly from DB entity rows
  resolvePrice: (id: string, fallback: number) => number;
  resolveComparePrice: (id: string) => number | undefined;
  resolveStock: (id: string) => number;
  resolveImage: (id: string, fallback?: string) => string | undefined;
  isItemVisible: (id: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => getCachedCatalog(), []);
  const [bag, setBag] = useState<BagItem[]>(() => cacheGet<BagItem[]>('bag', []));
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => cacheGet<WishlistItem[]>('wishlist', []));
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeNavId, setActiveNavId] = useState('hero');
  const [pulseBag, setPulseBag] = useState(0);

  const [catalog, setCatalog] = useState<FullCatalogData>(
    initial.items?.sarees?.length ? initial.items : EMPTY_FULL_CATALOG
  );
  const [catalogLoading, setCatalogLoading] = useState<boolean>(!initial.items?.sarees?.length);
  const [catalogError, setCatalogError] = useState<boolean>(false);
  const [liveBanner, setLiveBanner] = useState<string | null>(initial.storeBanner || null);
  const [contact, setContact] = useState<StoreContact>(() => ({
    ...EMPTY_CONTACT,
    ...(initial.contact || {}),
  }));

  useEffect(() => {
    let active = true;
    const syncLive = () => {
      fetchLiveCatalog().then((payload) => {
        if (!active) return;
        if (!payload) {
          setCatalogLoading(false);
          setCatalogError((prev) => prev || catalog.sarees.length === 0);
          return;
        }
        setCatalog(payload.items);
        setLiveBanner(payload.storeBanner || null);
        setContact({ ...EMPTY_CONTACT, ...(payload.contact || {}) });
        setCatalogError(false);
        setCatalogLoading(false);
      });
    };
    syncLive();
    const onFocus = () => syncLive();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncLive();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const brand = useMemo<BrandMeta>(
    () => ({ ...EMPTY_BRAND_META, ...(catalog.brand || {}) }),
    [catalog.brand]
  );

  const sarees = useMemo(
    () => catalog.sarees.filter((s) => s.visible !== false),
    [catalog.sarees]
  );

  const heroSilks = useMemo(() => {
    const flagged = sarees.filter((s) => s.inHero);
    return flagged.length > 0 ? flagged : sarees.slice(0, 8);
  }, [sarees]);

  const rack = useMemo(
    () => catalog.rack.filter((r) => r.visible !== false),
    [catalog.rack]
  );

  const entityMap = useMemo(() => {
    const m = new Map<string, SilkPalette | RackGarment>();
    for (const s of catalog.sarees) m.set(s.id, s);
    for (const r of catalog.rack) m.set(r.id, r);
    return m;
  }, [catalog.sarees, catalog.rack]);

  const resolvePrice = useCallback(
    (id: string, fallback: number) => {
      const item = entityMap.get(id);
      return typeof item?.price === 'number' && item.price > 0 ? item.price : fallback;
    },
    [entityMap]
  );

  const resolveComparePrice = useCallback(
    (id: string) => {
      const item = entityMap.get(id);
      return typeof item?.compareAtPrice === 'number' && item.compareAtPrice > (item.price || 0)
        ? item.compareAtPrice
        : undefined;
    },
    [entityMap]
  );

  const resolveStock = useCallback(
    (id: string) => {
      const item = entityMap.get(id);
      return typeof item?.stock === 'number' ? item.stock : 5;
    },
    [entityMap]
  );

  const resolveImage = useCallback(
    (id: string, fallback?: string) => {
      const item = entityMap.get(id);
      return item?.image && item.image.trim() ? item.image.trim() : fallback;
    },
    [entityMap]
  );

  const isItemVisible = useCallback(
    (id: string) => {
      const item = entityMap.get(id);
      return item ? item.visible !== false : true;
    },
    [entityMap]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const persistBag = (next: BagItem[]) => {
    setBag(next);
    cacheSet('bag', next);
  };

  const addToBag = useCallback(
    (incoming: Omit<BagItem, 'quantity'>) => {
      setBag((prev) => {
        const idx = prev.findIndex((i) => i.id === incoming.id && i.size === incoming.size);
        let next: BagItem[];
        if (idx >= 0) {
          next = prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
          next = [...prev, { ...incoming, quantity: 1 }];
        }
        cacheSet('bag', next);
        return next;
      });
      setPulseBag((p) => p + 1);
      showToast(`Added ${incoming.name} to bag`);
    },
    [showToast]
  );

  const updateQty = useCallback((id: string, delta: number) => {
    setBag((prev) => {
      const next = prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0);
      cacheSet('bag', next);
      return next;
    });
  }, []);

  const removeFromBag = useCallback((id: string) => {
    setBag((prev) => {
      const next = prev.filter((item) => item.id !== id);
      cacheSet('bag', next);
      return next;
    });
  }, []);

  const clearBag = useCallback(() => {
    persistBag([]);
  }, []);

  const toggleWishlist = useCallback(
    (item: WishlistItem) => {
      setWishlist((prev) => {
        const exists = prev.some((w) => w.id === item.id);
        const next = exists ? prev.filter((w) => w.id !== item.id) : [...prev, item];
        cacheSet('wishlist', next);
        showToast(exists ? `Removed ${item.name}` : `Saved ${item.name} to wishlist`);
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (id: string) => wishlist.some((w) => w.id === id),
    [wishlist]
  );

  const bagCount = useMemo(() => bag.reduce((s, i) => s + i.quantity, 0), [bag]);
  const bagSubtotal = useMemo(() => bag.reduce((s, i) => s + i.price * i.quantity, 0), [bag]);
  const bagSavings = useMemo(
    () =>
      bag.reduce(
        (s, i) => s + Math.max(0, (i.originalPrice || i.price) - i.price) * i.quantity,
        0
      ),
    [bag]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      bag,
      wishlist,
      bagCount,
      wishlistCount: wishlist.length,
      bagSubtotal,
      bagSavings,
      isBagOpen,
      isWishlistOpen,
      isVisitOpen,
      openBag: () => setIsBagOpen(true),
      closeBag: () => setIsBagOpen(false),
      openWishlist: () => setIsWishlistOpen(true),
      closeWishlist: () => setIsWishlistOpen(false),
      openVisit: () => setIsVisitOpen(true),
      closeVisit: () => setIsVisitOpen(false),
      addToBag,
      updateQty,
      removeFromBag,
      clearBag,
      toggleWishlist,
      isWishlisted,
      toastMessage,
      showToast,
      activeNavId,
      setActiveNavId,
      pulseBag,
      catalogLoading,
      catalogError,
      brand,
      sarees,
      heroSilks,
      rack,
      moods: catalog.moods,
      looks: catalog.looks,
      reels: catalog.reels,
      bridalLamps: catalog.bridalLamps,
      loomSilks: catalog.loomSilks,
      liveBanner,
      contact,
      resolvePrice,
      resolveComparePrice,
      resolveStock,
      resolveImage,
      isItemVisible,
    }),
    [
      bag,
      wishlist,
      bagCount,
      bagSubtotal,
      bagSavings,
      isBagOpen,
      isWishlistOpen,
      isVisitOpen,
      addToBag,
      updateQty,
      removeFromBag,
      clearBag,
      toggleWishlist,
      isWishlisted,
      toastMessage,
      showToast,
      activeNavId,
      pulseBag,
      catalogLoading,
      catalogError,
      brand,
      sarees,
      heroSilks,
      rack,
      catalog.moods,
      catalog.looks,
      catalog.reels,
      catalog.bridalLamps,
      catalog.loomSilks,
      liveBanner,
      contact,
      resolvePrice,
      resolveComparePrice,
      resolveStock,
      resolveImage,
      isItemVisible,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
