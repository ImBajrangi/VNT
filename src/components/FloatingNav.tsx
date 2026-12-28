import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { BRAND } from '../data/brand';
import { useStore } from '../store/StoreContext';

/**
 * Floating dark pill navigation (Pseudocode #7 & Second Brain Anti-Pattern #8/#5):
 * - Solid dark surface (no heavy GPU backdrop-blur)
 * - Gold indicator pill positioned synchronously via useLayoutEffect (no drift from 0,0)
 * - Auto-hides on scroll down, returns on scroll up AND when near bottom
 * - Thin gold scroll progress thread running along the pill bar
 */
export const FloatingNav: React.FC = () => {
  const {
    bagCount,
    wishlistCount,
    openBag,
    openWishlist,
    openVisit,
    activeNavId,
    setActiveNavId,
    pulseBag,
  } = useStore();

  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean; animate: boolean }>({
    left: 0,
    width: 0,
    ready: false,
    animate: false,
  });

  const lastScrollY = useRef(0);
  const linksWrapRef = useRef<HTMLDivElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMountedPill = useRef(false);

  // Track scroll direction, near-bottom recovery, progress thread, and active section
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, y / docH));
      setProgress(pct);

      const isNearTop = y < 90;
      const isNearBottom = y > docH - 180;
      const delta = y - lastScrollY.current;

      if (isNearTop || isNearBottom) {
        setHidden(false);
      } else if (delta > 12) {
        setHidden(true);
      } else if (delta < -8) {
        setHidden(false);
      }
      lastScrollY.current = y;

      // Active section detection at viewport center
      const mid = window.innerHeight * 0.45;
      for (let i = BRAND.navSections.length - 1; i >= 0; i--) {
        const sec = BRAND.navSections[i];
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          setActiveNavId(sec.id);
          break;
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [setActiveNavId]);

  const indicatorId = hoveredId || activeNavId;

  // Synchronous pre-paint positioning so pill never glides in from (0,0)
  useLayoutEffect(() => {
    const wrap = linksWrapRef.current;
    const target = linkRefs.current[indicatorId];
    if (!wrap || !target) return;
    const wrapRect = wrap.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextLeft = Math.round(targetRect.left - wrapRect.left);
    const nextWidth = Math.round(targetRect.width);
    setPillStyle({
      left: nextLeft,
      width: nextWidth,
      ready: true,
      animate: hasMountedPill.current,
    });
    hasMountedPill.current = true;
  }, [indicatorId]);

  useEffect(() => {
    const onResize = () => {
      const wrap = linksWrapRef.current;
      const target = linkRefs.current[indicatorId];
      if (!wrap || !target) return;
      const wrapRect = wrap.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      setPillStyle({
        left: Math.round(targetRect.left - wrapRect.left),
        width: Math.round(targetRect.width),
        ready: true,
        animate: false,
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [indicatorId]);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className={`fnav-shell ${hidden && !mobileOpen ? 'fnav-shell--hidden' : ''}`}>
        <nav className="fnav squircle" aria-label="Primary">
          <div className="fnav__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>

          <button
            type="button"
            className="fnav__logo"
            onClick={() => scrollTo('hero')}
            aria-label={`${BRAND.name} home`}
          >
            <svg width="20" height="14" viewBox="0 0 32 22" fill="none" aria-hidden="true">
              <path
                d="M4 5 C7 5 9 2 13 2 H19 C23 2 25 5 28 5 L30 11 L28 17 C25 17 23 20 19 20 H13 C9 20 7 17 4 17 L2 11 Z"
                fill="#8C1526"
                stroke="#E5BF6A"
                strokeWidth="1.6"
              />
            </svg>
            <span className="fnav__logo-mark">{BRAND.monogram}</span>
          </button>

          <div
            className="fnav__links"
            ref={linksWrapRef}
            onMouseLeave={() => setHoveredId(null)}
          >
            {pillStyle.ready && (
              <span
                className={`fnav__pill ${pillStyle.animate ? 'fnav__pill--anim' : ''}`}
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                }}
                aria-hidden="true"
              />
            )}
            {BRAND.navSections.map((sec) => (
              <button
                key={sec.id}
                ref={(el) => {
                  linkRefs.current[sec.id] = el;
                }}
                type="button"
                className={`fnav__link ${indicatorId === sec.id ? 'is-active' : ''}`}
                onMouseEnter={() => setHoveredId(sec.id)}
                onClick={() => scrollTo(sec.id)}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="fnav__actions">
            <button
              type="button"
              className="fnav__icon-btn"
              onClick={openWishlist}
              aria-label={`Wishlist (${wishlistCount} saved)`}
            >
              <Heart size={16} />
              {wishlistCount > 0 && <span className="fnav__badge">{wishlistCount}</span>}
            </button>

            <button
              key={pulseBag}
              type="button"
              className="fnav__icon-btn fnav__icon-btn--bag"
              onClick={openBag}
              aria-label={`Shopping bag (${bagCount} items)`}
            >
              <ShoppingBag size={16} />
              {bagCount > 0 && <span className="fnav__badge fnav__badge--gold">{bagCount}</span>}
            </button>

            <button
              type="button"
              className="fnav__cta"
              onClick={openVisit}
            >
              <span>Visit Store</span>
              <span className="fnav__cta-dot" aria-hidden="true">
                <ArrowUpRight size={13} />
              </span>
            </button>

            <button
              type="button"
              className="fnav__menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile full list overlay */}
      {mobileOpen && (
        <div className="mnav-backdrop" onClick={() => setMobileOpen(false)}>
          <div
            className="mnav-sheet squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Section menu"
          >
            <div className="mnav-sheet__head">
              <span className="mnav-sheet__brand">{BRAND.name}</span>
              <button
                type="button"
                className="mnav-sheet__close"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mnav-sheet__list">
              {BRAND.navSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  className={`mnav-sheet__item ${activeNavId === sec.id ? 'is-active' : ''}`}
                  onClick={() => scrollTo(sec.id)}
                >
                  <span>{sec.label}</span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
              <button
                type="button"
                className="mnav-sheet__item mnav-sheet__item--accent"
                onClick={() => {
                  setMobileOpen(false);
                  openVisit();
                }}
              >
                <span>Visit the Store</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
