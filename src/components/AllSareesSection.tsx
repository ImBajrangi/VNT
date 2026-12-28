import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { ALL_SAREES, formatINR } from '../data/catalog';
import { cacheGet, cacheSet } from '../lib/cache';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

const KINDS = ['All', 'Kanjivaram', 'Banarasi', 'Bridal', 'Soft Silk', 'Tissue', 'Organza'] as const;
const PRICE_BANDS = [
  { id: 'all', label: 'Any Price', min: 0, max: Infinity },
  { id: 'under-25', label: 'Under ₹25k', min: 0, max: 25000 },
  { id: '25-35', label: '₹25k – ₹35k', min: 25000, max: 35000 },
  { id: '35-plus', label: '₹35k+', min: 35000, max: Infinity },
] as const;

/**
 * Find Your Forever Saree (Pseudocode #13):
 * Endless wheel-arc row of cards with filters for kind, colour, and price.
 * Choices that would yield zero results are automatically disabled.
 * Women rise taller than their silk card; a patterned gold halo turns behind the active card.
 */
export const AllSareesSection: React.FC = () => {
  const {
    addToBag,
    toggleWishlist,
    isWishlisted,
    resolvePrice,
    resolveComparePrice,
    resolveStock,
    resolveImage,
    isItemVisible,
  } = useStore();
  const [kind, setKind] = useState<string>(() => cacheGet('filter_kind', 'All'));
  const [color, setColor] = useState<string>('All');
  const [priceBand, setPriceBand] = useState<string>('all');
  const [index, setIndex] = useState(0);

  const colors = useMemo(() => {
    const uniq = Array.from(new Set(ALL_SAREES.map((s) => s.colorFamily)));
    return ['All', ...uniq];
  }, []);

  const bandObj = PRICE_BANDS.find((b) => b.id === priceBand) || PRICE_BANDS[0];

  const filtered = useMemo(() => {
    return ALL_SAREES.filter((s) => {
      if (!isItemVisible(s.id)) return false;
      const p = resolvePrice(s.id, s.price);
      if (kind !== 'All' && s.kind !== kind) return false;
      if (color !== 'All' && s.colorFamily !== color) return false;
      if (p < bandObj.min || p > bandObj.max) return false;
      return true;
    });
  }, [kind, color, bandObj, isItemVisible, resolvePrice]);

  const safeIdx = filtered.length > 0 ? index % filtered.length : 0;

  const canPickKind = (k: string) =>
    k === 'All' ||
    ALL_SAREES.some(
      (s) =>
        s.kind === k &&
        (color === 'All' || s.colorFamily === color) &&
        s.price >= bandObj.min &&
        s.price <= bandObj.max
    );

  const canPickColor = (c: string) =>
    c === 'All' ||
    ALL_SAREES.some(
      (s) =>
        (kind === 'All' || s.kind === kind) &&
        s.colorFamily === c &&
        s.price >= bandObj.min &&
        s.price <= bandObj.max
    );

  const shift = (delta: number) => {
    if (filtered.length === 0) return;
    setIndex((i) => (i + delta + filtered.length) % filtered.length);
  };

  const getOffset = (i: number) => {
    const n = filtered.length;
    if (n <= 1) return 0;
    let d = i - safeIdx;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <section id="all-sarees" className="archive" aria-labelledby="archive-heading">
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">The complete collection · {ALL_SAREES.length} heirloom weaves</span>
          <h2 id="archive-heading" className="sec-title">
            Find your <span className="text-shine">forever saree.</span>
          </h2>
        </div>
        <div className="archive__filter-summary">
          <strong>{filtered.length}</strong> of {ALL_SAREES.length} drapes shown
          {(kind !== 'All' || color !== 'All' || priceBand !== 'all') && (
            <button
              type="button"
              className="link-reset"
              onClick={() => {
                setKind('All');
                cacheSet('filter_kind', 'All');
                setColor('All');
                setPriceBand('all');
                setIndex(0);
              }}
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="archive__filters">
        <div className="chip-row" role="group" aria-label="Filter by weave kind">
          {KINDS.map((k) => {
            const enabled = canPickKind(k);
            return (
              <button
                key={k}
                type="button"
                className={`chip squircle ${kind === k ? 'is-active' : ''}`}
                disabled={!enabled && kind !== k}
                onClick={() => {
                  setKind(k);
                  cacheSet('filter_kind', k);
                  setIndex(0);
                }}
              >
                {k}
              </button>
            );
          })}
        </div>

        <div className="chip-row chip-row--secondary">
          <div className="color-chips" role="group" aria-label="Filter by colour">
            {colors.map((c) => {
              const enabled = canPickColor(c);
              return (
                <button
                  key={c}
                  type="button"
                  className={`chip chip--sm squircle ${color === c ? 'is-active' : ''}`}
                  disabled={!enabled && color !== c}
                  onClick={() => {
                    setColor(c);
                    setIndex(0);
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <div className="price-chips" role="group" aria-label="Filter by price">
            {PRICE_BANDS.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`chip chip--sm squircle ${priceBand === b.id ? 'is-active' : ''}`}
                onClick={() => {
                  setPriceBand(b.id);
                  setIndex(0);
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Endless Arc Wheel Stage */}
      <div className="archive__arc-wrap">
        <div className="archive__arc">
          {filtered.map((saree, idx) => {
            const offset = getOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 3) return null;
            const isCenter = offset === 0;
            const saved = isWishlisted(saree.id);
            const livePrice = resolvePrice(saree.id, saree.price);
            const comparePrice = resolveComparePrice(saree.id);
            const stock = resolveStock(saree.id);
            const liveImage = resolveImage(saree.id, saree.image);
            const soldOut = stock <= 0;

            // Place cards along the rim of a giant wheel
            const xPct = offset * 108;
            const dropY = abs * abs * 16;
            const rot = offset * 4.5;
            const scale = isCenter ? 1.04 : Math.max(0.76, 0.94 - (abs - 1) * 0.1);
            const opacity = isCenter ? 1 : Math.max(0.45, 0.9 - abs * 0.16);

            return (
              <article
                key={saree.id}
                className={`arc-card squircle ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: `translate3d(calc(-50% + ${xPct}%), ${dropY}px, 0) rotate(${rot}deg) scale(${scale})`,
                  opacity,
                  zIndex: 10 - abs,
                }}
                onClick={() => {
                  if (!isCenter) setIndex(idx);
                }}
              >
                <div
                  className="arc-card__silk squircle"
                  style={{
                    background: `linear-gradient(155deg, ${saree.warp} 0%, ${saree.weft} 72%, ${saree.border} 100%)`,
                    borderColor: saree.zari,
                  }}
                >
                  <span
                    className={`arc-card__halo ${isCenter ? 'is-spinning' : ''}`}
                    style={{ borderColor: saree.zari }}
                    aria-hidden="true"
                  />
                  <div className="arc-card__portrait">
                    <SilkPortrait silk={{ ...saree, image: liveImage }} size="card" />
                  </div>
                  {soldOut ? (
                    <span className="arc-card__stock stock-pill stock-pill--out">Sold out</span>
                  ) : stock <= 3 ? (
                    <span className="arc-card__stock stock-pill stock-pill--low">{stock} left</span>
                  ) : null}
                  <button
                    type="button"
                    className={`arc-card__heart ${saved ? 'is-saved' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist({
                        id: saree.id,
                        name: saree.name,
                        subtitle: saree.subtitle,
                        price: livePrice,
                        image: liveImage,
                        swatch: saree.warp,
                      });
                    }}
                    aria-label={saved ? `Remove ${saree.name} from wishlist` : `Save ${saree.name}`}
                  >
                    <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="arc-card__body">
                  <span className="arc-card__kind">{saree.kind}</span>
                  <h3 className="arc-card__title">{saree.name}</h3>
                  <div className="arc-card__foot">
                    <div className="arc-card__price-stack">
                      <strong>{formatINR(livePrice)}</strong>
                      {comparePrice && <s>{formatINR(comparePrice)}</s>}
                    </div>
                    <PillButton
                      label={soldOut ? 'Sold' : 'Add'}
                      doneLabel="Added"
                      variant="primary"
                      icon="plus"
                      className="pill-btn--sm"
                      disabled={soldOut}
                      onAction={() =>
                        addToBag({
                          id: saree.id,
                          name: saree.name,
                          subtitle: saree.subtitle,
                          price: livePrice,
                          originalPrice: comparePrice,
                          image: liveImage,
                          swatch: saree.warp,
                        })
                      }
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="archive__nav">
          <button
            type="button"
            className="round-nav-btn"
            onClick={() => shift(-1)}
            aria-label="Previous saree"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="archive__counter">
            {filtered.length > 0 ? `${safeIdx + 1} / ${filtered.length}` : '0 / 0'}
          </span>
          <button
            type="button"
            className="round-nav-btn"
            onClick={() => shift(1)}
            aria-label="Next saree"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};
