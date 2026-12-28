/**
 * Structural navigation config & contact URL helpers.
 * All mutable brand copy, banner messages, contact numbers, WhatsApp links,
 * and address fields are extracted live from Supabase (`brand`, `contact`).
 */

export interface NavSection {
  id: string;
  label: string;
}

export interface StoreContact {
  phone: string;
  whatsapp: string;
  whatsappGroupUrl: string;
  address: string;
  hours: string;
  mapsUrl: string;
  lat?: number;
  lng?: number;
}

export interface BrandMeta {
  name: string;
  shortName: string;
  monogram: string;
  tagline: string;
  subtagline: string;
  city: string;
  email: string;
  demoNotice: string;
  ribbonItems: string[];
}

export const BRAND = {
  name: 'VNT Boutiques',
  shortName: 'VNT',
  monogram: 'VNT',
  navSections: [
    { id: 'hero', label: 'Home' },
    { id: 'moods', label: 'Moods' },
    { id: 'try-look', label: 'Try the Look' },
    { id: 'muse', label: 'The Muse' },
    { id: 'all-sarees', label: 'All Sarees' },
    { id: 'the-rack', label: 'The Rack' },
    { id: 'reels', label: 'Reels' },
    { id: 'bridal', label: 'Bridal' },
    { id: 'the-loom', label: 'The Loom' },
  ] as NavSection[],
} as const;

export const EMPTY_CONTACT: StoreContact = {
  phone: '',
  whatsapp: '',
  whatsappGroupUrl: '',
  address: '',
  hours: '',
  mapsUrl: '',
};

export const EMPTY_BRAND_META: BrandMeta = {
  name: 'VNT Boutiques',
  shortName: 'VNT',
  monogram: 'VNT',
  tagline: '',
  subtagline: '',
  city: '',
  email: '',
  demoNotice: '',
  ribbonItems: [],
};

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const clean = (whatsappDigits || '').replace(/\D/g, '');
  if (!clean) return '';
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const clean = (phone || '').replace(/[^+\d]/g, '');
  return clean ? `tel:${clean}` : '';
}

export function buildDirectionsUrl(contact: StoreContact): string {
  if (contact.mapsUrl && contact.mapsUrl.trim()) return contact.mapsUrl.trim();
  if (typeof contact.lat === 'number' && typeof contact.lng === 'number' && Number.isFinite(contact.lat) && Number.isFinite(contact.lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${contact.lat},${contact.lng}`;
  }
  if (contact.address && contact.address.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address.trim())}`;
  }
  return '';
}
