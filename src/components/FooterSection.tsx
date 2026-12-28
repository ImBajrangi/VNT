import React, { useCallback, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { BRAND } from '../data/brand';
import { drawHangingSilk } from '../lib/silkEngine';
import { useSceneStage } from '../lib/stage';
import { useStore } from '../store/StoreContext';

/**
 * Footer Section (Pseudocode #4):
 * Closes the page the way it began — one deep sindoor-maroon hanging silk cloth
 * driven by the exact same silk & gold lighting engine as the hero.
 */
export const FooterSection: React.FC = () => {
  const { showToast, openVisit } = useStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'done'>('idle');

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, pointer: { x: number; y: number }) => {
      drawHangingSilk(ctx, w, h, {
        warp: '#88172B',
        weft: '#4D0A17',
        border: '#3A0610',
        zari: '#E7C068',
        time,
        pointerX: pointer.x,
        pointerY: pointer.y,
        foldCount: 6.5,
        motifRows: 2,
        seedOffset: 4.2,
      });
    },
    []
  );

  useSceneStage(canvasRef, draw, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || subState === 'loading') return;
    setSubState('loading');
    try {
      await new Promise((r) => window.setTimeout(r, 420));
      setSubState('done');
      setEmail('');
      showToast('Subscribed to VNT Boutiques silk dispatches');
      window.setTimeout(() => setSubState('idle'), 2600);
    } finally {
      // handled cleanly
    }
  };

  return (
    <footer id="footer" className="footer">
      <canvas ref={canvasRef} className="footer__canvas" aria-hidden="true" />
      <img
        src="/images/footer-vnt-silk.webp"
        alt=""
        className="footer__embroidered-bg"
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="footer__silk-veil" aria-hidden="true" />

      <div className="footer__content">
        <div className="footer__brand-stage">
          <img
            src="/images/logo-crest.webp"
            alt={`${BRAND.name} heritage crest`}
            className="footer__crest-img"
            loading="lazy"
          />
          <p className="footer__estd">
            {BRAND.name} · ESTD {BRAND.estd} · {BRAND.city}
          </p>
        </div>

        <div className="footer__grid">
          <div className="footer__col">
            <h4>Explore</h4>
            <ul>
              {BRAND.navSections.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4>Atelier</h4>
            <ul>
              {BRAND.navSections.slice(5).map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.label}</a>
                </li>
              ))}
              <li>
                <button type="button" className="footer__link-btn" onClick={openVisit}>
                  Visit Flagship
                </button>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__col--wide">
            <h4>Private Loom Dispatches</h4>
            <p className="footer__note">
              First word on heirloom drops, bridal trunk shows, and rare korvai editions.
            </p>
            <form className="footer__form" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
              />
              <button
                type="submit"
                className="footer__sub-btn squircle"
                disabled={subState === 'loading'}
                aria-busy={subState === 'loading'}
              >
                {subState === 'loading' ? (
                  <Loader2 size={15} className="spin" />
                ) : subState === 'done' ? (
                  <>
                    <Check size={15} /> Joined
                  </>
                ) : (
                  'Join'
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
          <span>{BRAND.demoNotice}</span>
        </div>
      </div>
    </footer>
  );
};
