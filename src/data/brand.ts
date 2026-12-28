export interface NavSection {
  id: string;
  label: string;
}

export interface StoreContact {
  phone: string;
  whatsapp: string; // digits only with country code, e.g. 91XXXXXXXXXX
  whatsappGroupUrl: string;
  address: string;
  hours: string;
  mapsUrl: string;
}

export const BRAND = {
  name: 'VNT Boutiques',
  shortName: 'VNT',
  monogram: 'VNT',
  tagline: 'Silk for the timeless drape.',
  subtagline:
    'Handwoven Kanjivaram, Banarasi, and heirloom silk sarees curated for modern celebrations and sacred vows.',
  city: 'Kanchipuram & Bengaluru',
  email: 'hello@vntboutiques.com',
  // Editable live from VNT Admin → Store Contact (never hardcode fake live details)
  defaultContact: {
    phone: '+91 00000 00000',
    whatsapp: '910000000000',
    whatsappGroupUrl: '',
    address: 'Set your boutique street address in VNT Admin',
    hours: 'Daily · 10:30 AM – 8:30 PM',
    mapsUrl: '',
  } as StoreContact,
  demoNotice: 'Reserve or enquire directly on WhatsApp or phone for local delivery & pickup.',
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
  ribbonItems: [
    'HANDLOOM HERITAGE · Woven by master artisans',
    'LOCAL ORDERING · Direct WhatsApp & phone reservations',
    'PURE ZARI · Silver-core gold thread in every temple border',
    'TRY THE LOOK · Complete curated ensembles at 10% privilege',
    'WHATSAPP GROUP · Join for daily fresh silk arrivals',
    'THE LOOM · Pair three silks and save 10% on your weave',
  ],
} as const;

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const clean = whatsappDigits.replace(/\D/g, '');
  if (!clean) return '';
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const clean = phone.replace(/[^+\d]/g, '');
  return clean ? `tel:${clean}` : '';
}
