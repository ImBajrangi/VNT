import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import { formatINR, type RackGarment } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

const RACK_CATEGORIES = ['All', 'Sarees', 'Checks', 'Bridal', 'Blouses'] as const;

/**
 * The Rack — polished wooden-hanger brass showroom rail:
 * - Brass rail spans the FULL scrollable row (never ends mid-scroll).
 * - Only the hanging garment swings (damped pendulum clamped to ±5.5°);
 *   product name & price stay rock-steady and level underneath (zero colliding text).
 * - Zero ugly white boxes behind transparent cutouts (`piece-saree`, `piece-blouse`).
 * - Real silk pleat shading overlays give folded drapes genuine cloth depth.
 */
export const TheRackSection: React.FC = () => {
  const { rack: RACK_GARMENTS, addToBag, resolvePrice, resolveStock, resolveImage, isItemVisible } = useStore();
  const [category, setCategory] = useState<string>('All');
  const [selected, setSelected] = useState<RackGarment | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [flipped, setFlipped] = useState(false);

  const items = useMemo(
    () =>
      (category === 'All'
        ? RACK_GARMENTS
        : RACK_GARMENTS.filter((g) => g.category === category)
      ).filter((g) => isItemVisible(g.id)),
    [RACK_GARMENTS, category, isItemVisible]
  );

  // Rotate ONLY the hanging cloth — keep labels stationary!
  const anglesRef = useRef<number[]>([]);
  const velsRef = useRef<number[]>([]);
  const swingRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    anglesRef.current = items.map(() => 0);
    velsRef.current = items.map(() => 0);
  }, [items]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const step = () => {
      for (let i = 0; i < items.length; i++) {
        const a = anglesRef.current[i] || 0;
        let v = velsRef.current[i] || 0;
        v += -a * 0.055;
        v *= 0.88;
        if (i > 0) v += ((anglesRef.current[i - 1] || 0) - a) * 0.008;
        if (i < items.length - 1) v += ((anglesRef.current[i + 1] || 0) - a) * 0.008;

        const nextA = Math.max(-5.5, Math.min(5.5, a + v));
        anglesRef.current[i] = nextA;
        velsRef.current[i] = v;

        const el = swingRefs.current[i];
        if (el) {
          el.style.transform = `rotate(${nextA.toFixed(2)}deg)`;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [items]);

  const nudgeGarment = (idx: number, impulse = 1.6) => {
    if (velsRef.current[idx] === undefined) return;
    velsRef.current[idx] += (idx % 2 === 0 ? 1 : -1) * impulse;
    if (velsRef.current[idx - 1] !== undefined) velsRef.current[idx - 1] -= impulse * 0.35;
    if (velsRef.current[idx + 1] !== undefined) velsRef.current[idx + 1] += impulse * 0.35;
  };

  const openGarment = (g: RackGarment) => {
    setSelected(g);
    setSelectedSize(g.sizes[0]);
    setFlipped(false);
  };

  const renderFabricPattern = (g: RackGarment, backSide = false) => {
    const bgBase = backSide ? g.secondaryColor : g.color;
    const stripe = backSide ? g.color : g.secondaryColor;
    // Layered vertical silk pleat shadow overlay so draped swatches feel like real folded cloth
    const pleats =
      'linear-gradient(90deg, rgba(12,6,8,0.28) 0%, rgba(255,244,220,0.16) 14%, rgba(12,6,8,0.24) 30%, rgba(255,244,220,0.18) 48%, rgba(12,6,8,0.22) 66%, rgba(255,244,220,0.14) 84%, rgba(12,6,8,0.32) 100%)';

    if (g.pattern === 'checks') {
      return {
        backgroundImage: `${pleats}, repeating-linear-gradient(90deg, transparent 0 18px, ${g.zari}55 18px 20px), repeating-linear-gradient(0deg, transparent 0 18px, ${stripe}99 18px 21px)`,
        backgroundColor: bgBase,
      };
    }
    if (g.pattern === 'stripes') {
      return {
        backgroundImage: `${pleats}, repeating-linear-gradient(90deg, ${bgBase} 0 14px, ${stripe} 14px 22px, ${g.zari}99 22px 24px)`,
      };
    }
    if (g.pattern === 'brocade') {
      return {
        backgroundImage: `${pleats}, radial-gradient(circle at 50% 50%, ${g.zari}77 0 2.6px, transparent 3.4px)`,
        backgroundSize: '100% 100%, 22px 22px',
        backgroundColor: bgBase,
      };
    }
    return {
      backgroundImage: `${pleats}, radial-gradient(circle at 50% 50%, ${g.zari}88 0 2.5px, transparent 3.2px)`,
      backgroundSize: '100% 100%, 26px 26px',
      backgroundColor: bgBase,
    };
  };

  return (
    <section id="the-rack" className="rack" aria-labelledby="rack-heading">
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">Atelier showroom</span>
          <h2 id="rack-heading" className="sec-title">
            Every silk, <span className="text-shine">on the rail.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Brush along the brass rail to sway the drapes. Tap any piece to inspect front, back, and weave details.
        </p>
      </div>

      {/* Full-width scrollable brass rail */}
      <div className="rack__stage">
        <div className="rack__row">
          {/* Rail lives INSIDE rack__row so it always spans 100% across every item! */}
          <div className="rack__rail" aria-hidden="true" />

          {items.map((g, idx) => {
            const liveImg = resolveImage(g.id, g.image);
            const isRackCutout = Boolean(liveImg && liveImg.includes('rack-'));
            const isPieceCutout = Boolean(liveImg && liveImg.includes('piece-'));
            const isRemoteUpload = Boolean(liveImg && /^https?:\/\//i.test(liveImg));
            const isEmeraldVariant = g.id === 'r2' && !isRemoteUpload;

            return (
              <button
                key={g.id}
                type="button"
                className="hanger"
                onMouseEnter={() => nudgeGarment(idx, 1.5)}
                onPointerDown={() => nudgeGarment(idx, 1.8)}
                onClick={() => openGarment(g)}
                aria-label={`Inspect ${g.name}, ${formatINR(g.price)}`}
              >
                <span
                  ref={(el) => {
                    swingRefs.current[idx] = el;
                  }}
                  className="hanger__swing"
                >
                  {isRackCutout ? (
                    <img
                      src={liveImg}
                      alt=""
                      className="hanger__real-img"
                      style={isEmeraldVariant ? { filter: 'hue-rotate(118deg) saturate(1.12) drop-shadow(0 18px 22px rgba(23,18,14,0.28))' } : undefined}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : isPieceCutout || isRemoteUpload ? (
                    <span className={`hanger__piece-wrap ${g.id === 'r8' ? 'is-blouse' : 'is-folded'}`}>
                      <span className="hanger__hook" aria-hidden="true" />
                      <span className="hanger__wood" aria-hidden="true" />
                      {g.id !== 'r8' && (
                        <span className="hanger__clips" aria-hidden="true">
                          <span />
                          <span />
                        </span>
                      )}
                      <img
                        src={liveImg}
                        alt=""
                        className="hanger__piece-img"
                        style={isRemoteUpload ? { borderRadius: 10, objectFit: 'cover' } : undefined}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                  ) : (
                    <span className="hanger__drape-wrap">
                      <span className="hanger__hook" aria-hidden="true" />
                      <span className="hanger__wood" aria-hidden="true" />
                      <span className="hanger__cloth" style={renderFabricPattern(g)}>
                        <span className="hanger__zari-hem" style={{ background: g.zari }} />
                      </span>
                    </span>
                  )}
                </span>

                {/* Stationary level label — never collides with neighbors! */}
                <span className="hanger__tag">
                  <strong>{g.name}</strong>
                  <span>{resolveStock(g.id) <= 0 ? 'Sold out' : formatINR(resolvePrice(g.id, g.price))}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category buttons refill the rail */}
      <div className="rack__tabs" role="group" aria-label="Filter rack category">
        {RACK_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip squircle ${category === cat ? 'is-active' : ''}`}
            onClick={() => {
              setCategory(cat);
              setSelected(null);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Inspection Modal when taken off the rail */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div
            className="rack-modal squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={selected.name}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close garment preview"
            >
              <X size={18} />
            </button>

            <div className="rack-modal__visual">
              <div
                className={`rack-modal__swatch squircle ${flipped ? 'is-flipped' : ''}`}
                style={renderFabricPattern(selected, flipped)}
              >
                <span className="rack-modal__side-badge">
                  {flipped ? 'Reverse Weave & Border' : 'Front Pallu Fold'}
                </span>
                <span className="rack-modal__zari-band" style={{ background: selected.zari }} />
              </div>
              <button
                type="button"
                className="rack-modal__flip"
                onClick={() => setFlipped((f) => !f)}
              >
                <RotateCw size={15} />
                <span>Turn garment ({flipped ? 'Front' : 'Back'})</span>
              </button>
            </div>

            <div className="rack-modal__info">
              <span className="eyebrow">{selected.category}</span>
              <h3>{selected.name}</h3>
              <p className="rack-modal__price">
                {formatINR(resolvePrice(selected.id, selected.price))}
                {resolveStock(selected.id) <= 0 ? (
                  <span className="stock-pill stock-pill--out">Sold out</span>
                ) : resolveStock(selected.id) <= 3 ? (
                  <span className="stock-pill stock-pill--low">
                    Only {resolveStock(selected.id)} left
                  </span>
                ) : null}
              </p>

              <dl className="rack-modal__specs">
                <div>
                  <dt>Fabric</dt>
                  <dd>{selected.fabric}</dd>
                </div>
                <div>
                  <dt>Weight</dt>
                  <dd>{selected.weight}</dd>
                </div>
                <div>
                  <dt>Weave</dt>
                  <dd>{selected.pattern}</dd>
                </div>
              </dl>

              <div className="rack-modal__sizes">
                <span className="rack-modal__sizes-label">Select cut / size</span>
                <div className="chip-row">
                  {selected.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`chip chip--sm squircle ${selectedSize === sz ? 'is-active' : ''}`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <PillButton
                label={resolveStock(selected.id) <= 0 ? 'Sold out' : 'Add to bag'}
                activeLabel="Adding..."
                doneLabel="Added to bag"
                variant="primary"
                icon="plus"
                disabled={resolveStock(selected.id) <= 0}
                onAction={() => {
                  addToBag({
                    id: selected.id,
                    name: selected.name,
                    subtitle: `${selected.fabric} · ${selected.weight}`,
                    price: resolvePrice(selected.id, selected.price),
                    swatch: selected.color,
                    image: resolveImage(selected.id, selected.image),
                    size: selectedSize,
                  });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
