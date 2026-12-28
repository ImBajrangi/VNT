import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { BRAND, type StoreContact } from '../data/brand';
import { cacheGet, cacheSet } from '../lib/cache';
import { fetchLiveCatalog, getCachedCatalog, type CatalogItemOverride } from '../lib/liveCatalog';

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
  getOverride: (id: string) => CatalogItemOverride | undefined;
  resolvePrice: (id: string, fallback: number) => number;
  resolveComparePrice: (id: string) => number | undefined;
  resolveStock: (id: string) => number;
  resolveImage: (id: string, fallback?: string) => string | undefined;
  isItemVisible: (id: string) => boolean;
  liveBanner: string | null;
  contact: StoreContact;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bag, setBag] = useState<BagItem[]>(() => cacheGet<BagItem[]>('bag', []));
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => cacheGet<WishlistItem[]>('wishlist', []));
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeNavId, setActiveNavId] = useState('hero');
  const [pulseBag, setPulseBag] = useState(0);
  const [overrides, setOverrides] = useState<Record<string, CatalogItemOverride>>(
    () => getCachedCatalog().items || {}
  );
  const [liveBanner, setLiveBanner] = useState<string | null>(
    () => getCachedCatalog().storeBanner || null
  );
  const [contact, setContact] = useState<StoreContact>(() => ({
    ...BRAND.defaultContact,
    ...(getCachedCatalog().contact || {}),
  }));

  useEffect(() => {
    let active = true;
    const syncLive = () => {
      fetchLiveCatalog().then((payload) => {
        if (!active) return;
        setOverrides(payload.items || {});
        if (payload.storeBanner) setLiveBanner(payload.storeBanner);
        if (payload.contact) {
          setContact({ ...BRAND.defaultContact, ...payload.contact });
        }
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
  }, []);

  const getOverride = useCallback((id: string) => overrides[id], [overrides]);
  const resolvePrice = useCallback(
    (id: string, fallback: number) => {
      const ov = overrides[id];
      return typeof ov?.price === 'number' && ov.price > 0 ? ov.price : fallback;
    },
    [overrides]
  );
  const resolveComparePrice = useCallback(
    (id: string) => {
      const ov = overrides[id];
      return typeof ov?.compareAtPrice === 'number' && ov.compareAtPrice > (ov.price || 0)
        ? ov.compareAtPrice
        : undefined;
    },
    [overrides]
  );
  const resolveStock = useCallback(
    (id: string) => {
      const ov = overrides[id];
      return typeof ov?.stock === 'number' ? Math.max(0, ov.stock) : 5;
    },
    [overrides]
  );
  const resolveImage = useCallback(
    (id: string, fallback?: string) => {
      const ov = overrides[id];
      return ov?.image && ov.image.trim() ? ov.image.trim() : fallback;
    },
    [overrides]
  );
  const isItemVisible = useCallback(
    (id: string) => {
      const ov = overrides[id];
      return ov?.visible !== false;
    },
    [overrides]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const persistBag = useCallback((next: BagItem[]) => {
    setBag(next);
    cacheSet('bag', next);
  }, []);

  const addToBag = useCallback(
    (item: Omit<BagItem, 'quantity'>) => {
      setBag((prev) => {
        const key = item.size ? `${item.id}::${item.size}` : item.id;
        const existing = prev.find((i) => (i.size ? `${i.id}::${i.size}` : i.id) === key);
        const next = existing
          ? prev.map((i) =>
              (i.size ? `${i.id}::${i.size}` : i.id) === key
                ? { ...i, quantity: i.quantity + 1 }
                : i
            )
          : [...prev, { ...item, id: key, quantity: 1 }];
        cacheSet('bag', next);
        return next;
      });
      setPulseBag((n) => n + 1);
      showToast(`Added "${item.name}" to bag`);
    },
    [showToast]
  );

  const updateQty = useCallback(
    (id: string, delta: number) => {
      setBag((prev) => {
        const next = prev
          .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
          .filter((i) => i.quantity > 0);
        cacheSet('bag', next);
        return next;
      });
    },
    []
  );

  const removeFromBag = useCallback(
    (id: string) => {
      setBag((prev) => {
        const next = prev.filter((i) => i.id !== id);
        cacheSet('bag', next);
        return next;
      });
    },
    []
  );

  const clearBag = useCallback(() => persistBag([]), [persistBag]);

  const toggleWishlist = useCallback(
    (item: WishlistItem) => {
      setWishlist((prev) => {
        const exists = prev.some((w) => w.id === item.id);
        const next = exists ? prev.filter((w) => w.id !== item.id) : [...prev, item];
        cacheSet('wishlist', next);
        showToast(exists ? `Removed from wishlist` : `Saved "${item.name}"`);
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (id: string) => wishlist.some((w) => w.id === id),
    [wishlist]
  );

  const bagCount = useMemo(() => bag.reduce((sum, i) => sum + i.quantity, 0), [bag]);
  const bagSubtotal = useMemo(() => bag.reduce((sum, i) => sum + i.price * i.quantity, 0), [bag]);
  const bagSavings = useMemo(
    () =>
      bag.reduce(
        (sum, i) => sum + (i.originalPrice && i.originalPrice > i.price ? (i.originalPrice - i.price) * i.quantity : 0),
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
      openBag: () => {
        setIsWishlistOpen(false);
        setIsVisitOpen(false);
        setIsBagOpen(true);
      },
      closeBag: () => setIsBagOpen(false),
      openWishlist: () => {
        setIsBagOpen(false);
        setIsVisitOpen(false);
        setIsWishlistOpen(true);
      },
      closeWishlist: () => setIsWishlistOpen(false),
      openVisit: () => {
        setIsBagOpen(false);
        setIsWishlistOpen(false);
        setIsVisitOpen(true);
      },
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
      getOverride,
      resolvePrice,
      resolveComparePrice,
      resolveStock,
      resolveImage,
      isItemVisible,
      liveBanner,
      contact,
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
      getOverride,
      resolvePrice,
      resolveComparePrice,
      resolveStock,
      resolveImage,
      isItemVisible,
      liveBanner,
      contact,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
