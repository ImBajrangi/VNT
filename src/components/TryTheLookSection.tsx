import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatINR, type LookPiece } from '../data/catalog';
import { useSwipe } from '../lib/useSwipe';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

/**
 * Try the Look (Pseudocode #10 & #11):
 * - Line-up of styled looks on a clean ivory floor; center crisp, flanks softer/smaller.
 * - Hover or hold any of the 6 pieces beside her to glide smoothly into where she wears it.
 * - Add full look to bag takes all 6 pieces with an automatic 10% ensemble privilege.
 */
export const TryTheLookSection: React.FC = () => {
  const { addToBag, looks: STYLED_LOOKS } = useStore();
  const [activeIdx, setActiveIdx] = useState(0); // Default to Magenta Ensemble matching the 6 real accessory cutouts
  const [focusedPiece, setFocusedPiece] = useState<LookPiece | null>(null);

  const count = STYLED_LOOKS.length;
  const safeIdx = count > 0 ? activeIdx % count : 0;
  const active = STYLED_LOOKS[safeIdx];

  const fullLookPrice = useMemo(
    () => (active ? active.pieces.reduce((sum, p) => sum + p.price, 0) : 0),
    [active]
  );
  const discountedPrice = Math.round(fullLookPrice * 0.9);

  const shift = (delta: number) => {
    if (count === 0) return;
    setFocusedPiece(null);
    setActiveIdx((i) => (i + delta + count) % count);
  };

  const swipe = useSwipe({
    onSwipeLeft: () => shift(1),
    onSwipeRight: () => shift(-1),
  });

  if (!active) return null;

  const getRelOffset = (idx: number) => {
    let diff = idx - activeIdx;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <section id="try-look" className="trylook" aria-labelledby="trylook-heading">
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">Curated styling</span>
          <h2 id="trylook-heading" className="sec-title">
            Try the <span className="text-shine">complete look.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Point at or tap any piece to inspect where it rests. Take all six together for 10% less.
        </p>
      </div>

      <div className="trylook__stage">
        {/* Left: Depth Line-up (Swipeable left/right) */}
        <div className="trylook__lineup" {...swipe} style={{ touchAction: 'pan-y' }}>
          <div className="trylook__models">
            {STYLED_LOOKS.map((look, idx) => {
              const offset = getRelOffset(idx);
              const isCenter = offset === 0;
              const abs = Math.abs(offset);
              const tx = offset * 42;
              const scale = isCenter ? 1 : Math.max(0.62, 0.84 - (abs - 1) * 0.14);
              const opacity = isCenter ? 1 : Math.max(0.28, 0.68 - (abs - 1) * 0.25);
              const zIndex = 10 - abs;

              const zoomStyle =
                isCenter && focusedPiece
                  ? {
                      transform: `scale(${focusedPiece.zoom})`,
                      transformOrigin: `${focusedPiece.focusX}% ${focusedPiece.focusY}%`,
                    }
                  : undefined;

              return (
                <button
                  key={look.id}
                  type="button"
                  className={`trylook__model ${isCenter ? 'is-center' : ''} ${
                    !isCenter && focusedPiece ? 'is-dimmed' : ''
                  }`}
                  style={{
                    transform: `translate3d(calc(-50% + ${tx}%), ${abs * 14}px, 0) scale(${scale})`,
                    opacity: !isCenter && focusedPiece ? 0.15 : opacity,
                    zIndex,
                  }}
                  onClick={() => {
                    if (!isCenter) {
                      setFocusedPiece(null);
                      setActiveIdx(idx);
                    }
                  }}
                  aria-label={`Select ${look.name}`}
                >
                  <div className="trylook__model-frame squircle">
                    <div className="trylook__zoom-inner" style={zoomStyle}>
                      <SilkPortrait
                        silk={{
                          id: look.sareeId,
                          name: look.name,
                          warp: look.pieces[0].swatch,
                          weft: look.pieces[1].swatch,
                          border: look.pieces[1].swatch,
                          zari: '#E5BF6A',
                          image: look.image,
                        }}
                        size="card"
                      />
                    </div>
                    {isCenter && focusedPiece && (
                      <span
                        className="trylook__pin"
                        style={{
                          left: `${focusedPiece.focusX}%`,
                          top: `${focusedPiece.focusY}%`,
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="trylook__controls">
            <button
              type="button"
              className="round-nav-btn"
              onClick={() => shift(-1)}
              aria-label="Previous look"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="trylook__active-meta">
              <strong>{active.name}</strong>
              <span>{active.occasion}</span>
            </div>
            <button
              type="button"
              className="round-nav-btn"
              onClick={() => shift(1)}
              aria-label="Next look"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Right: Six clean pieces on ivory floor */}
        <div
          className="trylook__pieces-col"
          onMouseLeave={() => setFocusedPiece(null)}
        >
          <div className="trylook__pieces-grid">
            {active.pieces.map((piece) => {
              const isFocused = focusedPiece?.id === piece.id;
              const pieceVisual =
                piece.role === 'Saree' && active.image && activeIdx !== 0
                  ? active.image
                  : piece.image;
              return (
                <button
                  key={piece.id}
                  type="button"
                  className={`look-piece ${isFocused ? 'is-focused' : ''} ${
                    focusedPiece && !isFocused ? 'is-muted' : ''
                  }`}
                  onMouseEnter={() => setFocusedPiece(piece)}
                  onFocus={() => setFocusedPiece(piece)}
                  onClick={() =>
                    setFocusedPiece((prev) => (prev?.id === piece.id ? null : piece))
                  }
                >
                  {pieceVisual ? (
                    <img
                      src={pieceVisual}
                      alt={piece.name}
                      className="look-piece__img"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span
                      className="look-piece__swatch squircle"
                      style={{
                        background: `radial-gradient(circle at 30% 25%, rgba(255,250,235,0.45), transparent 55%), ${piece.swatch}`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="look-piece__info">
                    <span className="look-piece__role">{piece.role}</span>
                    <strong className="look-piece__name">{piece.name}</strong>
                    <span className="look-piece__price">{formatINR(piece.price)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="trylook__bundle">
            <div>
              <div className="trylook__bundle-price">
                <strong>{formatINR(discountedPrice)}</strong>
                <s>{formatINR(fullLookPrice)}</s>
                <span className="badge-save">Save 10%</span>
              </div>
              <p className="trylook__bundle-note">All 6 styled pieces matched together</p>
            </div>
            <PillButton
              label="Add full look"
              activeLabel="Adding look..."
              doneLabel="Look added"
              variant="primary"
              icon="plus"
              onAction={() =>
                addToBag({
                  id: `${active.id}-bundle`,
                  name: `${active.name} (Full Look)`,
                  subtitle: '6 matched pieces · 10% ensemble privilege',
                  price: discountedPrice,
                  originalPrice: fullLookPrice,
                  image: active.image,
                  swatch: active.pieces[0].swatch,
                  tag: '10% OFF LOOK',
                })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
};
