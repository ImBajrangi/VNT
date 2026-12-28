export interface NavSection {
  id: string;
  label: string;
}

export const BRAND = {
  name: 'VNT Boutiques',
  shortName: 'VNT',
  monogram: 'VNT',
  estd: '1998',
  tagline: 'Silk for the timeless drape.',
  subtagline:
    'Handwoven Kanjivaram, Banarasi, and heirloom silk sarees curated for modern celebrations and sacred vows.',
  city: 'Kanchipuram & Bengaluru',
  address: '42 Silk Weavers Lane, Indiranagar, Bengaluru 560038',
  phone: '+91 80 4120 8890',
  email: 'hello@vntboutiques.com',
  hours: 'Daily · 10:30 AM – 8:30 PM',
  demoNotice: 'Showcase storefront — orders and payments are simulated for preview.',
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
    'HANDLOOM HERITAGE · Woven by master artisans since 1998',
    'PURE ZARI · Silver-core gold thread in every temple border',
    'TRY THE LOOK · Complete curated ensembles at 10% privilege',
    'THE RACK · Brush, inspect, and reserve bespoke drapes',
    'BRIDAL SANCTUM · Ceremonial muhurtham silks lit by lamp',
    'THE LOOM · Pair three silks and save 10% on your weave',
  ],
} as const;
