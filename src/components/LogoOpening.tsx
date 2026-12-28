import React, { useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/brand';
import { drawHangingSilk } from '../lib/silkEngine';

interface LogoOpeningProps {
  onComplete: () => void;
}

/**
 * Opening sequence (Pseudocode #5 & #6):
 * 1. White silk canvas, red thread stitches VNT outline.
 * 2. ESTD rises, year rolls up to 1998, lotus seal stamps.
 * 3. Crimson silk drape falls behind the crest.
 * 4. Curtain lifts away cleanly to reveal the live Hero.
 * Respects prefers-reduced-motion and always offers an instant Skip button.
 */
export const LogoOpening: React.FC<LogoOpeningProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'stitch' | 'silk' | 'reveal' | 'done'>('stitch');
  const [year, setYear] = useState(1940);
  const silkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      onComplete();
      return;
    }

    // Roll year counter cleanly up to 1998
    const targetYear = Number(BRAND.estd);
    const start = performance.now();
    const duration = 1250;
    let raf = 0;
    const stepYear = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setYear(Math.round(1940 + (targetYear - 1940) * eased));
      if (p < 1) raf = requestAnimationFrame(stepYear);
    };
    raf = requestAnimationFrame(stepYear);

    const t1 = window.setTimeout(() => setPhase('silk'), 1450);
    const t2 = window.setTimeout(() => setPhase('reveal'), 2350);
    const t3 = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 3050);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  useEffect(() => {
    if (phase === 'done') return;
    const canvas = silkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let start = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const render = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawHangingSilk(ctx, w, h, {
        warp: '#8C1526',
        weft: '#4E0914',
        border: '#3C0610',
        zari: '#E8C268',
        time: (now - start) / 1000,
        pointerX: 0.5,
        pointerY: 0.45,
        foldCount: 6,
        motifRows: 2,
      });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    setPhase('done');
    onComplete();
  };

  return (
    <div
      className={`opening opening--${phase}`}
      role="status"
      aria-label="Opening VNT Boutiques"
    >
      {/* Falling crimson silk curtain */}
      <div className="opening__silk-wrap" aria-hidden="true">
        <canvas ref={silkCanvasRef} className="opening__canvas" />
      </div>

      {/* Stitched VNT Crest */}
      <div className="opening__center">
        <svg
          className="opening__crest"
          viewBox="0 0 360 110"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="opening__thread"
            d="M16 56 H76 L88 22 L106 86 L124 22 M148 86 V22 L202 86 V22 M228 22 H292 M260 22 V86 M292 56 H344"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            className="opening__frame"
            x="66"
            y="10"
            width="238"
            height="90"
            rx="16"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        <div className="opening__wordmark">{BRAND.name.toUpperCase()}</div>
        <div className="opening__estd">
          <span>ESTD</span>
          <span className="opening__year">{year}</span>
          <span className="opening__seal" aria-hidden="true">
            ✿
          </span>
        </div>
      </div>

      <button
        type="button"
        className="opening__skip"
        onClick={handleSkip}
        aria-label="Skip opening animation"
      >
        Skip
      </button>
    </div>
  );
};
