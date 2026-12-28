import React, { useCallback, useRef } from 'react';
import { MapPin, MessageCircle, Phone, Users } from 'lucide-react';
import { BRAND, buildTelUrl, buildWhatsAppUrl } from '../data/brand';
import { drawHangingSilk } from '../lib/silkEngine';
import { useSceneStage } from '../lib/stage';
import { useStore } from '../store/StoreContext';

/**
 * Footer Section:
 * Closes the page with deep embroidered VNT silk and direct local contact links
 * (Call, WhatsApp Chat, WhatsApp Group, and Store Address) synced from VNT Admin.
 */
export const FooterSection: React.FC = () => {
  const { openVisit, contact, brand } = useStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

  useSceneStage(canvasRef, draw, [], { maxDpr: 1.4 });

  const waUrl = buildWhatsAppUrl(
    contact.whatsapp,
    `Namaste ${BRAND.name}! I would like to enquire about a saree.`
  );
  const telUrl = buildTelUrl(contact.phone);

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
            {brand.name}{brand.city ? ` · ${brand.city}` : ''}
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
            <h4>Order Locally & Connect</h4>
            <p className="footer__note">
              Reach our boutique directly for live saree videos, reservations, local delivery, or pickup.
            </p>
            <div className="footer__contact-actions">
              <a href={waUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                <MessageCircle size={16} /> WhatsApp Order
              </a>
              <a href={telUrl} className="footer__outline-btn squircle">
                <Phone size={15} /> {contact.phone}
              </a>
              {contact.whatsappGroupUrl && (
                <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="footer__outline-btn squircle">
                  <Users size={15} /> Join WhatsApp Group
                </a>
              )}
              <button type="button" className="footer__outline-btn squircle" onClick={openVisit}>
                <MapPin size={15} /> Store Address
              </button>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
          <span>{brand.demoNotice}</span>
        </div>
      </div>
    </footer>
  );
};
