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

      {/* Stitched VNT Heritage Temple-Cartouche Crest */}
      <div className="opening__center">
        <svg
          className="opening__crest"
          viewBox="0 0 340 164"
          fill="none"
          aria-hidden="true"
        >
          {/* Outer scalloped heritage cartouche silhouette */}
          <path
            className="opening__frame"
            d="M46 32 C68 32 76 18 106 18 H148 Q170 4 192 18 H234 C264 18 272 32 294 32 C310 32 314 58 324 82 C314 106 310 132 294 132 C272 132 264 146 234 146 H192 Q170 160 148 146 H106 C76 146 68 132 46 132 C30 132 26 106 16 82 C26 58 30 32 46 32Z"
            fill={phase === 'silk' || phase === 'reveal' ? '#6F101E' : '#8C1526'}
            stroke="#E5BF6A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            className="opening__thread"
            d="M54 41 C72 41 80 28 108 28 H152 Q170 16 188 28 H232 C260 28 268 41 286 41 C298 41 302 62 310 82 C302 102 298 123 286 123 C268 123 260 136 232 136 H188 Q170 148 152 136 H108 C80 136 72 123 54 123 C42 123 38 102 30 82 C38 62 42 41 54 41Z"
            stroke="#E5BF6A"
            strokeWidth="1.2"
            strokeOpacity="0.88"
          />
          <text
            x="170"
            y="102"
            textAnchor="middle"
            fill="#FBF3E0"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontWeight="700"
            fontSize="68"
            letterSpacing="12"
          >
            VNT
          </text>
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
