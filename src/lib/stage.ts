import { useEffect, useRef, useState } from 'react';

interface StageOptions {
  /** Maximum DPR budget to protect low-end GPUs and battery */
  maxDpr?: number;
  /** Disable animation loop when reduced motion is preferred */
  respectReducedMotion?: boolean;
}

/**
 * Shared stage lifecycle helper (Pseudocode #1, #2, #3):
 * - Runs requestAnimationFrame only while intersecting viewport AND tab is visible.
 * - Adaptive sharpness scaling steps DPR down if frames repeatedly exceed 24ms.
 * - Zero unnecessary re-renders; exposes clean refs for high-speed canvas drawing.
 */
export function useSceneStage(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, pointer: { x: number; y: number }) => void,
  deps: React.DependencyList = [],
  options: StageOptions = {}
) {
  const { maxDpr = 1.75, respectReducedMotion = true } = options;
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setIsVisible(visible);
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReduced =
      respectReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    let slowFrames = 0;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRef.current(ctx, width, height, elapsed, pointerRef.current);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointerRef.current.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });

    if (prefersReduced || !isVisible) {
      drawRef.current(ctx, width, height, 0, pointerRef.current);
      return () => {
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointermove', onPointerMove);
      };
    }

    const tick = (ts: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      const rawMs = ts - lastTs;
      lastTs = ts;
      elapsed += dt;

      // Smooth pointer spring without overshoot
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;

      drawRef.current(ctx, width, height, elapsed, p);

      // Adaptive resolution scaling for low-end devices
      if (rawMs > 28) {
        slowFrames += 1;
        if (slowFrames > 14 && dpr > 0.85) {
          dpr = Math.max(0.85, +(dpr - 0.2).toFixed(2));
          slowFrames = 0;
          resize();
        }
      } else if (slowFrames > 0) {
        slowFrames = Math.max(0, slowFrames - 0.5);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasRef, isVisible, maxDpr, respectReducedMotion, ...deps]);

  return pointerRef;
}
