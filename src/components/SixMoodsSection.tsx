import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/brand';
import { MOOD_ARCHES, type MoodArch } from '../data/catalog';
import { drawCurtainPanel } from '../lib/silkEngine';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

interface ArchCardProps {
  mood: MoodArch;
  isOpen: boolean;
  onSelect: () => void;
  onStepInside: () => void;
}

const ArchCurtainCanvas: React.FC<{ mood: MoodArch; isOpen: boolean }> = ({ mood, isOpen }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const openRef = useRef(isOpen ? 1 : 0);
  const targetRef = useRef(isOpen ? 1 : 0);
  targetRef.current = isOpen ? 1 : 0;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (prefersReduced) {
        openRef.current = targetRef.current;
      } else {
        openRef.current += (targetRef.current - openRef.current) * 0.1;
      }

      const open = openRef.current;
      ctx.clearRect(0, 0, w, h);

      // Curtain keeps its cloth width: when parted, it gathers tightly to both sides
      const panelW = (w * 0.52) * (1 - open * 0.72);
      const t = (now - start) / 1000;

      drawCurtainPanel(ctx, 0, panelW, h, open, mood.warp, mood.weft, mood.border, mood.zari, 'left', t);
      drawCurtainPanel(
        ctx,
        w - panelW,
        panelW,
        h,
        open,
        mood.warp,
        mood.weft,
        mood.border,
        mood.zari,
        'right',
        t
      );

      if (Math.abs(targetRef.current - openRef.current) > 0.004 && !prefersReduced) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    raf = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(raf);
  }, [isOpen, mood]);

  return <canvas ref={ref} className="arch__curtain" aria-hidden="true" />;
};

const ArchCard: React.FC<ArchCardProps> = ({ mood, isOpen, onSelect, onStepInside }) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 10, y: ny * 8 });
  };

  return (
    <div
      className={`arch ${isOpen ? 'is-open' : ''}`}
      onMouseEnter={onSelect}
      onClick={onSelect}
      onPointerMove={isOpen ? handleMove : undefined}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={`${mood.label} — ${mood.caption}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="arch__finial" aria-hidden="true" />
      <div className="arch__frame">
        <div className="arch__viewport">
          <div
            className="arch__scene"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(${isOpen ? 1.04 : 1})`,
            }}
          >
            <SilkPortrait
              silk={{
                id: mood.id,
                name: mood.label,
                warp: mood.warp,
                weft: mood.weft,
                border: mood.border,
                zari: mood.zari,
                image: mood.image,
              }}
              size="arch"
            />
          </div>

          <ArchCurtainCanvas mood={mood} isOpen={isOpen} />

          <div className={`arch__caption ${isOpen ? 'is-visible' : ''}`}>
            <p>{mood.caption}</p>
            <PillButton
              label="Step inside"
              variant="light"
              icon="arrow"
              asyncDelayMs={100}
              onAction={onStepInside}
            />
          </div>
        </div>
      </div>
      <div className={`arch__label ${isOpen ? 'is-active' : ''}`}>{mood.label}</div>
    </div>
  );
};

export const SixMoodsSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState(3); // Festive Radiance opens first like a gallery invitation
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const t = window.setInterval(() => {
      setOpenIdx((i) => (i + 1) % MOOD_ARCHES.length);
    }, 4600);
    return () => clearInterval(t);
  }, [paused]);

  const jumpTo = useCallback((targetId: string) => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <section
      id="moods"
      className="moods"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-labelledby="moods-heading"
    >
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">The {BRAND.shortName} archive, since {BRAND.estd}</span>
          <h2 id="moods-heading" className="sec-title">
            Six moods. <span className="text-shine">Timeless drapes.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Six temple windows, six handloom silks. Draw a curtain aside to reveal the drape inside.
        </p>
      </div>

      <div className="moods__row">
        {MOOD_ARCHES.map((mood, idx) => (
          <ArchCard
            key={mood.id}
            mood={mood}
            isOpen={idx === openIdx}
            onSelect={() => {
              setPaused(true);
              setOpenIdx(idx);
            }}
            onStepInside={() => jumpTo(mood.targetSection)}
          />
        ))}
      </div>
    </section>
  );
};
