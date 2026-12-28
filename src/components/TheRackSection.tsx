import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import { RACK_GARMENTS, formatINR, type RackGarment } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

const RACK_CATEGORIES = ['All', 'Sarees', 'Checks', 'Bridal', 'Blouses'] as const;

/**
 * The Rack (Pseudocode #14):
 * Wooden hangers suspended along a gleaming brass rail.
 * Each garment swings via damped spring pendulum physics; brushing the pointer
 * sways items realistically and propagates gentle momentum to neighbors.
 * Clicking any garment pulls it off the rail into a front/back inspection view with size selector.
 */
export const TheRackSection: React.FC = () => {
  const { addToBag, resolvePrice, resolveStock, isItemVisible } = useStore();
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
    [category, isItemVisible]
  );

  // Spring physics states (gentle sway so adjacent drapes never collide/overlap)
  const anglesRef = useRef<number[]>([]);
  const velsRef = useRef<number[]>([]);
  const garmentRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    anglesRef.current = items.map((_, i) => Math.sin(i * 1.4) * 1.8);
    velsRef.current = items.map(() => 0);
  }, [items]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    const step = () => {
      for (let i = 0; i < items.length; i++) {
        const a = anglesRef.current[i] || 0;
        let v = velsRef.current[i] || 0;
        // Restoring gravity torque + air damping
        v += -a * 0.045;
        v *= 0.9;
        // Gentle neighbor coupling
        if (i > 0) v += ((anglesRef.current[i - 1] || 0) - a) * 0.008;
        if (i < items.length - 1) v += ((anglesRef.current[i + 1] || 0) - a) * 0.008;

        const nextA = a + v;
        anglesRef.current[i] = nextA;
        velsRef.current[i] = v;

        const el = garmentRefs.current[i];
        if (el) {
          el.style.transform = `rotate(${nextA.toFixed(2)}deg)`;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [items]);

  const nudgeGarment = (idx: number, impulse = 10) => {
    if (velsRef.current[idx] === undefined) return;
    velsRef.current[idx] += (Math.random() > 0.5 ? 1 : -1) * impulse;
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
    if (g.pattern === 'checks') {
      return {
        background: `repeating-linear-gradient(90deg, transparent 0 18px, ${g.zari}44 18px 21px), repeating-linear-gradient(0deg, transparent 0 18px, ${stripe}88 18px 22px), ${bgBase}`,
      };
    }
    if (g.pattern === 'stripes') {
      return {
        background: `repeating-linear-gradient(90deg, ${bgBase} 0 14px, ${stripe} 14px 22px, ${g.zari}88 22px 24px)`,
      };
    }
    if (g.pattern === 'brocade') {
      return {
        background: `radial-gradient(circle at 50% 50%, ${g.zari}55 0 3px, transparent 4px) 0 0 / 22px 22px, linear-gradient(160deg, ${bgBase}, ${stripe})`,
      };
    }
    return {
      background: `radial-gradient(circle at 50% 50%, ${g.zari}77 0 2.5px, transparent 3.5px) 0 0 / 28px 28px, ${bgBase}`,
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

      {/* Wooden hangers on brass rail */}
      <div className="rack__stage">
        <div className="rack__rail" aria-hidden="true" />
        <div className="rack__row">
          {items.map((g, idx) => {
            const hasRealPhoto = Boolean(g.image);
            return (
              <button
                key={g.id}
                ref={(el) => {
                  garmentRefs.current[idx] = el;
                }}
                type="button"
                className="hanger"
                onMouseEnter={() => nudgeGarment(idx, 6)}
                onPointerDown={() => nudgeGarment(idx, 8)}
                onClick={() => openGarment(g)}
                aria-label={`Inspect ${g.name}, ${formatINR(g.price)}`}
              >
                {hasRealPhoto && g.image!.includes('rack-') ? (
                  <img
                    src={g.image}
                    alt=""
                    className="hanger__real-img"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <>
                    <span className="hanger__hook" aria-hidden="true" />
                    <span className="hanger__wood" aria-hidden="true" />
                    {hasRealPhoto ? (
                      <span className="hanger__cloth hanger__cloth--photo">
                        <img
                          src={g.image}
                          alt=""
                          className="hanger__thumb-img"
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                    ) : (
                      <span className="hanger__cloth squircle" style={renderFabricPattern(g)}>
                        <span className="hanger__zari-hem" style={{ background: g.zari }} />
                      </span>
                    )}
                  </>
                )}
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
                    image: selected.image,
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
