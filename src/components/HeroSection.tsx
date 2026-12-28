import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { BRAND } from '../data/brand';
import { HERO_SILKS, formatINR } from '../data/catalog';
import { drawHangingSilk } from '../lib/silkEngine';
import { useSceneStage } from '../lib/stage';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

/**
 * Hero Section (Pseudocode #4 & #8):
 * - Full-viewport live hanging shot-silk canvas with metallic zari border
 * - Stitched gold headline layered across the cloth
 * - 8 silks: swatch buttons, prev/next arrows, touch swipe
 * - Rolling vertical cloth-fold transition sweeping both silk & model together
 */
export const HeroSection: React.FC = () => {
  const {
    addToBag,
    toggleWishlist,
    isWishlisted,
    resolvePrice,
    resolveComparePrice,
    resolveStock,
    resolveImage,
  } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [foldProgress, setFoldProgress] = useState(1); // 0 -> 1 sweep
  const [interacted, setInteracted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const foldAnimRef = useRef<number>(0);

  const current = HERO_SILKS[activeIdx];
  const previous = HERO_SILKS[prevIdx];
  const currentPrice = resolvePrice(current.id, current.price);
  const currentCompare = resolveComparePrice(current.id);
  const currentStock = resolveStock(current.id);
  const currentImage = resolveImage(current.id, current.image);
  const previousImage = resolveImage(previous.id, previous.image);
  const isSoldOut = currentStock <= 0;
  const saved = isWishlisted(current.id);

  const switchSilk = useCallback(
    (nextIndex: number, userInitiated = true) => {
      const wrapped = (nextIndex + HERO_SILKS.length) % HERO_SILKS.length;
      if (wrapped === activeIdx) return;
      if (userInitiated) setInteracted(true);
      setPrevIdx(activeIdx);
      setActiveIdx(wrapped);
      setFoldProgress(0);

      cancelAnimationFrame(foldAnimRef.current);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setFoldProgress(1);
        return;
      }

      const start = performance.now();
      const duration = 680;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        // Smooth ease-out with zero overshoot
        const eased = 1 - Math.pow(1 - t, 3);
        setFoldProgress(eased);
        if (t < 1) {
          foldAnimRef.current = requestAnimationFrame(step);
        }
      };
      foldAnimRef.current = requestAnimationFrame(step);
    },
    [activeIdx]
  );

  // Subtle auto-tour once before user interacts
  useEffect(() => {
    if (interacted) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      switchSilk(activeIdx + 1, false);
    }, 5200);
    return () => clearInterval(timer);
  }, [activeIdx, interacted, switchSilk]);

  useEffect(() => () => cancelAnimationFrame(foldAnimRef.current), []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, pointer: { x: number; y: number }) => {
      if (foldProgress >= 0.995) {
        drawHangingSilk(ctx, w, h, {
          warp: current.warp,
          weft: current.weft,
          border: current.border,
          zari: current.zari,
          time,
          pointerX: pointer.x,
          pointerY: pointer.y,
          foldCount: 7,
          motifRows: 3,
          seedOffset: activeIdx * 1.1,
        });
        return;
      }

      // Draw previous silk on the full stage
      drawHangingSilk(ctx, w, h, {
        warp: previous.warp,
        weft: previous.weft,
        border: previous.border,
        zari: previous.zari,
        time,
        pointerX: pointer.x,
        pointerY: pointer.y,
        foldCount: 7,
        motifRows: 3,
        seedOffset: prevIdx * 1.1,
      });

      // Clip & draw incoming silk behind the sweeping cloth fold crest
      const edgeX = foldProgress * w;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, edgeX, h);
      ctx.clip();
      drawHangingSilk(ctx, w, h, {
        warp: current.warp,
        weft: current.weft,
        border: current.border,
        zari: current.zari,
        time,
        pointerX: pointer.x,
        pointerY: pointer.y,
        foldCount: 7,
        motifRows: 3,
        seedOffset: activeIdx * 1.1,
      });
      ctx.restore();

      // Thick rounded vertical rolling fold shadow + highlight crest
      const crestW = Math.min(92, w * 0.08);
      const grad = ctx.createLinearGradient(edgeX - crestW, 0, edgeX + crestW * 0.6, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, 'rgba(255,238,195,0.38)');
      grad.addColorStop(0.62, 'rgba(18,8,14,0.42)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(edgeX - crestW, 0, crestW * 1.6, h);
    },
    [current, previous, foldProgress, activeIdx, prevIdx]
  );

  useSceneStage(canvasRef, draw, [current.id, previous.id, foldProgress]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      className="hero"
      aria-label="Featured silk saree collection"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 48) {
          switchSilk(activeIdx + (dx < 0 ? 1 : -1));
        }
      }}
    >
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      {/* Large stitched gold headline woven behind/beside the draped portrait */}
      <div className="hero__headline" aria-hidden="true">
        <div className="hero__headline-left">
          <span>Silk</span>
          <span>for the</span>
        </div>
        <div className="hero__headline-right">
          <span>woven</span>
          <span>divine.</span>
        </div>
      </div>

      {/* Screen-reader accessible real H1 */}
      <h1 className="sr-only">
        {BRAND.name} — Silk for the woven divine. {current.name}
      </h1>

      {/* Center model portrait transitioning on the exact same fold line */}
      <div className="hero__portrait-stage">
        {foldProgress < 0.995 && (
          <div className="hero__portrait-layer">
            <SilkPortrait silk={{ ...previous, image: previousImage }} size="hero" />
          </div>
        )}
        <div
          className="hero__portrait-layer"
          style={
            foldProgress < 0.995
              ? { clipPath: `inset(0 ${Math.max(0, (1 - foldProgress) * 100)}% 0 0)` }
              : undefined
          }
        >
          <SilkPortrait silk={{ ...current, image: currentImage }} size="hero" priority />
        </div>
      </div>

      {/* Foreground interactive overlay */}
      <div className="hero__ui">
        <div className="hero__left">
          <p className="hero__desc">{BRAND.subtagline}</p>
          <div className="hero__ctas">
            <PillButton
              label="Try the look"
              variant="primary"
              icon="arrow"
              asyncDelayMs={120}
              onAction={() => scrollTo('try-look')}
            />
            <PillButton
              label="Browse the rack"
              variant="light"
              icon="arrow"
              asyncDelayMs={120}
              onAction={() => scrollTo('the-rack')}
            />
          </div>
        </div>

        <div className="hero__right">
          <div className="hero__swatches" role="group" aria-label="Choose a hero silk">
            <button
              type="button"
              className="hero__arrow"
              onClick={() => switchSilk(activeIdx - 1)}
              aria-label="Previous silk"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="hero__swatch-list">
              {HERO_SILKS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`hero__swatch squircle ${idx === activeIdx ? 'is-active' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${s.warp} 0%, ${s.weft} 70%, ${s.border} 100%)`,
                  }}
                  onClick={() => switchSilk(idx)}
                  aria-label={`Select ${s.name}`}
                  aria-pressed={idx === activeIdx}
                >
                  <span className="hero__swatch-zari" style={{ background: s.zari }} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="hero__arrow"
              onClick={() => switchSilk(activeIdx + 1)}
              aria-label="Next silk"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="hero__meta">
            <h2 className="hero__silk-name">{current.name}</h2>
            <p className="hero__silk-sub">
              {current.subtitle} · <strong>{formatINR(currentPrice)}</strong>
              {currentCompare && <s className="hero__mrp">{formatINR(currentCompare)}</s>}
              {isSoldOut ? (
                <span className="stock-pill stock-pill--out">Sold out</span>
              ) : currentStock <= 3 ? (
                <span className="stock-pill stock-pill--low">Only {currentStock} left</span>
              ) : null}
            </p>
          </div>

          <div className="hero__bag-row">
            <button
              type="button"
              className={`hero__heart ${saved ? 'is-saved' : ''}`}
              onClick={() =>
                toggleWishlist({
                  id: current.id,
                  name: current.name,
                  subtitle: current.subtitle,
                  price: currentPrice,
                  image: currentImage,
                  swatch: current.warp,
                })
              }
              aria-label={saved ? `Remove ${current.name} from wishlist` : `Save ${current.name} to wishlist`}
            >
              <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <PillButton
              label={isSoldOut ? 'Sold out' : 'Add to bag'}
              activeLabel="Adding..."
              doneLabel="Added"
              variant="light"
              icon="plus"
              disabled={isSoldOut}
              onAction={() =>
                addToBag({
                  id: current.id,
                  name: current.name,
                  subtitle: current.subtitle,
                  price: currentPrice,
                  originalPrice: currentCompare,
                  image: currentImage,
                  swatch: current.warp,
                })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
};
