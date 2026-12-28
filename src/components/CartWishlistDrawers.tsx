import React from 'react';
import { Clock, MapPin, MessageCircle, Minus, Phone, Plus, Trash2, Users, X } from 'lucide-react';
import { BRAND, buildTelUrl, buildWhatsAppUrl } from '../data/brand';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

/**
 * Local-customer-first Bag Drawer, Wishlist Drawer, Visit/Contact Modal & Toast:
 * - Pre-fills the entire bag (saree names, sizes, quantities, total) directly into WhatsApp.
 * - One-tap Phone Call & Join WhatsApp Group for daily stock arrivals.
 * - Concentric radii strictly observed: drawer 28px -> padding 16px -> inner cards 12px.
 */
export const CartWishlistDrawers: React.FC = () => {
  const {
    bag,
    wishlist,
    bagSubtotal,
    bagSavings,
    isBagOpen,
    isWishlistOpen,
    isVisitOpen,
    closeBag,
    closeWishlist,
    closeVisit,
    addToBag,
    updateQty,
    removeFromBag,
    toggleWishlist,
    toastMessage,
    brand,
    contact,
  } = useStore();

  const bagLines = bag
    .map(
      (item, i) =>
        `${i + 1}. ${item.name}${item.size ? ` (${item.size})` : ''} × ${item.quantity} — ${formatINR(item.price * item.quantity)}`
    )
    .join('\n');

  const bagMessage = `Namaste ${BRAND.name}! I would like to reserve/order:\n\n${bagLines}\n\nTotal: ${formatINR(bagSubtotal)}${
    bagSavings > 0 ? ` (Savings: ${formatINR(bagSavings)})` : ''
  }\n\nPlease confirm availability & local pickup/delivery details.`;

  const waOrderUrl = buildWhatsAppUrl(contact.whatsapp, bagMessage);
  const waQuickChatUrl = buildWhatsAppUrl(
    contact.whatsapp,
    `Namaste ${BRAND.name}! I'd like help choosing a silk saree.`
  );
  const telUrl = buildTelUrl(contact.phone);

  return (
    <>
      {/* Bag Drawer */}
      {isBagOpen && (
        <div className="drawer-backdrop" onClick={closeBag}>
          <aside
            className="drawer squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Shopping bag"
          >
            <div className="drawer__head">
              <h3>Your Bag ({bag.reduce((s, i) => s + i.quantity, 0)})</h3>
              <button type="button" className="modal-close" onClick={closeBag} aria-label="Close bag">
                <X size={18} />
              </button>
            </div>

            {bag.length === 0 ? (
              <div className="drawer__empty">
                <h4>Your bag is empty</h4>
                <p>Add any silk from the hero, lookbook, rail, bridal sanctum, or loom — then order directly on WhatsApp or phone.</p>
                <div className="contact-stack">
                  <a href={waQuickChatUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                    <MessageCircle size={17} /> Chat on WhatsApp
                  </a>
                  {contact.whatsappGroupUrl && (
                    <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                      <Users size={17} /> Join WhatsApp Group
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="drawer__list">
                  {bag.map((item) => (
                    <div key={item.id} className="bag-item squircle">
                      <span
                        className="bag-item__swatch"
                        style={{ background: item.swatch || '#8C1B2D' }}
                        aria-hidden="true"
                      />
                      <div className="bag-item__body">
                        {item.tag && <span className="bag-item__tag">{item.tag}</span>}
                        <strong>{item.name}</strong>
                        {item.subtitle && <span className="bag-item__sub">{item.subtitle}</span>}
                        {item.size && <span className="bag-item__sub">Cut: {item.size}</span>}
                        <div className="bag-item__price-row">
                          <strong>{formatINR(item.price * item.quantity)}</strong>
                          {item.originalPrice && (
                            <s>{formatINR(item.originalPrice * item.quantity)}</s>
                          )}
                        </div>
                      </div>
                      <div className="bag-item__controls">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="bag-item__del"
                          onClick={() => removeFromBag(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="drawer__foot">
                  {bagSavings > 0 && (
                    <div className="drawer__row drawer__row--save">
                      <span>Ensemble / Weave Savings</span>
                      <span>−{formatINR(bagSavings)}</span>
                    </div>
                  )}
                  <div className="drawer__row drawer__row--total">
                    <strong>Total</strong>
                    <strong>{formatINR(bagSubtotal)}</strong>
                  </div>
                  <p className="drawer__demo">{brand.demoNotice}</p>

                  <a href={waOrderUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                    <MessageCircle size={17} /> Order on WhatsApp
                  </a>
                  <div className="contact-row-split">
                    <a href={telUrl} className="call-btn squircle">
                      <Phone size={15} /> Call Boutique
                    </a>
                    {contact.whatsappGroupUrl && (
                      <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                        <Users size={15} /> WA Group
                      </a>
                    )}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* Wishlist Drawer */}
      {isWishlistOpen && (
        <div className="drawer-backdrop" onClick={closeWishlist}>
          <aside
            className="drawer squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Wishlist"
          >
            <div className="drawer__head">
              <h3>Saved Silks ({wishlist.length})</h3>
              <button
                type="button"
                className="modal-close"
                onClick={closeWishlist}
                aria-label="Close wishlist"
              >
                <X size={18} />
              </button>
            </div>

            {wishlist.length === 0 ? (
              <div className="drawer__empty">
                <h4>No saved silks yet</h4>
                <p>Tap the heart icon on any saree to keep it close for later.</p>
              </div>
            ) : (
              <div className="drawer__list">
                {wishlist.map((item) => (
                  <div key={item.id} className="bag-item squircle">
                    <span
                      className="bag-item__swatch"
                      style={{ background: item.swatch || '#8C1B2D' }}
                      aria-hidden="true"
                    />
                    <div className="bag-item__body">
                      <strong>{item.name}</strong>
                      {item.subtitle && <span className="bag-item__sub">{item.subtitle}</span>}
                      <strong>{formatINR(item.price)}</strong>
                    </div>
                    <div className="bag-item__controls">
                      <PillButton
                        label="Move"
                        doneLabel="Moved"
                        variant="primary"
                        icon="plus"
                        className="pill-btn--sm"
                        onAction={() => {
                          addToBag(item);
                          toggleWishlist(item);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Visit / Direct Contact Modal */}
      {isVisitOpen && (
        <div className="modal-backdrop" onClick={closeVisit}>
          <div
            className="visit-modal squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`Contact ${BRAND.name}`}
          >
            <button
              type="button"
              className="modal-close"
              onClick={closeVisit}
              aria-label="Close contact modal"
            >
              <X size={18} />
            </button>
            <span className="eyebrow">Buy Locally · Direct Support</span>
            <h3>Visit or Call {BRAND.name}</h3>

            <ul className="visit-details">
              <li>
                <MapPin size={16} />
                <span>{contact.address}</span>
              </li>
              <li>
                <Clock size={16} />
                <span>{contact.hours}</span>
              </li>
              <li>
                <Phone size={16} />
                <span>{contact.phone}</span>
              </li>
            </ul>

            <div className="contact-stack">
              <a href={waQuickChatUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                <MessageCircle size={17} /> Message on WhatsApp
              </a>
              <a href={telUrl} className="call-btn squircle">
                <Phone size={16} /> Call {contact.phone}
              </a>
              {contact.whatsappGroupUrl && (
                <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                  <Users size={16} /> Join Daily Sarees WhatsApp Group
                </a>
              )}
              {contact.mapsUrl && (
                <a href={contact.mapsUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                  <MapPin size={16} /> Open Store Directions
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Toast */}
      {toastMessage && (
        <div className="toast squircle" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
};
