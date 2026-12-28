import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useSceneStage } from '../lib/stage';
import { useSwipe } from '../lib/useSwipe';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

/**
 * One Endless Saree — Native GPU CoverFlow Carousel:
 * - Renders all 8 models with STABLE keys (`key={silk.id}`) so tapping/swiping smoothly
 *   GLIDES every model along the curve via GPU `translate3d` + `scale` + `opacity` (zero teleporting!).
 * - Flowing crimson-and-gold silk wave sits cleanly below the neckline (zero lines slicing faces).
 * - High-contrast controls + dot pagination + pause-on-interact auto-tour.
 */
export const EndlessSareeSection: React.FC = () => {
  const { addToBag, resolvePrice, resolveImage, heroSilks: items } = useStore();
  const [activeIdx, setActiveIdx] = useState(4); // Maragatham Court Silk
  const [paused, setPaused] = useState(false);
  const offsetRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const count = items.length;
  const active = items[count > 0 ? activeIdx % count : 0];
  if (!active) return null;
  const activePrice = resolvePrice(active.id, active.price);

  const step = useCallback(
    (delta: number, byUser = true) => {
      if (byUser) setPaused(true);
      offsetRef.current += delta * 1.1;
      setActiveIdx((i) => (i + delta + count) % count);
    },
    [count]
  );

  // Gentle auto-advance until user interacts
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => step(1, false), 4600);
    return () => clearInterval(t);
  }, [paused, step]);

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      time: number,
      pointer: { x: number; y: number }
    ) => {
      const bg = ctx.createRadialGradient(
        w * 0.5,
        h * 0.44,
        30,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      bg.addColorStop(0, '#2F1319');
      bg.addColorStop(0.55, '#170D0E');
      bg.addColorStop(1, '#0C0807');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sweeping silk ribbon anchored low so it flows gracefully behind the sarees, never across faces
      const steps = 100;
      const ribbonHalf = Math.min(115, h * 0.16);
      const drift = time * 0.65 + offsetRef.current;
      const pts: { x: number; y: number }[] = [];

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -60 + u * (w + 120);
        const wave =
          Math.sin(u * Math.PI * 2.0 - drift * 0.35) * (h * 0.045) +
          (pointer.y - 0.5) * 12;
        const y = h * 0.7 + wave;
        pts.push({ x, y });
      }

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const thick = ribbonHalf * (0.78 + Math.sin((i / steps) * Math.PI) * 0.28);
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y - thick);
        else ctx.lineTo(pts[i].x, pts[i].y - thick);
      }
      for (let i = steps; i >= 0; i--) {
        const thick = ribbonHalf * (0.78 + Math.sin((i / steps) * Math.PI) * 0.28);
        ctx.lineTo(pts[i].x, pts[i].y + thick);
      }
      ctx.closePath();

      const silkGrad = ctx.createLinearGradient(0, h * 0.5, w, h * 0.9);
      silkGrad.addColorStop(0, '#3C0A15');
      silkGrad.addColorStop(0.28, '#7A1426');
      silkGrad.addColorStop(0.5, '#991B31');
      silkGrad.addColorStop(0.75, '#681020');
      silkGrad.addColorStop(1, '#2D0710');
      ctx.fillStyle = silkGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      for (let s = 0; s < 14; s++) {
        const sx = (((s / 14) * (w + 400) - drift * 36) % (w + 400)) - 200;
        const sg = ctx.createLinearGradient(sx - 44, 0, sx + 44, 0);
        sg.addColorStop(0, 'rgba(255,224,160,0)');
        sg.addColorStop(0.5, 'rgba(255,224,160,0.12)');
        sg.addColorStop(1, 'rgba(255,224,160,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 44, 0, 88, h);
      }
      ctx.restore();

      const drawEdge = (sign: -1 | 1) => {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const thick = ribbonHalf * (0.78 + Math.sin((i / steps) * Math.PI) * 0.28);
          const ey = pts[i].y + sign * (thick - 4);
          if (i === 0) ctx.moveTo(pts[i].x, ey);
          else ctx.lineTo(pts[i].x, ey);
        }
        ctx.strokeStyle = '#E5BF6A';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const thick = ribbonHalf * (0.78 + Math.sin((i / steps) * Math.PI) * 0.28);
          const ey = pts[i].y + sign * (thick - 13);
          if (i === 0) ctx.moveTo(pts[i].x, ey);
          else ctx.lineTo(pts[i].x, ey);
        }
        ctx.strokeStyle = 'rgba(229,191,106,0.48)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      };
      drawEdge(-1);
      drawEdge(1);
    },
    []
  );

  useSceneStage(canvasRef, draw, [], { maxDpr: 1.4 });

  const museSwipe = useSwipe({
    onSwipeLeft: () => step(1),
    onSwipeRight: () => step(-1),
  });

  const getRel = (i: number) => {
    let d = i - activeIdx;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  };

  return (
    <section
      id="muse"
      className="muse"
      aria-labelledby="muse-heading"
      onMouseEnter={() => setPaused(true)}
      {...museSwipe}
    >
      <canvas ref={canvasRef} className="muse__canvas" aria-hidden="true" />

      <div className="muse__inner">
        <div className="sec-head sec-head--inverse">
          <span className="eyebrow eyebrow--gold">The Muse</span>
          <h2 id="muse-heading" className="sec-title sec-title--inverse">
            One endless <span className="text-shine-gold">saree.</span>
          </h2>
        </div>

        {/* Stable-key GPU gliding stage — smooth native CoverFlow motion! */}
        <div className="muse__glide-stage">
          {items.map((silk, i) => {
            const rel = getRel(i);
            const abs = Math.abs(rel);
            const isCenter = rel === 0;
            const visible = abs <= 2;
            const xPct = rel * 108;
            const yPx = abs * 20;
            const scale = isCenter ? 1.06 : Math.max(0.68, 0.82 - (abs - 1) * 0.14);
            const opacity = !visible ? 0 : isCenter ? 1 : Math.max(0.32, 0.68 - (abs - 1) * 0.28);

            return (
              <button
                key={silk.id}
                type="button"
                className={`muse__glide-card ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: `translate3d(calc(-50% + ${xPct}%), ${yPx}px, 0) scale(${scale})`,
                  opacity,
                  zIndex: 10 - abs,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
                onClick={() => {
                  if (!isCenter) step(rel);
                }}
                aria-label={`View ${silk.name}`}
              >
                <img
                  src={resolveImage(silk.id, silk.image)}
                  alt={isCenter ? silk.name : ''}
                  className="muse__glide-img"
                  draggable={false}
                  decoding="async"
                />
                {isCenter && <span className="muse__floor-shadow" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="muse__info-bar">
          <div className="muse__meta">
            <h3>{active.name}</h3>
            <p>
              {active.subtitle} · <strong>{formatINR(activePrice)}</strong>
            </p>
          </div>

          <div className="muse__dots" role="tablist" aria-label="Choose a Muse saree">
            {items.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === activeIdx}
                aria-label={s.name}
                className={`muse__dot ${i === activeIdx ? 'is-active' : ''}`}
                onClick={() => {
                  setPaused(true);
                  setActiveIdx(i);
                }}
              />
            ))}
          </div>

          <div className="muse__footer">
            <button
              type="button"
              className="round-nav-btn muse__arrow"
              onClick={() => step(-1)}
              aria-label="Previous saree"
            >
              <ChevronLeft size={18} />
            </button>

            <PillButton
              label="Add to bag"
              activeLabel="Adding..."
              doneLabel="Added"
              variant="light"
              icon="plus"
              onAction={() =>
                addToBag({
                  id: active.id,
                  name: active.name,
                  subtitle: active.subtitle,
                  price: activePrice,
                  image: resolveImage(active.id, active.image),
                  swatch: active.warp,
                })
              }
            />

            <button
              type="button"
              className="round-nav-btn muse__arrow"
              onClick={() => step(1)}
              aria-label="Next saree"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
