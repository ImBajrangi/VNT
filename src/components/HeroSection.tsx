import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/brand';
import { formatINR } from '../data/catalog';
import { drawHangingSilk } from '../lib/silkEngine';
import { useSceneStage } from '../lib/stage';
import { useSwipe } from '../lib/useSwipe';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

/**
 * Calm, editorial, auto-playing Hero Section:
 * - Always cycles smoothly through all 8 silks on its own (and remains swipeable!).
 * - Zero cluttered colour-swatch wall, heart, or Add-to-bag noise on the opening screen.
 * - Clean name, price, and two clear entry points ("Try the look", "Browse the rack"),
 *   giving the draped silk and model commanding breathing space on both phone and laptop.
 */
export const HeroSection: React.FC = () => {
  const { heroSilks: HERO_SILKS, resolvePrice, resolveComparePrice, resolveImage } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const foldRef = useRef(1);
  const foldAnimRef = useRef(0);

  const safeActive = HERO_SILKS.length > 0 ? activeIdx % HERO_SILKS.length : 0;
  const safePrev = HERO_SILKS.length > 0 ? prevIdx % HERO_SILKS.length : 0;
  const current = HERO_SILKS[safeActive];
  const previous = HERO_SILKS[safePrev];
  const livePrice = current ? resolvePrice(current.id, current.price) : 0;
  const comparePrice = current ? resolveComparePrice(current.id) : undefined;

  const switchSilk = useCallback(
    (nextIndex: number) => {
      if (HERO_SILKS.length === 0) return;
      const wrapped = (nextIndex + HERO_SILKS.length) % HERO_SILKS.length;
      if (wrapped === safeActive) return;
      setPrevIdx(safeActive);
      setActiveIdx(wrapped);
      foldRef.current = 0;

      cancelAnimationFrame(foldAnimRef.current);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        foldRef.current = 1;
        return;
      }

      const start = performance.now();
      const duration = 680;
      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / duration);
        foldRef.current = 1 - Math.pow(1 - raw, 3);
        if (raw < 1) {
          foldAnimRef.current = requestAnimationFrame(tick);
        }
      };
      foldAnimRef.current = requestAnimationFrame(tick);
    },
    [HERO_SILKS.length, safeActive]
  );

  // Always auto-cycles smoothly through every silk
  useEffect(() => {
    if (HERO_SILKS.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      switchSilk(safeActive + 1);
    }, 4800);
    return () => clearInterval(timer);
  }, [HERO_SILKS.length, safeActive, switchSilk]);

  // Preload adjacent cutouts quietly so cross-dissolves never flicker
  useEffect(() => {
    if (HERO_SILKS.length < 2) return;
    const next = HERO_SILKS[(safeActive + 1) % HERO_SILKS.length];
    const prev = HERO_SILKS[(safeActive - 1 + HERO_SILKS.length) % HERO_SILKS.length];
    [next?.image, prev?.image].forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [HERO_SILKS, safeActive]);

  useEffect(() => () => cancelAnimationFrame(foldAnimRef.current), []);

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      time: number,
      pointer: { x: number; y: number }
    ) => {
      if (!current || !previous) return;
      const p = foldRef.current;

      if (p >= 0.996) {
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
          seedOffset: activeIdx * 1.15,
        });
        return;
      }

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
        seedOffset: prevIdx * 1.15,
      });

      const edgeX = p * w;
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
        seedOffset: activeIdx * 1.15,
      });
      ctx.restore();

      const crestW = Math.min(86, w * 0.08);
      const grad = ctx.createLinearGradient(edgeX - crestW, 0, edgeX + crestW * 0.55, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, 'rgba(255,238,195,0.42)');
      grad.addColorStop(0.62, 'rgba(18,8,14,0.44)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(edgeX - crestW, 0, crestW * 1.55, h);
    },
    [current, previous, activeIdx, prevIdx]
  );

  useSceneStage(canvasRef, draw, [current?.id || 'empty', previous?.id || 'empty'], { maxDpr: 1.4 });

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const heroSwipe = useSwipe({
    onSwipeLeft: () => switchSilk(safeActive + 1),
    onSwipeRight: () => switchSilk(safeActive - 1),
  });

  if (!current) {
    return (
      <section id="hero" className="hero hero-silk-locked" aria-label="Loading silk collection">
        <div style={{ display: 'grid', placeItems: 'center', height: '100svh', color: '#FAF7F2' }}>
          <span style={{ opacity: 0.72, fontSize: '0.92rem', letterSpacing: '0.08em' }}>
            LOADING COLLECTION…
          </span>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero"
      className="hero hero-silk-locked"
      aria-label="Featured silk saree collection"
      style={{ touchAction: 'pan-y' }}
      {...heroSwipe}
    >
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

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

      <h1 className="sr-only">
        {BRAND.name} — Silk for the woven divine. {current.name}
      </h1>

      <div className="hero__portrait-stage hero__portrait-stage--airy">
        {HERO_SILKS.map((s, i) => {
          const isActive = i === activeIdx;
          const imgUrl = resolveImage(s.id, s.image);
          if (!imgUrl) return null;
          return (
            <img
              key={s.id}
              src={imgUrl}
              alt={isActive ? s.name : ''}
              aria-hidden={!isActive}
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              className={`hero-cutout-img hero-cutout-img--fade ${isActive ? 'is-active' : ''}`}
            />
          );
        })}
      </div>

      {/* Minimal, effortless opening bar */}
      <div className="hero__ui hero__ui--minimal">
        <div className="hero__ctas">
          <PillButton
            label="Try the look"
            variant="primary"
            icon="arrow"
            asyncDelayMs={80}
            onAction={() => scrollTo('try-look')}
          />
          <PillButton
            label="Browse the rack"
            variant="light"
            icon="arrow"
            asyncDelayMs={80}
            onAction={() => scrollTo('the-rack')}
          />
        </div>

        <div className="hero__minimal-meta">
          <h2 className="hero__silk-name">{current.name}</h2>
          <p className="hero__silk-sub">
            {current.subtitle} · <strong>{formatINR(livePrice)}</strong>
            {comparePrice && <s className="hero__mrp">{formatINR(comparePrice)}</s>}
          </p>
        </div>
      </div>
    </section>
  );
};
