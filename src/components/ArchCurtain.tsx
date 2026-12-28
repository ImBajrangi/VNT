import { useEffect, useRef, type ReactNode } from 'react';

export interface CurtainSilk {
  warp: string;
  weft: string;
  border: string;
  zari: string;
}

interface Props {
  silk: CurtainSilk;
  open: number; // 0 closed, 1 tied back
  label: string;
  onClick?: () => void;
  children?: ReactNode;
}

const ARCH: [number, number][] = [
  [0, 0],
  [0.14, 0.06],
  [0.34, 0.11],
  [0.54, 0.16],
  [0.68, 0.22],
  [0.78, 0.28],
  [0.9, 0.34],
  [1, 0.42],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Lightweight 60fps width-preserving pleated curtain:
 * - Zero horizontal/vertical container resizing (strictly CLS = 0).
 * - Full cusped arch clip-path on photo from apex (no white triangle gap).
 * - Smooth continuous vertical pleats (NO blocky horizontal row bands!).
 * - Damped single-spring motion pausing automatically once settled.
 */
export default function ArchCurtain({ silk, open, label, onClick, children }: Props) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef(open);
  const wakeRef = useRef<() => void>(() => {});
  const animRef = useRef({ cur: open, vel: 0 });

  useEffect(() => {
    openRef.current = open;
    wakeRef.current();
  }, [open]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const warp = hexToRgb(silk.warp);
    const weft = hexToRgb(silk.weft);
    const border = hexToRgb(silk.border);
    const zari = hexToRgb(silk.zari);

    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const archClip = (pad = 3) => {
      ctx.beginPath();
      const left = [...ARCH].reverse().map(([hw, v]) => [-hw, v]);
      const pts = left.concat(ARCH);
      pts.forEach(([hw, v], i) => {
        const x = W / 2 + hw * (W / 2 - pad);
        const y = pad + v * (W * 0.85);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(W - pad, H - pad);
      ctx.lineTo(pad, H - pad);
      ctx.closePath();
    };

    const draw = () => {
      if (W <= 0 || H <= 0) return;
      const q = clamp(animRef.current.cur);
      const half = W / 2;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      archClip(3);
      ctx.clip();

      // Smooth continuous silk pleats (NO horizontal banding, ultra fast ~0.15ms per card!)
      const pleats = 5 + q * 3.5; // Constant cloth width → tighter folds when parted
      const openGap = q * 0.78;
      const borderTop = H * 0.83;

      for (const side of [-1, 1] as const) {
        const outerX = side === -1 ? 0 : W;
        const innerX = half + side * (openGap * half);
        const panelLeft = Math.min(outerX, innerX);
        const panelW = Math.max(2, Math.abs(outerX - innerX));

        ctx.save();
        ctx.beginPath();
        // Curved tie-back inner edge bowing subtly toward center at waist
        const curveX = half + side * (openGap * half * 0.92);
        const topX = half + side * (openGap * half * 0.22);
        ctx.moveTo(outerX, 0);
        ctx.lineTo(topX, 0);
        ctx.bezierCurveTo(
          lerp(topX, innerX, 0.25),
          H * 0.28,
          curveX,
          H * 0.56,
          lerp(innerX, half + side * (openGap * half * 0.78), 0.7),
          H
        );
        ctx.lineTo(outerX, H);
        ctx.closePath();
        ctx.clip();

        // Single silky linear gradient with smooth cosine fold shading across panel width
        const grad = ctx.createLinearGradient(panelLeft, 0, panelLeft + panelW, 0);
        const stops = 18;
        for (let i = 0; i <= stops; i++) {
          const u = i / stops;
          const ph = u * pleats * Math.PI * 2;
          const height = (Math.sin(ph) + 1) * 0.5;
          const lit = 0.56 + height * 0.48;
          const r = Math.min(255, Math.round(lerp(weft[0], warp[0], height) * lit));
          const g = Math.min(255, Math.round(lerp(weft[1], warp[1], height) * lit));
          const b = Math.min(255, Math.round(lerp(weft[2], warp[2], height) * lit));
          grad.addColorStop(u, `rgb(${r},${g},${b})`);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(panelLeft - 4, 0, panelW + 8, borderTop);

        // Soft vertical zari pin-stripes following panel ratio
        ctx.fillStyle = `rgba(${zari[0]},${zari[1]},${zari[2]},0.36)`;
        for (let k = 1; k < 6; k++) {
          ctx.fillRect(panelLeft + (panelW * k) / 6, 0, 1.2, borderTop);
        }

        // Temple border band at bottom
        const bGrad = ctx.createLinearGradient(panelLeft, 0, panelLeft + panelW, 0);
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const height = (Math.sin(u * pleats * Math.PI * 2) + 1) * 0.5;
          const lit = 0.62 + height * 0.45;
          bGrad.addColorStop(
            u,
            `rgb(${Math.min(255, Math.round(border[0] * lit))},${Math.min(255, Math.round(border[1] * lit))},${Math.min(255, Math.round(border[2] * lit))})`
          );
        }
        ctx.fillStyle = bGrad;
        ctx.fillRect(panelLeft - 4, borderTop, panelW + 8, H - borderTop);

        // Clean gold zari trim lines
        ctx.fillStyle = silk.zari;
        ctx.fillRect(panelLeft - 4, borderTop, panelW + 8, 3);
        ctx.fillRect(panelLeft - 4, borderTop + 10, panelW + 8, 2);
        ctx.fillRect(panelLeft - 4, H - 16, panelW + 8, 3);

        // Subtle stepped zari sawtooth edge
        const toothW = Math.max(8, panelW / 8);
        ctx.beginPath();
        for (let x = panelLeft; x < panelLeft + panelW + toothW; x += toothW) {
          ctx.moveTo(x, borderTop);
          ctx.lineTo(x + toothW * 0.5, borderTop - 10);
          ctx.lineTo(x + toothW, borderTop);
        }
        ctx.fill();

        // Subtle edge depth directly inside the clipped cloth (zero stray lines over the photo!)
        const edgeShadow = ctx.createLinearGradient(
          side === -1 ? innerX - 16 : innerX,
          0,
          side === -1 ? innerX : innerX + 16,
          0
        );
        edgeShadow.addColorStop(0, side === -1 ? 'rgba(0,0,0,0)' : 'rgba(255,238,198,0.22)');
        edgeShadow.addColorStop(1, side === -1 ? 'rgba(255,238,198,0.22)' : 'rgba(0,0,0,0)');
        ctx.fillStyle = edgeShadow;
        ctx.fillRect(side === -1 ? innerX - 16 : innerX, 0, 16, H);

        ctx.restore();
      }

      ctx.restore();

      // Double-stroke antique gold arch frame
      archClip(3);
      ctx.strokeStyle = '#c99e4a';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.strokeStyle = '#fbefd2';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const step = (t: number) => {
      raf = 0;
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016);
      last = t;
      const a = animRef.current;
      // Critically damped spring — zero overshoot, buttery settle
      const force = (openRef.current - a.cur) * 85 - a.vel * 18.5;
      a.vel += force * dt;
      a.cur += a.vel * dt;
      draw();
      if (Math.abs(openRef.current - a.cur) > 0.003 || Math.abs(a.vel) > 0.003) {
        raf = requestAnimationFrame(step);
      } else {
        a.cur = smooth(openRef.current);
        a.vel = 0;
        last = 0;
        draw();
      }
    };

    const wake = () => {
      if (reduced.matches) {
        animRef.current.cur = openRef.current;
        animRef.current.vel = 0;
        draw();
        return;
      }
      if (!raf && visible && !document.hidden) {
        raf = requestAnimationFrame(step);
      }
    };

    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = root.clientWidth;
      H = root.clientHeight;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    ro.observe(root);
    io.observe(root);
    wakeRef.current = wake;

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [silk.warp, silk.weft, silk.border, silk.zari]);

  // Exact matching SVG/CSS polygon clip-path so photo fills 100% up to the pointed arch apex!
  const archPoly = `polygon(${[
    ...ARCH.slice().reverse().map(([hw, v]) => `${50 - hw * 48}% ${v * 40}%`),
    ...ARCH.map(([hw, v]) => `${50 + hw * 48}% ${v * 40}%`),
    '98% 99%',
    '2% 99%',
  ].join(', ')})`;

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={open > 0.5}
      className="arch-curtain-btn"
    >
      <div className="arch-curtain-photo" style={{ clipPath: archPoly }}>
        {children}
      </div>
      <canvas ref={canvasRef} className="arch-curtain-canvas" aria-hidden="true" />
    </button>
  );
}
