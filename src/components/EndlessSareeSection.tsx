import React, { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SILKS, formatINR } from '../data/catalog';
import { useSceneStage } from '../lib/stage';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

/**
 * One Endless Saree — The Muse (Pseudocode #12):
 * Dark theatre room with one wine-crimson silk ribbon curving seamlessly through space,
 * bordered in shimmering zari gold. Panels drift endlessly across the curve; the center
 * panel turns forward into full warmth with its name, price, and Add button.
 */
export const EndlessSareeSection: React.FC = () => {
  const { addToBag } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const offsetRef = useRef(0);
  const dragStart = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const items = HERO_SILKS;
  const active = items[activeIdx];

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, pointer: { x: number; y: number }) => {
      // Dark theatre background
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      bg.addColorStop(0, '#2A1216');
      bg.addColorStop(0.55, '#170D0E');
      bg.addColorStop(1, '#0C0807');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sweeping S-curve endless wine-red silk ribbon with metallic zari edges
      const steps = 120;
      const ribbonHalf = Math.min(130, h * 0.21);
      const pts: { x: number; y: number; tilt: number }[] = [];
      const drift = time * 0.9 + offsetRef.current;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -60 + u * (w + 120);
        const wave =
          Math.sin(u * Math.PI * 2.1 - drift * 0.4) * (h * 0.14) +
          Math.cos(u * Math.PI * 4.2 + drift * 0.25) * (h * 0.03) +
          (pointer.y - 0.5) * 28;
        const y = h * 0.5 + wave;
        pts.push({ x, y, tilt: wave / Math.max(1, h) });
      }

      // Silk body polygon
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const thickness = ribbonHalf * (0.72 + Math.sin((i / steps) * Math.PI) * 0.34);
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y - thickness);
        else ctx.lineTo(pts[i].x, pts[i].y - thickness);
      }
      for (let i = steps; i >= 0; i--) {
        const thickness = ribbonHalf * (0.72 + Math.sin((i / steps) * Math.PI) * 0.34);
        ctx.lineTo(pts[i].x, pts[i].y + thickness);
      }
      ctx.closePath();

      const silkGrad = ctx.createLinearGradient(0, h * 0.22, w, h * 0.78);
      silkGrad.addColorStop(0, '#3C0A15');
      silkGrad.addColorStop(0.28, '#7D1528');
      silkGrad.addColorStop(0.5, '#A01D34');
      silkGrad.addColorStop(0.75, '#681020');
      silkGrad.addColorStop(1, '#2D0710');
      ctx.fillStyle = silkGrad;
      ctx.fill();

      // Diagonal sheen stripes moving along the cloth
      ctx.save();
      ctx.clip();
      for (let s = 0; s < 18; s++) {
        const sx = (((s / 18) * (w + 400) - drift * 42) % (w + 400)) - 200;
        const sg = ctx.createLinearGradient(sx - 50, 0, sx + 50, 0);
        sg.addColorStop(0, 'rgba(255,224,160,0)');
        sg.addColorStop(0.5, 'rgba(255,224,160,0.12)');
        sg.addColorStop(1, 'rgba(255,224,160,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 50, 0, 100, h);
      }
      ctx.restore();

      // Gold zari borders along top & bottom edges of the flowing silk
      const drawEdge = (sign: -1 | 1) => {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const thickness = ribbonHalf * (0.72 + Math.sin((i / steps) * Math.PI) * 0.34);
          const ey = pts[i].y + sign * (thickness - 5);
          if (i === 0) ctx.moveTo(pts[i].x, ey);
          else ctx.lineTo(pts[i].x, ey);
        }
        ctx.strokeStyle = '#E5BF6A';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const thickness = ribbonHalf * (0.72 + Math.sin((i / steps) * Math.PI) * 0.34);
          const ey = pts[i].y + sign * (thickness - 16);
          if (i === 0) ctx.moveTo(pts[i].x, ey);
          else ctx.lineTo(pts[i].x, ey);
        }
        ctx.strokeStyle = 'rgba(229,191,106,0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      };
      drawEdge(-1);
      drawEdge(1);
    },
    []
  );

  useSceneStage(canvasRef, draw, []);

  const step = (delta: number) => {
    offsetRef.current += delta * 1.4;
    setActiveIdx((i) => (i + delta + items.length) % items.length);
  };

  return (
    <section
      id="muse"
      className="muse"
      aria-labelledby="muse-heading"
      onPointerDown={(e) => {
        dragStart.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (dragStart.current === null) return;
        const dx = e.clientX - dragStart.current;
        dragStart.current = null;
        if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      }}
    >
      <canvas ref={canvasRef} className="muse__canvas" aria-hidden="true" />

      <div className="muse__inner">
        <div className="sec-head sec-head--inverse">
          <span className="eyebrow eyebrow--gold">The Muse</span>
          <h2 id="muse-heading" className="sec-title sec-title--inverse">
            One endless <span className="text-shine-gold">saree.</span>
          </h2>
        </div>

        {/* Woven portrait panels along the curving cloth */}
        <div className="muse__panels">
          {[-2, -1, 0, 1, 2].map((rel) => {
            const idx = (activeIdx + rel + items.length) % items.length;
            const silk = items[idx];
            const isCenter = rel === 0;
            const abs = Math.abs(rel);
            const curveY = Math.sin(rel * 0.85) * 34;

            return (
              <button
                key={`${silk.id}-${rel}`}
                type="button"
                className={`muse__panel squircle ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: `translate3d(0, ${curveY}px, 0) scale(${isCenter ? 1.06 : Math.max(0.68, 0.86 - abs * 0.08)})`,
                  opacity: isCenter ? 1 : Math.max(0.35, 0.72 - abs * 0.18),
                  borderColor: isCenter ? 'rgba(229,191,106,0.9)' : 'rgba(229,191,106,0.32)',
                }}
                onClick={() => step(rel)}
                aria-label={`Inspect ${silk.name}`}
              >
                <SilkPortrait silk={silk} size="card" />
                {!isCenter && <span className="muse__panel-gold-wash" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="muse__footer">
          <button
            type="button"
            className="round-nav-btn round-nav-btn--inverse"
            onClick={() => step(-1)}
            aria-label="Previous woven panel"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="muse__meta">
            <h3>{active.name}</h3>
            <p>
              {active.subtitle} · <strong>{formatINR(active.price)}</strong>
            </p>
          </div>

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
                price: active.price,
                image: active.image,
                swatch: active.warp,
              })
            }
          />

          <button
            type="button"
            className="round-nav-btn round-nav-btn--inverse"
            onClick={() => step(1)}
            aria-label="Next woven panel"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};
