import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Compass, Heart, Menu, MessageCircle, Navigation, Phone, ShoppingBag, X } from 'lucide-react';
import { BRAND, buildDirectionsUrl, buildTelUrl, buildWhatsAppUrl } from '../data/brand';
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
    contact,
  } = useStore();

  const waUrl = buildWhatsAppUrl(contact.whatsapp, `Namaste ${BRAND.name}! I'd like help choosing a saree.`);
  const telUrl = buildTelUrl(contact.phone);
  const dirUrl = buildDirectionsUrl(contact);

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
            <img
              src="/images/logo-nav.webp"
              alt={BRAND.name}
              className="fnav__logo-img"
            />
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
              className={`fnav__icon-btn fnav__icon-btn--bag ${bagCount > 0 ? 'has-items' : ''}`}
              onClick={openBag}
              aria-label={`Shopping bag (${bagCount} items)`}
            >
              {bagCount > 0 && <span className="fnav__bag-ripple" aria-hidden="true" />}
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

      {/* Impressive dark heritage navigation sheet */}
      {mobileOpen && (
        <div className="mnav-backdrop" onClick={() => setMobileOpen(false)}>
          <div
            className="mnav-sheet squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Section menu"
          >
            <div className="mnav-sheet__head">
              <div className="mnav-sheet__brand-wrap">
                <img src="/images/logo-nav.webp" alt={BRAND.name} className="mnav-sheet__logo" />
                <div>
                  <span className="mnav-sheet__brand">{BRAND.name}</span>
                  <span className="mnav-sheet__sub">Handloom Silk House</span>
                </div>
              </div>
              <button
                type="button"
                className="mnav-sheet__close"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mnav-sheet__grid">
              {BRAND.navSections.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  className={`mnav-tile squircle ${activeNavId === sec.id ? 'is-active' : ''}`}
                  onClick={() => scrollTo(sec.id)}
                >
                  <span className="mnav-tile__num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="mnav-tile__label">{sec.label}</span>
                  <ArrowUpRight size={14} className="mnav-tile__arrow" />
                </button>
              ))}
              <button
                type="button"
                className="mnav-tile mnav-tile--visit squircle"
                onClick={() => scrollTo('visit')}
              >
                <span className="mnav-tile__num">
                  <Compass size={13} />
                </span>
                <span className="mnav-tile__label">Location Map</span>
                <ArrowUpRight size={14} className="mnav-tile__arrow" />
              </button>
            </div>

            <div className="mnav-sheet__dock">
              {waUrl && (
                <a href={waUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                  <MessageCircle size={16} /> Order on WhatsApp
                </a>
              )}
              <div className="contact-row-split">
                {telUrl && (
                  <a href={telUrl} className="mnav-dock-btn squircle">
                    <Phone size={15} /> Call Shop
                  </a>
                )}
                {dirUrl && (
                  <a href={dirUrl} target="_blank" rel="noreferrer" className="mnav-dock-btn squircle">
                    <Navigation size={15} /> Directions
                  </a>
                )}
              </div>
              {contact.hours && <p className="mnav-sheet__hours">{contact.hours}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
