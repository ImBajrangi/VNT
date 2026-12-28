import React, { useState } from 'react';
import { Check, Clock, Loader2, MapPin, Minus, Phone, Plus, Trash2, X } from 'lucide-react';
import { BRAND } from '../data/brand';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';

/**
 * Unified Bag Drawer, Wishlist Drawer, Visit Store Modal, and Toast (Pseudocode #19).
 * Concentric radii strictly observed: drawer 28px -> padding 16px -> inner cards 12px.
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
    clearBag,
    toggleWishlist,
    toastMessage,
    showToast,
  } = useStore();

  const [checkoutDone, setCheckoutDone] = useState(false);
  const [visitSending, setVisitSending] = useState(false);
  const [visitSent, setVisitSent] = useState(false);

  const handleCheckout = async () => {
    await new Promise((r) => window.setTimeout(r, 650));
    setCheckoutDone(true);
    clearBag();
    showToast('Demo order placed successfully');
    window.setTimeout(() => {
      setCheckoutDone(false);
      closeBag();
    }, 2400);
  };

  const handleBookVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (visitSending) return;
    setVisitSending(true);
    try {
      await new Promise((r) => window.setTimeout(r, 500));
      setVisitSent(true);
      showToast('Appointment request noted (demo)');
    } finally {
      setVisitSending(false);
    }
  };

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

            {checkoutDone ? (
              <div className="drawer__empty">
                <span className="drawer__check">
                  <Check size={24} />
                </span>
                <h4>Reservation Confirmed</h4>
                <p>This is a showcase preview — no payment was charged.</p>
              </div>
            ) : bag.length === 0 ? (
              <div className="drawer__empty">
                <h4>Your bag is empty</h4>
                <p>Add any silk from the hero, lookbook, rail, bridal sanctum, or loom.</p>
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
                  <p className="drawer__demo">{BRAND.demoNotice}</p>
                  <PillButton
                    label="Reserve Order (Demo)"
                    activeLabel="Reserving..."
                    variant="primary"
                    icon="arrow"
                    className="pill-btn--full"
                    onAction={handleCheckout}
                  />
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

      {/* Visit the Store Modal */}
      {isVisitOpen && (
        <div className="modal-backdrop" onClick={closeVisit}>
          <div
            className="visit-modal squircle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`Visit ${BRAND.name}`}
          >
            <button
              type="button"
              className="modal-close"
              onClick={closeVisit}
              aria-label="Close store modal"
            >
              <X size={18} />
            </button>
            <span className="eyebrow">Flagship Salon</span>
            <h3>Visit {BRAND.name}</h3>
            <ul className="visit-details">
              <li>
                <MapPin size={16} />
                <span>{BRAND.address}</span>
              </li>
              <li>
                <Clock size={16} />
                <span>{BRAND.hours}</span>
              </li>
              <li>
                <Phone size={16} />
                <span>{BRAND.phone}</span>
              </li>
            </ul>

            {visitSent ? (
              <div className="visit-confirmed squircle">
                <Check size={18} />
                <span>Private drape session requested (demo preview).</span>
              </div>
            ) : (
              <form className="visit-form" onSubmit={handleBookVisit}>
                <input type="text" required placeholder="Your name" aria-label="Your name" />
                <input type="tel" required placeholder="Phone number" aria-label="Phone number" />
                <button
                  type="submit"
                  className="pill-btn pill-btn--primary pill-btn--full squircle"
                  disabled={visitSending}
                  aria-busy={visitSending}
                >
                  <span className="pill-btn__label">
                    {visitSending ? 'Booking...' : 'Request Private Drape'}
                  </span>
                  <span className="pill-btn__circle">
                    {visitSending ? <Loader2 size={14} className="spin" /> : <Plus size={14} />}
                  </span>
                </button>
              </form>
            )}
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
