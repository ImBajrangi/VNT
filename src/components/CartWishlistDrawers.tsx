import React from 'react';
import { Clock, MapPin, MessageCircle, Minus, Navigation, Phone, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { BRAND, buildDirectionsUrl, buildTelUrl, buildWhatsAppUrl } from '../data/brand';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { CartoMap } from './CartoLocationSection';

/**
 * Render a real garment/loom photo thumbnail inside Bag & Wishlist drawers,
 * falling back to a woven silk gradient swatch when no image URL is set.
 */
const ItemThumb: React.FC<{ image?: string; swatch?: string; name: string }> = ({ image, swatch, name }) => {
  const bg = swatch
    ? `linear-gradient(155deg, ${swatch} 0%, ${swatch}CC 70%, #241215 100%)`
    : 'linear-gradient(155deg, #8C1B2D 0%, #4A0812 100%)';

  if (image) {
    const isCustomWeave = image.startsWith('data:image/');
    return (
      <span
        className={`bag-item__thumb ${isCustomWeave ? 'bag-item__thumb--weave' : ''}`}
        style={{ background: isCustomWeave ? '#FAF7F2' : `${swatch || '#F2ECE3'}1A` }}
      >
        <img
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          style={
            isCustomWeave
              ? { objectFit: 'cover', objectPosition: 'center' }
              : { objectFit: 'cover', objectPosition: 'top center' }
          }
        />
      </span>
    );
  }

  return <span className="bag-item__thumb bag-item__thumb--swatch" style={{ background: bg }} aria-hidden="true" />;
};

/**
 * Luxury boutique Bag Drawer, Wishlist Drawer, Visit/Contact Modal & Toast:
 * - Real product photos & live miniature handloom cloth previews (never flat dull boxes).
 * - Balanced full-width primary WhatsApp CTA + equal-width secondary Call/Group buttons.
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
    contact,
  } = useStore();

  const totalUnits = bag.reduce((s, i) => s + i.quantity, 0);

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
  const directionsUrl = buildDirectionsUrl(contact);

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
              <div>
                <h3>Your Bag</h3>
                <span className="drawer__subtitle">
                  {totalUnits === 0
                    ? 'Ready when you are'
                    : `${totalUnits} ${totalUnits === 1 ? 'piece' : 'pieces'} selected to reserve`}
                </span>
              </div>
              <button type="button" className="modal-close" onClick={closeBag} aria-label="Close bag">
                <X size={18} />
              </button>
            </div>

            {bag.length === 0 ? (
              <div className="drawer__empty">
                <h4>Your bag is empty</h4>
                <p>Explore the hero drapes, lookbook, rail, bridal sanctum, or weave your own custom silk — then reserve directly on WhatsApp.</p>
                <div className="contact-stack" style={{ width: '100%', marginTop: 12 }}>
                  {waQuickChatUrl && (
                    <a href={waQuickChatUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                      <MessageCircle size={17} /> Chat on WhatsApp
                    </a>
                  )}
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
                      <ItemThumb image={item.image} swatch={item.swatch} name={item.name} />

                      <div className="bag-item__body">
                        <div className="bag-item__top">
                          <div className="bag-item__title-wrap">
                            {item.tag && <span className="bag-item__tag">{item.tag}</span>}
                            <strong className="bag-item__name">{item.name}</strong>
                          </div>
                          <button
                            type="button"
                            className="bag-item__del"
                            onClick={() => removeFromBag(item.id)}
                            aria-label={`Remove ${item.name}`}
                            title="Remove item"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {item.subtitle && <span className="bag-item__sub">{item.subtitle}</span>}
                        {item.size && <span className="bag-item__meta">Cut: {item.size}</span>}

                        <div className="bag-item__bottom">
                          <div className="bag-item__price-row">
                            <strong>{formatINR(item.price * item.quantity)}</strong>
                            {item.originalPrice && item.originalPrice > item.price && (
                              <s>{formatINR(item.originalPrice * item.quantity)}</s>
                            )}
                          </div>

                          <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="drawer__foot">
                  <div className="drawer__summary squircle">
                    {bagSavings > 0 && (
                      <div className="drawer__row drawer__row--save">
                        <span>Ensemble &amp; Weave Savings</span>
                        <span className="drawer__save-pill">−{formatINR(bagSavings)}</span>
                      </div>
                    )}
                    <div className="drawer__row drawer__row--total">
                      <strong>Estimated Total</strong>
                      <strong>{formatINR(bagSubtotal)}</strong>
                    </div>
                  </div>

                  <div className="drawer__reassure">
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>No payment needed now — confirm availability, saree videos &amp; delivery on WhatsApp.</span>
                  </div>

                  <div className="drawer__actions">
                    {waOrderUrl && (
                      <a href={waOrderUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                        <MessageCircle size={17} /> Order on WhatsApp
                      </a>
                    )}
                    <div className="contact-row-split">
                      {telUrl && (
                        <a href={telUrl} className="call-btn squircle">
                          <Phone size={15} /> Call Boutique
                        </a>
                      )}
                      {contact.whatsappGroupUrl && (
                        <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                          <Users size={15} /> WA Group
                        </a>
                      )}
                    </div>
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
              <div>
                <h3>Saved Silks</h3>
                <span className="drawer__subtitle">
                  {wishlist.length === 0 ? 'Tap any heart to save' : `${wishlist.length} bookmarked`}
                </span>
              </div>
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
                    <ItemThumb image={item.image} swatch={item.swatch} name={item.name} />
                    <div className="bag-item__body">
                      <div className="bag-item__top">
                        <strong className="bag-item__name">{item.name}</strong>
                        <button
                          type="button"
                          className="bag-item__del"
                          onClick={() => toggleWishlist(item)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {item.subtitle && <span className="bag-item__sub">{item.subtitle}</span>}
                      <div className="bag-item__bottom">
                        <strong className="bag-item__wish-price">{formatINR(item.price)}</strong>
                        <PillButton
                          label="Move to Bag"
                          doneLabel="Added"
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

            <CartoMap
              lat={contact.lat}
              lng={contact.lng}
              label={BRAND.name}
              address={contact.address}
              compact
            />

            <ul className="visit-details" style={{ marginTop: 12 }}>
              {contact.address && (
                <li>
                  <MapPin size={16} />
                  <span>{contact.address}</span>
                </li>
              )}
              {contact.hours && (
                <li>
                  <Clock size={16} />
                  <span>{contact.hours}</span>
                </li>
              )}
              {contact.phone && (
                <li>
                  <Phone size={16} />
                  <span>{contact.phone}</span>
                </li>
              )}
            </ul>

            <div className="contact-stack">
              {directionsUrl && (
                <a href={directionsUrl} target="_blank" rel="noreferrer" className="nav-dir-btn squircle">
                  <Navigation size={16} /> Get Directions
                </a>
              )}
              {waQuickChatUrl && (
                <a href={waQuickChatUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                  <MessageCircle size={17} /> Message on WhatsApp
                </a>
              )}
              <div className="contact-row-split">
                {telUrl && (
                  <a href={telUrl} className="call-btn squircle">
                    <Phone size={15} /> Call Shop
                  </a>
                )}
                {contact.whatsappGroupUrl && (
                  <a href={contact.whatsappGroupUrl} target="_blank" rel="noreferrer" className="group-btn squircle">
                    <Users size={15} /> WA Group
                  </a>
                )}
              </div>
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
