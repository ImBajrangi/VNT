import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Clock, LocateFixed, MapPin, MessageCircle, Navigation, Phone, Users } from 'lucide-react';
import { BRAND, buildDirectionsUrl, buildTelUrl, buildWhatsAppUrl } from '../data/brand';
import { useStore } from '../store/StoreContext';

const DEFAULT_COORDS: [number, number] = [12.8342, 79.7036]; // Kanchipuram fallback until owner pins exact coords in Admin

export interface CartoMapProps {
  lat?: number;
  lng?: number;
  label: string;
  address?: string;
  compact?: boolean;
}

/**
 * Reusable interactive CARTO Voyager Map (free, zero API key, warm editorial palette).
 * Uses a custom crimson-and-gold SVG pin so Leaflet never depends on external PNG icons.
 */
export const CartoMap: React.FC<CartoMapProps> = ({ lat, lng, label, address, compact = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const hasExact =
    typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng);
  const coords: [number, number] = hasExact ? [lat, lng] : DEFAULT_COORDS;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: coords,
      zoom: hasExact ? 16 : 13,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'carto-pin-wrap',
      html: `<div class="carto-pin"><span>${BRAND.shortName}</span></div>`,
      iconSize: [52, 62],
      iconAnchor: [26, 56],
      popupAnchor: [0, -52],
    });

    const marker = L.marker(coords, { icon: pinIcon }).addTo(map);
    marker.bindPopup(
      `<div class="carto-popup"><strong>${label}</strong>${
        address ? `<p>${address}</p>` : ''
      }</div>`
    );

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure tiles fill container after layout/animations
    const timer = window.setTimeout(() => map.invalidateSize(), 180);
    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update pin smoothly when live DB coordinates change
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    marker.setLatLng(coords);
    marker.setPopupContent(
      `<div class="carto-popup"><strong>${label}</strong>${address ? `<p>${address}</p>` : ''}</div>`
    );
    map.setView(coords, hasExact ? 16 : 13, { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords[0], coords[1], label, address, hasExact]);

  const recenter = () => {
    mapRef.current?.setView(coords, hasExact ? 16 : 13, { animate: true });
    markerRef.current?.openPopup();
  };

  return (
    <div className={`carto-frame squircle ${compact ? 'carto-frame--compact' : ''}`}>
      <div ref={containerRef} className="carto-frame__canvas" aria-label={`Interactive map showing ${label}`} />
      <button
        type="button"
        className="carto-recenter"
        onClick={recenter}
        aria-label="Center map on boutique"
        title="Center on boutique"
      >
        <LocateFixed size={16} />
      </button>
    </div>
  );
};

/**
 * Full Boutique Location, Directions & Easy Local Ordering section (`#visit`).
 * Placed cleanly above the Footer so shoppers can locate, navigate, call, or order in 1 tap.
 */
export const CartoLocationSection: React.FC = () => {
  const { contact, brand } = useStore();
  const directionsUrl = buildDirectionsUrl(contact);
  const waUrl = buildWhatsAppUrl(
    contact.whatsapp,
    `Namaste ${brand.name || BRAND.name}! I would like directions or to book a boutique visit.`
  );
  const telUrl = buildTelUrl(contact.phone);

  return (
    <section id="visit" className="visit-sec" aria-labelledby="visit-heading">
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">Visit &amp; Navigate</span>
          <h2 id="visit-heading" className="sec-title">
            Find us, <span className="text-shine">drape in person.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Tap the map to zoom or pan. Open live directions, call ahead, or reserve your favourite silk directly on WhatsApp.
        </p>
      </div>

      <div className="visit-sec__grid">
        <CartoMap
          lat={contact.lat}
          lng={contact.lng}
          label={brand.name || BRAND.name}
          address={contact.address}
        />

        <div className="visit-card squircle">
          <span className="visit-card__tag">Flagship Boutique</span>
          <h3>{brand.name || BRAND.name}</h3>
          {brand.city && <p className="visit-card__city">{brand.city}</p>}

          <ul className="visit-card__list">
            {contact.address && (
              <li>
                <span className="visit-card__ico"><MapPin size={16} /></span>
                <span>{contact.address}</span>
              </li>
            )}
            {contact.hours && (
              <li>
                <span className="visit-card__ico"><Clock size={16} /></span>
                <span>{contact.hours}</span>
              </li>
            )}
            {contact.phone && (
              <li>
                <span className="visit-card__ico"><Phone size={16} /></span>
                <span>{contact.phone}</span>
              </li>
            )}
          </ul>

          <div className="visit-card__actions">
            {directionsUrl && (
              <a href={directionsUrl} target="_blank" rel="noreferrer" className="nav-dir-btn squircle">
                <Navigation size={16} /> Get Directions
              </a>
            )}
            {waUrl && (
              <a href={waUrl} target="_blank" rel="noreferrer" className="wa-btn squircle">
                <MessageCircle size={17} /> Order / Enquire on WhatsApp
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
      </div>
    </section>
  );
};
