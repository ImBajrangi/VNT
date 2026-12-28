import React, { useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LOOM_SILKS, formatINR, type LoomSilkOption } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

type SlotKey = 'border' | 'body' | 'pallu';

interface WovenRow {
  border: LoomSilkOption;
  body: LoomSilkOption;
  pallu: LoomSilkOption;
}

const MAX_ROWS = 14;

/**
 * The Loom (Pseudocode #17):
 * Interactive wooden handloom seen from the weaver's seat.
 * Pick three silks: Border, Body, and Pallu.
 * Every throw adds new weft rows at the weaving edge; existing rows remember
 * the silk that wove them, so each change travels visibly down the hanging cloth.
 * Choosing all three unlocks 10% off the custom bundle.
 */
export const TheLoomSection: React.FC = () => {
  const { addToBag } = useStore();
  const [borderSilk, setBorderSilk] = useState<LoomSilkOption | null>(LOOM_SILKS[0]);
  const [bodySilk, setBodySilk] = useState<LoomSilkOption | null>(LOOM_SILKS[3]);
  const [palluSilk, setPalluSilk] = useState<LoomSilkOption | null>(null);
  const [shuttleSide, setShuttleSide] = useState<'left' | 'right'>('left');
  const [rows, setRows] = useState<WovenRow[]>(() =>
    Array.from({ length: 10 }, (_, idx) => ({
      border: LOOM_SILKS[0],
      body: idx < 4 ? LOOM_SILKS[2] : LOOM_SILKS[3],
      pallu: LOOM_SILKS[2],
    }))
  );
  const [lifted, setLifted] = useState(false);
  const lastThrowRef = useRef(0);

  const nextSlot: SlotKey | null = !borderSilk
    ? 'border'
    : !bodySilk
      ? 'body'
      : !palluSilk
        ? 'pallu'
        : null;

  const chosenCount = [borderSilk, bodySilk, palluSilk].filter(Boolean).length;
  const rawTotal = (borderSilk?.price || 0) + (bodySilk?.price || 0) + (palluSilk?.price || 0);
  const discountedTotal = Math.round(rawTotal * 0.9);

  const throwShuttle = useMemo(
    () => (b = borderSilk, bd = bodySilk, p = palluSilk) => {
      const now = performance.now();
      if (now - lastThrowRef.current < 160) return;
      lastThrowRef.current = now;
      setShuttleSide((s) => (s === 'left' ? 'right' : 'left'));
      const newRow: WovenRow = {
        border: b || LOOM_SILKS[0],
        body: bd || LOOM_SILKS[3],
        pallu: p || bd || LOOM_SILKS[2],
      };
      setRows((prev) => [newRow, ...prev.slice(0, MAX_ROWS - 1)]);
    },
    [borderSilk, bodySilk, palluSilk]
  );

  const handleSelectSilk = (silk: LoomSilkOption) => {
    setLifted(false);
    if (!borderSilk) {
      setBorderSilk(silk);
      throwShuttle(silk, bodySilk, palluSilk);
      return;
    }
    if (!bodySilk) {
      setBodySilk(silk);
      throwShuttle(borderSilk, silk, palluSilk);
      return;
    }
    if (!palluSilk) {
      setPalluSilk(silk);
      throwShuttle(borderSilk, bodySilk, silk);
      // Add a rich triple burst of pallu rows then gently lift finished drape
      window.setTimeout(() => throwShuttle(borderSilk, bodySilk, silk), 180);
      window.setTimeout(() => throwShuttle(borderSilk, bodySilk, silk), 360);
      window.setTimeout(() => setLifted(true), 560);
      return;
    }
    // Replace pallu and continue weaving
    setPalluSilk(silk);
    throwShuttle(borderSilk, bodySilk, silk);
    window.setTimeout(() => setLifted(true), 400);
  };

  const resetSlot = (slot: SlotKey) => {
    setLifted(false);
    if (slot === 'border') setBorderSilk(null);
    if (slot === 'body') setBodySilk(null);
    if (slot === 'pallu') setPalluSilk(null);
  };

  const weaveAnother = () => {
    setLifted(false);
    setBorderSilk(null);
    setBodySilk(null);
    setPalluSilk(null);
  };

  const chosenIds = new Set([borderSilk?.id, bodySilk?.id, palluSilk?.id].filter(Boolean));

  return (
    <section id="the-loom" className="loom" aria-labelledby="loom-heading">
      <div className="loom__layout">
        {/* Left: Controls */}
        <div className="loom__controls">
          <span className="eyebrow">Weave your own</span>
          <h2 id="loom-heading" className="sec-title">
            Three silks, <span className="text-shine">one weave.</span>
          </h2>
          <p className="loom__desc">
            Move across the loom to throw the shuttle. Pair any three silks for your border, body, and pallu at 10% off.
          </p>

          <div className="loom__slots">
            {(
              [
                { key: 'border', label: 'Border', item: borderSilk },
                { key: 'body', label: 'Body', item: bodySilk },
                { key: 'pallu', label: 'Pallu', item: palluSilk },
              ] as const
            ).map((s) => (
              <div key={s.key} className={`loom__slot ${nextSlot === s.key ? 'is-next' : ''}`}>
                <span
                  className="loom__slot-swatch"
                  style={
                    s.item
                      ? { background: `linear-gradient(135deg, ${s.item.primary}, ${s.item.secondary})`, borderColor: s.item.zari }
                      : undefined
                  }
                  aria-hidden="true"
                />
                <span className="loom__slot-role">{s.label}</span>
                <strong className="loom__slot-name">
                  {s.item ? s.item.name : 'Waiting for a silk'}
                </strong>
                {s.item && (
                  <button
                    type="button"
                    className="loom__slot-clear"
                    onClick={() => resetSlot(s.key)}
                    aria-label={`Clear ${s.label} silk`}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="loom__palette">
            <span className="loom__palette-label">
              {nextSlot
                ? `Now pick a silk for the ${nextSlot}`
                : 'Your custom weave is complete — swap any silk or add all three'}
            </span>
            <div className="loom__swatches">
              {LOOM_SILKS.map((silk) => {
                const picked = chosenIds.has(silk.id);
                const orderNum =
                  borderSilk?.id === silk.id
                    ? 1
                    : bodySilk?.id === silk.id
                      ? 2
                      : palluSilk?.id === silk.id
                        ? 3
                        : null;
                return (
                  <button
                    key={silk.id}
                    type="button"
                    className={`loom__swatch ${picked ? 'is-picked' : ''}`}
                    style={{
                      background: `repeating-linear-gradient(45deg, ${silk.primary} 0 8px, ${silk.secondary} 8px 14px)`,
                      borderColor: picked ? '#8C1B2D' : silk.zari,
                    }}
                    onClick={() => handleSelectSilk(silk)}
                    aria-label={`Choose ${silk.name} (${formatINR(silk.price)})`}
                    title={`${silk.name} · ${formatINR(silk.price)}`}
                  >
                    {orderNum && <span className="loom__swatch-badge">{orderNum}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="loom__summary">
            <div>
              <div className="loom__price-row">
                <strong>{formatINR(discountedTotal)}</strong>
                {rawTotal > 0 && <s>{formatINR(rawTotal)}</s>}
                {chosenCount < 3 ? (
                  <span className="loom__more">{3 - chosenCount} more to weave</span>
                ) : (
                  <span className="badge-save">10% bundle off</span>
                )}
              </div>
            </div>

            <div className="loom__action-row">
              {chosenCount === 3 ? (
                <>
                  <PillButton
                    label="Add all three to bag"
                    activeLabel="Weaving bundle..."
                    doneLabel="Added to bag"
                    variant="primary"
                    icon="plus"
                    onAction={() =>
                      addToBag({
                        id: `loom-${borderSilk!.id}-${bodySilk!.id}-${palluSilk!.id}`,
                        name: `Custom Loom Saree`,
                        subtitle: `${borderSilk!.name} · ${bodySilk!.name} · ${palluSilk!.name}`,
                        price: discountedTotal,
                        originalPrice: rawTotal,
                        swatch: bodySilk!.primary,
                        tag: 'CUSTOM WEAVE · 10% OFF',
                      })
                    }
                  />
                  <button type="button" className="link-reset" onClick={weaveAnother}>
                    Weave another
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="chip squircle"
                  onClick={() => throwShuttle()}
                >
                  Throw shuttle
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Interactive Wooden Loom */}
        <div
          className={`loom__machine ${lifted ? 'is-lifted' : ''}`}
          onPointerMove={(e) => {
            if (Math.abs(e.movementX) > 4) {
              throwShuttle();
            }
          }}
        >
          {/* Top wooden frame beam */}
          <div className="loom__top-beam" aria-hidden="true" />
          <div className="loom__heddle" aria-hidden="true" />

          {/* Perspective warp threads descending toward the weaver */}
          <div className="loom__warp-bed" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                style={{
                  background:
                    i < 4 || i > 23
                      ? borderSilk?.zari || '#E5BF6A'
                      : i % 3 === 0
                        ? bodySilk?.primary || '#8C1526'
                        : palluSilk?.primary || '#C96D12',
                }}
              />
            ))}
          </div>

          {/* Flying wooden shuttle */}
          <div
            className={`loom__shuttle ${shuttleSide === 'right' ? 'is-right' : 'is-left'}`}
            aria-hidden="true"
          >
            <span className="loom__shuttle-bobbin" />
          </div>

          {/* Front breast beam */}
          <div className="loom__front-beam" aria-hidden="true" />

          {/* Woven cloth hanging down row-by-row over the front beam */}
          <div className="loom__cloth squircle" aria-label="Live woven saree preview">
            {rows.map((row, idx) => {
              const isPalluBand = idx < 3 && palluSilk !== null;
              const bodyColor = isPalluBand ? row.pallu.primary : row.body.primary;
              const bodySec = isPalluBand ? row.pallu.secondary : row.body.secondary;
              const zari = isPalluBand ? row.pallu.zari : row.border.zari;
              return (
                <div
                  key={idx}
                  className="loom__row"
                  style={{
                    background: `linear-gradient(90deg, ${row.border.primary} 0%, ${row.border.primary} 12%, ${zari} 12%, ${zari} 14%, ${bodyColor} 14%, ${bodySec} 50%, ${bodyColor} 86%, ${zari} 86%, ${zari} 88%, ${row.border.primary} 88%, ${row.border.primary} 100%)`,
                  }}
                >
                  {idx % 2 === 0 && (
                    <span
                      className="loom__row-butis"
                      style={{ color: zari }}
                      aria-hidden="true"
                    >
                      ✦ &nbsp; ✦ &nbsp; ✦ &nbsp; ✦
                    </span>
                  )}
                </div>
              );
            })}
            <div
              className="loom__hem"
              style={{
                background: borderSilk?.zari || '#E5BF6A',
              }}
            />
          </div>

          {lifted && (
            <div className="loom__finished-badge squircle">
              <strong>Finished Saree Ready</strong>
              <span>{formatINR(discountedTotal)} · 3-silk custom weave</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
