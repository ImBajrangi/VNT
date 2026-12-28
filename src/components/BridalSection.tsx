import React, { useMemo, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useSwipe } from '../lib/useSwipe';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

/**
 * The Bridal Collection (Pseudocode #16):
 * Ancient South Indian granite temple corridor before dawn (`temple-corridor.webp`).
 * Pointer/finger carries a warm flame; touching or clicking any of the 7 brass oil lamps
 * ignites it, lights the marigold arch, and reveals that bridal silk.
 */
export const BridalSection: React.FC = () => {
  const {
    bridalLamps: BRIDAL_LAMPS,
    addToBag,
    toggleWishlist,
    isWishlisted,
    resolvePrice,
    resolveStock,
    resolveImage,
  } = useStore();
  const [litIds, setLitIds] = useState<string[]>(['lamp-1']);
  const [activeId, setActiveId] = useState<string>('lamp-1');
  const [flame, setFlame] = useState({ x: 50, y: 65, active: false });
  const stageRef = useRef<HTMLElement | null>(null);

  const active = useMemo(
    () => BRIDAL_LAMPS.find((l) => l.id === activeId) || BRIDAL_LAMPS[0],
    [BRIDAL_LAMPS, activeId]
  );

  const igniteLamp = (id: string) => {
    setLitIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
  };

  const shiftLamp = (delta: number) => {
    if (BRIDAL_LAMPS.length === 0) return;
    const cur = BRIDAL_LAMPS.findIndex((l) => l.id === activeId);
    const next = (cur + delta + BRIDAL_LAMPS.length) % BRIDAL_LAMPS.length;
    igniteLamp(BRIDAL_LAMPS[next].id);
  };

  const brideSwipe = useSwipe({
    onSwipeLeft: () => shiftLamp(1),
    onSwipeRight: () => shiftLamp(-1),
  });

  if (!active) return null;

  const litCount = litIds.length;
  const activePrice = resolvePrice(active.sareeId, active.price);
  const activeStock = resolveStock(active.sareeId);
  const activeImage = resolveImage(active.sareeId, active.image);
  const activeSoldOut = activeStock <= 0;
  const saved = isWishlisted(active.sareeId);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setFlame({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      id="bridal"
      ref={stageRef}
      className="bridal"
      aria-labelledby="bridal-heading"
      onPointerMove={handleMove}
      onPointerLeave={() => setFlame((f) => ({ ...f, active: false }))}
    >
      {/* Real temple corridor WebP photograph tinted dark pre-dawn */}
      <img
        src="/images/temple-corridor.webp"
        alt="Carved granite South Indian temple corridor"
        className="bridal__bg"
        loading="lazy"
        decoding="async"
      />
      <div className="bridal__dark-veil" aria-hidden="true" />

      {/* Warm glow radiated from the active lit lamp */}
      <div
        className="bridal__arch-glow"
        style={{
          opacity: 0.45 + (litCount / BRIDAL_LAMPS.length) * 0.4,
        }}
        aria-hidden="true"
      />

      {/* Pointer flame lantern */}
      {flame.active && (
        <div
          className="bridal__pointer-flame"
          style={{
            left: `${flame.x}%`,
            top: `${flame.y}%`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Subtle falling marigold petals (transform-only GPU loop) */}
      <div className="bridal__petals" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="bridal__petal"
            style={{
              left: `${8 + i * 9}%`,
              animationDelay: `${i * 0.9}s`,
              animationDuration: `${8 + (i % 4) * 1.8}s`,
            }}
          />
        ))}
      </div>

      <div className="bridal__grid">
        {/* Left copy + lamp counter */}
        <div className="bridal__left">
          <span className="eyebrow eyebrow--gold">For the muhurtham, and every vow after</span>
          <h2 id="bridal-heading" className="sec-title sec-title--inverse">
            The Bridal <span className="text-shine-gold">Collection.</span>
          </h2>
          <p className="bridal__desc">
            Carry the flame. Touch a brass lamp and its bride steps out beneath the marigold arch.
          </p>

          <div className="bridal__counter" aria-live="polite">
            <div className="bridal__flames-row" aria-hidden="true">
              {BRIDAL_LAMPS.map((l) => (
                <span
                  key={l.id}
                  className={`bridal__mini-flame ${litIds.includes(l.id) ? 'is-lit' : ''}`}
                />
              ))}
            </div>
            <span>
              <strong>{litCount}</strong> of {BRIDAL_LAMPS.length} lamps lit
            </span>
          </div>
        </div>

        {/* Center marigold arch & revealed bride (swipeable left/right to light next lamp) */}
        <div className="bridal__center" style={{ touchAction: 'pan-y' }} {...brideSwipe}>
          <div className="bridal__marigold-arch">
            <div className="bridal__bride-wrap">
              <SilkPortrait
                key={active.id}
                silk={{
                  id: active.sareeId,
                  name: active.title,
                  warp: active.silkTone,
                  weft: '#480D15',
                  border: '#2E070D',
                  zari: '#E8C268',
                  image: activeImage,
                }}
                size="bridal"
              />
            </div>
          </div>
        </div>

        {/* Right active bridal saree meta + Add */}
        <div className="bridal__right">
          <h3 className="bridal__saree-title">{active.title}</h3>
          <p className="bridal__saree-sub">{active.subtitle}</p>
          <p className="bridal__saree-price">
            {formatINR(activePrice)}
            {activeSoldOut ? (
              <span className="stock-pill stock-pill--out">Sold out</span>
            ) : activeStock <= 3 ? (
              <span className="stock-pill stock-pill--low">Only {activeStock} left</span>
            ) : null}
          </p>
          <div className="bridal__actions">
            <PillButton
              label={activeSoldOut ? 'Sold out' : 'Add to bag'}
              activeLabel="Adding..."
              doneLabel="Added"
              variant="primary"
              icon="plus"
              disabled={activeSoldOut}
              onAction={() =>
                addToBag({
                  id: active.sareeId,
                  name: active.title,
                  subtitle: active.subtitle,
                  price: activePrice,
                  image: activeImage,
                  swatch: active.silkTone,
                  tag: 'BRIDAL EDIT',
                })
              }
            />
            <button
              type="button"
              className={`hero__heart ${saved ? 'is-saved' : ''}`}
              onClick={() =>
                toggleWishlist({
                  id: active.sareeId,
                  name: active.title,
                  subtitle: active.subtitle,
                  price: activePrice,
                  image: activeImage,
                  swatch: active.silkTone,
                })
              }
              aria-label={saved ? 'Remove from wishlist' : 'Save bridal saree'}
            >
              <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Row of 7 interactive brass oil lamps */}
      <div className="bridal__lamps" role="group" aria-label="Seven ceremonial bridal lamps">
        {BRIDAL_LAMPS.map((lamp, idx) => {
          const isLit = litIds.includes(lamp.id);
          const isActive = lamp.id === activeId;
          return (
            <button
              key={lamp.id}
              type="button"
              className={`brass-lamp ${isLit ? 'is-lit' : ''} ${isActive ? 'is-active' : ''}`}
              onClick={() => igniteLamp(lamp.id)}
              onMouseEnter={() => {
                if (isLit) setActiveId(lamp.id);
              }}
              aria-pressed={isActive}
              aria-label={`Lamp ${idx + 1}: ${lamp.title}${isLit ? ' (lit)' : ' (click to light)'}`}
            >
              <span className="brass-lamp__halo" aria-hidden="true" />
              <span className="brass-lamp__flame" aria-hidden="true" />
              <span className="brass-lamp__bowl" aria-hidden="true" />
              <span className="brass-lamp__stem" aria-hidden="true" />
              <span className="brass-lamp__base" aria-hidden="true" />
              <span className="brass-lamp__num">{idx + 1}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
