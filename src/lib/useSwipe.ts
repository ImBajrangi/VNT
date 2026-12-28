import { useRef } from 'react';

interface SwipeHandlers {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
}

/**
 * Lightweight universal swipe hook (touch + mouse drag) with vertical-scroll guard:
 * Only fires horizontal swipes when |dx| > threshold AND |dx| > |dy| * 1.15,
 * so normal up/down page scrolling never gets hijacked on phones.
 */
export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  onSwipeDown,
  threshold = 42,
}: SwipeHandlers) {
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const onStart = (x: number, y: number) => {
    startRef.current = { x, y };
  };

  const onEnd = (x: number, y: number) => {
    if (!startRef.current) return;
    const dx = x - startRef.current.x;
    const dy = y - startRef.current.y;
    startRef.current = null;

    if (onSwipeDown && dy > 78 && Math.abs(dy) > Math.abs(dx) * 1.35) {
      onSwipeDown();
      return;
    }

    if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) onSwipeLeft();
      else onSwipeRight();
    }
  };

  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      if (t) onStart(t.clientX, t.clientY);
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0];
      if (t) onEnd(t.clientX, t.clientY);
    },
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return; // handled by touch events for clean scroll coexistence
      onStart(e.clientX, e.clientY);
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      onEnd(e.clientX, e.clientY);
    },
  };
}
