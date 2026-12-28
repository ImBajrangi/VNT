export interface SilkPalette {
  id: string;
  name: string;
  subtitle: string;
  kind: 'Kanjivaram' | 'Banarasi' | 'Tissue' | 'Soft Silk' | 'Organza' | 'Bridal';
  colorFamily: 'Magenta' | 'Green' | 'Red' | 'Gold' | 'Teal' | 'Violet' | 'Ivory' | 'Marigold';
  price: number;
  warp: string;
  weft: string;
  zari: string;
  border: string;
  accent: string;
  image?: string;
}

export interface MoodArch {
  id: string;
  label: string;
  caption: string;
  targetSection: string;
  image?: string;
  warp: string;
  weft: string;
  border: string;
  zari: string;
}

export interface LookPiece {
  id: string;
  role: 'Saree' | 'Blouse' | 'Choker' | 'Earrings' | 'Bangles' | 'Waist Belt';
  name: string;
  price: number;
  swatch: string;
  image?: string;
  focusX: number;
  focusY: number;
  zoom: number;
}

export interface StyledLook {
  id: string;
  name: string;
  occasion: string;
  image?: string;
  sareeId: string;
  pieces: LookPiece[];
}

export interface RackGarment {
  id: string;
  name: string;
  category: 'Sarees' | 'Checks' | 'Bridal' | 'Blouses';
  price: number;
  color: string;
  secondaryColor: string;
  zari: string;
  pattern: 'checks' | 'stripes' | 'buti' | 'brocade';
  sizes: string[];
  fabric: string;
  weight: string;
  image?: string;
}

export interface MotionReel {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  image?: string;
  sareeId: string;
  accent: string;
  caption: string;
}

export interface BridalLamp {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image?: string;
  sareeId: string;
  silkTone: string;
}

export interface LoomSilkOption {
  id: string;
  name: string;
  weave: string;
  price: number;
  primary: string;
  secondary: string;
  zari: string;
  pattern: 'checks' | 'buti' | 'stripes' | 'brocade';
}

export const HERO_SILKS: SilkPalette[] = [
  {
    id: 'magenta-shot',
    name: 'Magenta Shot Silk',
    subtitle: 'Shot silk, magenta on violet',
    kind: 'Kanjivaram',
    colorFamily: 'Magenta',
    price: 29800,
    warp: '#9E1162',
    weft: '#4E1A8F',
    zari: '#E6BF63',
    border: '#3C116E',
    accent: '#C91D7D',
    image: '/images/magenta-shot.webp',
  },
  {
    id: 'kumkum-heirloom',
    name: 'Sindoor Temple Silk',
    subtitle: 'Deep kumkum crimson & antique zari',
    kind: 'Bridal',
    colorFamily: 'Red',
    price: 38700,
    warp: '#8C1526',
    weft: '#5B0A16',
    zari: '#E8C268',
    border: '#4A0812',
    accent: '#A91F32',
    image: '/images/kumkum-heirloom.webp',
  },
  {
    id: 'marigold-dawn',
    name: 'Marigold Utsav Silk',
    subtitle: 'Saffron amber shot with burnt copper',
    kind: 'Soft Silk',
    colorFamily: 'Marigold',
    price: 24500,
    warp: '#C96D12',
    weft: '#8F3209',
    zari: '#F0CA6C',
    border: '#6E2606',
    accent: '#DF811A',
    image: '/images/marigold-dawn.webp',
  },
  {
    id: 'peacock-teal',
    name: 'Mayura Teal Silk',
    subtitle: 'Peacock cyan over forest shadow',
    kind: 'Kanjivaram',
    colorFamily: 'Teal',
    price: 31200,
    warp: '#0C6F73',
    weft: '#0B3E47',
    zari: '#E2BA60',
    border: '#072D34',
    accent: '#148A8E',
    image: '/images/peacock-teal.webp',
  },
  {
    id: 'emerald-court',
    name: 'Maragatham Court Silk',
    subtitle: 'Jewel emerald with korvai gold border',
    kind: 'Kanjivaram',
    colorFamily: 'Green',
    price: 33400,
    warp: '#0D6A44',
    weft: '#083E29',
    zari: '#E8C36A',
    border: '#06301F',
    accent: '#148657',
    image: '/images/emerald-court.webp',
  },
  {
    id: 'royal-plum',
    name: 'Jamuni Banarasi',
    subtitle: 'Royal plum brocade with kadwa motifs',
    kind: 'Banarasi',
    colorFamily: 'Violet',
    price: 36900,
    warp: '#5B1B6E',
    weft: '#2E0C3D',
    zari: '#E7C067',
    border: '#240831',
    accent: '#7A2991',
    image: '/images/royal-plum.webp',
  },
  {
    id: 'kasavu-ivory',
    name: 'Chandana Tissue Silk',
    subtitle: 'Warm ivory woven with pure gold weft',
    kind: 'Tissue',
    colorFamily: 'Ivory',
    price: 27600,
    warp: '#EFE7D6',
    weft: '#CBB17B',
    zari: '#D8A944',
    border: '#B98732',
    accent: '#DEC184',
    image: '/images/kasavu-ivory.webp',
  },
  {
    id: 'antique-gold',
    name: 'Swarna Heritage Tissue',
    subtitle: 'Molten antique gold zari tissue drape',
    kind: 'Tissue',
    colorFamily: 'Gold',
    price: 41500,
    warp: '#A67822',
    weft: '#6C4810',
    zari: '#F4D47D',
    border: '#5A360B',
    accent: '#C99630',
    image: '/images/antique-gold.webp',
  },
];

export const MOOD_ARCHES: MoodArch[] = [
  {
    id: 'wedding-edit',
    label: 'Wedding Edit',
    caption: 'Crimson, temple bells, forever vows',
    targetSection: 'bridal',
    image: '/images/mood-wedding.webp',
    warp: '#8F1627',
    weft: '#510914',
    border: '#3C060F',
    zari: '#E5BF6A',
  },
  {
    id: 'kanchipuram-icons',
    label: 'Kanjivaram Icons',
    caption: 'Teal silk, pure korvai borders',
    targetSection: 'all-sarees',
    image: '/images/mood-kanchipuram.webp',
    warp: '#0C7175',
    weft: '#08414A',
    border: '#052E34',
    zari: '#E4BC62',
  },
  {
    id: 'banarasi-heirlooms',
    label: 'Banarasi Heirlooms',
    caption: 'Plum velvet sheen, antique brocade',
    targetSection: 'muse',
    image: '/images/mood-banarasi.webp',
    warp: '#6C1A7A',
    weft: '#360A43',
    border: '#260630',
    zari: '#E8C268',
  },
  {
    id: 'festive-radiance',
    label: 'Festive Radiance',
    caption: 'Marigold, lamplight, laughter',
    targetSection: 'try-look',
    image: '/images/mood-festive.webp',
    warp: '#D27A14',
    weft: '#8F4008',
    border: '#682B04',
    zari: '#F0CC6E',
  },
  {
    id: 'zari-signatures',
    label: 'Zari Signatures',
    caption: 'Emerald silk, gleaming threadwork',
    targetSection: 'the-rack',
    image: '/images/mood-zari.webp',
    warp: '#166D36',
    weft: '#0A3E1D',
    border: '#062C14',
    zari: '#E5BE66',
  },
  {
    id: 'bridal-elan',
    label: 'Bridal Élan',
    caption: 'Magenta shot silk, celebratory grace',
    targetSection: 'the-loom',
    image: '/images/mood-bridal-elan.webp',
    warp: '#A6174F',
    weft: '#5D0B2D',
    border: '#440620',
    zari: '#E8C26A',
  },
];

export const STYLED_LOOKS: StyledLook[] = [
  {
    id: 'look-magenta',
    name: 'Nandini Court Ensemble',
    occasion: 'Sangeet & Evening Reception',
    sareeId: 'magenta-shot',
    image: '/images/magenta-shot.webp',
    pieces: [
      { id: 'p-m-saree', role: 'Saree', name: 'Magenta Shot Kanjivaram', price: 29800, swatch: '#9E1162', image: '/images/piece-saree.webp', focusX: 50, focusY: 64, zoom: 1.55 },
      { id: 'p-m-blouse', role: 'Blouse', name: 'Magenta Zari Elbow Blouse', price: 4200, swatch: '#9E1162', image: '/images/piece-blouse.webp', focusX: 48, focusY: 34, zoom: 1.85 },
      { id: 'p-m-choker', role: 'Choker', name: 'Kemp Temple Choker', price: 6800, swatch: '#D6AC4E', image: '/images/piece-choker.webp', focusX: 50, focusY: 26, zoom: 2.2 },
      { id: 'p-m-ear', role: 'Earrings', name: 'Antique Bell Jhumkas', price: 3200, swatch: '#C9983A', image: '/images/piece-jhumkas.webp', focusX: 44, focusY: 20, zoom: 2.3 },
      { id: 'p-m-bangle', role: 'Bangles', name: 'Ruby Glass & Gold Stack', price: 2900, swatch: '#8C1B2D', image: '/images/piece-bangles.webp', focusX: 58, focusY: 50, zoom: 2.0 },
      { id: 'p-m-belt', role: 'Waist Belt', name: 'Gold Lakshmi Oddiyanam', price: 5400, swatch: '#E2BA5E', image: '/images/piece-belt.webp', focusX: 50, focusY: 48, zoom: 2.0 },
    ],
  },
  {
    id: 'look-emerald',
    name: 'Meenakshi Pavilion Look',
    occasion: 'Muhurtham & Temple Ritual',
    sareeId: 'emerald-court',
    image: '/images/emerald-court.webp',
    pieces: [
      { id: 'p-e-saree', role: 'Saree', name: 'Maragatham Court Silk', price: 33400, swatch: '#0D6A44', image: '/images/piece-saree.webp', focusX: 50, focusY: 65, zoom: 1.55 },
      { id: 'p-e-blouse', role: 'Blouse', name: 'Zari Border Silk Blouse', price: 4600, swatch: '#145C3F', image: '/images/piece-blouse.webp', focusX: 49, focusY: 36, zoom: 1.85 },
      { id: 'p-e-choker', role: 'Choker', name: 'Kasumala Kemp Choker', price: 7900, swatch: '#DFB659', image: '/images/piece-choker.webp', focusX: 50, focusY: 26, zoom: 2.2 },
      { id: 'p-e-ear', role: 'Earrings', name: 'Pearl Drop Jhumkas', price: 3600, swatch: '#E6CA82', image: '/images/piece-jhumkas.webp', focusX: 55, focusY: 20, zoom: 2.3 },
      { id: 'p-e-bangle', role: 'Bangles', name: 'Gold Kada Bangle Stack', price: 2400, swatch: '#0F6A47', image: '/images/piece-bangles.webp', focusX: 42, focusY: 54, zoom: 2.0 },
      { id: 'p-e-belt', role: 'Waist Belt', name: 'Zari Filigree Kamarbandh', price: 4900, swatch: '#C99A3B', image: '/images/piece-belt.webp', focusX: 50, focusY: 49, zoom: 2.0 },
    ],
  },
  {
    id: 'look-teal',
    name: 'Kaveri Heritage Look',
    occasion: 'Festive Gathering & Portrait',
    sareeId: 'peacock-teal',
    image: '/images/peacock-teal.webp',
    pieces: [
      { id: 'p-t-saree', role: 'Saree', name: 'Mayura Teal Kanjivaram', price: 31200, swatch: '#0C6F73', image: '/images/piece-saree.webp', focusX: 50, focusY: 64, zoom: 1.55 },
      { id: 'p-t-blouse', role: 'Blouse', name: 'Maggam Silk Blouse', price: 3900, swatch: '#0B4950', image: '/images/piece-blouse.webp', focusX: 50, focusY: 36, zoom: 1.85 },
      { id: 'p-t-choker', role: 'Choker', name: 'Polki Temple Collar', price: 7400, swatch: '#E2BF71', image: '/images/piece-choker.webp', focusX: 50, focusY: 26, zoom: 2.2 },
      { id: 'p-t-ear', role: 'Earrings', name: 'Gold Filigree Jhumkas', price: 2800, swatch: '#C9973A', image: '/images/piece-jhumkas.webp', focusX: 44, focusY: 20, zoom: 2.3 },
      { id: 'p-t-bangle', role: 'Bangles', name: 'Festive Bangle Stack', price: 2600, swatch: '#148A8E', image: '/images/piece-bangles.webp', focusX: 58, focusY: 54, zoom: 2.0 },
      { id: 'p-t-belt', role: 'Waist Belt', name: 'Antique Coin Belt', price: 5100, swatch: '#B98732', image: '/images/piece-belt.webp', focusX: 50, focusY: 49, zoom: 2.0 },
    ],
  },
  {
    id: 'look-bridal',
    name: 'Arakku Bridal Trousseau',
    occasion: 'Grand Bridal Ceremony',
    sareeId: 'kumkum-heirloom',
    image: '/images/kumkum-heirloom.webp',
    pieces: [
      { id: 'p-b-saree', role: 'Saree', name: 'Sindoor Temple Bridal', price: 38700, swatch: '#8C1526', image: '/images/piece-saree.webp', focusX: 50, focusY: 66, zoom: 1.5 },
      { id: 'p-b-blouse', role: 'Blouse', name: 'Maggam Bridal Blouse', price: 6800, swatch: '#6A101E', image: '/images/piece-blouse.webp', focusX: 50, focusY: 36, zoom: 1.85 },
      { id: 'p-b-choker', role: 'Choker', name: 'Nakshatra Temple Haar', price: 9800, swatch: '#E5BF6A', image: '/images/piece-choker.webp', focusX: 50, focusY: 26, zoom: 2.2 },
      { id: 'p-b-ear', role: 'Earrings', name: 'Bridal Bell Jhumkas', price: 4500, swatch: '#D6A94A', image: '/images/piece-jhumkas.webp', focusX: 45, focusY: 20, zoom: 2.3 },
      { id: 'p-b-bangle', role: 'Bangles', name: 'Bridal Gold Stack', price: 3800, swatch: '#8C1B2D', image: '/images/piece-bangles.webp', focusX: 58, focusY: 54, zoom: 2.0 },
      { id: 'p-b-belt', role: 'Waist Belt', name: 'Heirloom Oddiyanam', price: 6900, swatch: '#E4BD69', image: '/images/piece-belt.webp', focusX: 50, focusY: 49, zoom: 2.0 },
    ],
  },
  {
    id: 'look-ivory',
    name: 'Chandana Morning Drape',
    occasion: 'Daytime Puja & Intimate Wedding',
    sareeId: 'kasavu-ivory',
    image: '/images/kasavu-ivory.webp',
    pieces: [
      { id: 'p-i-saree', role: 'Saree', name: 'Chandana Tissue Silk', price: 27600, swatch: '#E8DFCC', image: '/images/piece-saree.webp', focusX: 50, focusY: 66, zoom: 1.55 },
      { id: 'p-i-blouse', role: 'Blouse', name: 'Zari Brocade Blouse', price: 3800, swatch: '#DFD4BC', image: '/images/piece-blouse.webp', focusX: 50, focusY: 36, zoom: 1.85 },
      { id: 'p-i-choker', role: 'Choker', name: 'Kemp Pearl Choker', price: 6400, swatch: '#F0E6CE', image: '/images/piece-choker.webp', focusX: 50, focusY: 26, zoom: 2.2 },
      { id: 'p-i-ear', role: 'Earrings', name: 'Lotus Gold Jhumkas', price: 2900, swatch: '#CFA042', image: '/images/piece-jhumkas.webp', focusX: 55, focusY: 20, zoom: 2.3 },
      { id: 'p-i-bangle', role: 'Bangles', name: 'Antique Gold Kadas', price: 3100, swatch: '#B98732', image: '/images/piece-bangles.webp', focusX: 43, focusY: 54, zoom: 2.0 },
      { id: 'p-i-belt', role: 'Waist Belt', name: 'Temple Gold Waist Belt', price: 3200, swatch: '#D6B672', image: '/images/piece-belt.webp', focusX: 50, focusY: 49, zoom: 2.0 },
    ],
  },
];

export const ALL_SAREES: SilkPalette[] = [
  ...HERO_SILKS,
  {
    id: 'ruby-paithani',
    name: 'Madhuram Ruby Brocade',
    subtitle: 'Hand-spun ruby red with peacock pallu',
    kind: 'Bridal',
    colorFamily: 'Red',
    price: 44200,
    warp: '#981B2C',
    weft: '#610E1A',
    zari: '#E8C26A',
    border: '#490913',
    accent: '#B32437',
    image: '/images/ruby-paithani.webp',
  },
  {
    id: 'saffron-banarasi',
    name: 'Kesari Kadwa Banarasi',
    subtitle: 'Saffron gold woven with floral jaal',
    kind: 'Banarasi',
    colorFamily: 'Marigold',
    price: 28900,
    warp: '#D07A18',
    weft: '#96470C',
    zari: '#F2CC6E',
    border: '#723307',
    accent: '#E28A20',
    image: '/images/saffron-banarasi.webp',
  },
  {
    id: 'lotus-organza',
    name: 'Padma Tissue Organza',
    subtitle: 'Featherlight rose-magenta organza drape',
    kind: 'Organza',
    colorFamily: 'Magenta',
    price: 18500,
    warp: '#B8326E',
    weft: '#7A1C55',
    zari: '#E8C67B',
    border: '#5E1340',
    accent: '#CE4181',
    image: '/images/lotus-organza.webp',
  },
  {
    id: 'forest-soft',
    name: 'Vanam Soft Silk',
    subtitle: 'Supple forest green with zari checks',
    kind: 'Soft Silk',
    colorFamily: 'Green',
    price: 21400,
    warp: '#166343',
    weft: '#0B3E28',
    zari: '#E3BD65',
    border: '#072D1C',
    accent: '#1F7A54',
    image: '/images/forest-soft.webp',
  },
  {
    id: 'amethyst-kanji',
    name: 'Neelambari Plum Silk',
    subtitle: 'Deep twilight violet with gold chakra motifs',
    kind: 'Kanjivaram',
    colorFamily: 'Violet',
    price: 34800,
    warp: '#4D1B6E',
    weft: '#270B3C',
    zari: '#E4BD64',
    border: '#1E082F',
    accent: '#692894',
    image: '/images/amethyst-kanji.webp',
  },
  {
    id: 'lagoon-organza',
    name: 'Neerja Teal Organza',
    subtitle: 'Crisp lagoon teal with fine zari border',
    kind: 'Organza',
    colorFamily: 'Teal',
    price: 17900,
    warp: '#157D82',
    weft: '#0A4B50',
    zari: '#E4BE67',
    border: '#073539',
    accent: '#1E969B',
    image: '/images/lagoon-organza.webp',
  },
  {
    id: 'pearl-banarasi',
    name: 'Moti Ivory Banarasi',
    subtitle: 'Alabaster ivory with antique gold meenakari',
    kind: 'Banarasi',
    colorFamily: 'Ivory',
    price: 32500,
    warp: '#ECE4D3',
    weft: '#C9B182',
    zari: '#D6A640',
    border: '#AC7E28',
    accent: '#D9C08B',
    image: '/images/pearl-banarasi.webp',
  },
  {
    id: 'turmeric-soft',
    name: 'Haridra Festive Silk',
    subtitle: 'Golden turmeric weave with kumkum edge',
    kind: 'Soft Silk',
    colorFamily: 'Gold',
    price: 19800,
    warp: '#C8921F',
    weft: '#8E5B0E',
    zari: '#F4D57F',
    border: '#6C3D0A',
    accent: '#DC9F2A',
    image: '/images/turmeric-soft.webp',
  },
];

export const RACK_GARMENTS: RackGarment[] = [
  { id: 'r1', name: 'Koorai Rani Checks', category: 'Checks', price: 18400, color: '#9E1162', secondaryColor: '#E5BF6A', zari: '#F0CA6E', pattern: 'checks', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Pure Mulberry Silk', weight: '610g', image: '/images/rack-koorai-checks.webp' },
  { id: 'r2', name: 'Madras Gold Checks', category: 'Checks', price: 16900, color: '#146B47', secondaryColor: '#D6A744', zari: '#ECC86E', pattern: 'checks', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Kanjivaram Silk', weight: '580g', image: '/images/rack-madras-checks.webp' },
  { id: 'r3', name: 'Sindoor Bridal Fold', category: 'Bridal', price: 38700, color: '#8C1526', secondaryColor: '#4A0812', zari: '#E8C268', pattern: 'brocade', sizes: ['6.2m Bridal Cut'], fabric: '3-Ply Kanjivaram', weight: '780g', image: '/images/piece-saree.webp' },
  { id: 'r4', name: 'Mayura Temple Drape', category: 'Sarees', price: 31200, color: '#0C6F73', secondaryColor: '#07363B', zari: '#E4BD69', pattern: 'buti', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Handloom Silk', weight: '640g' },
  { id: 'r5', name: 'Jamuni Zari Brocade', category: 'Bridal', price: 36900, color: '#5B1B6E', secondaryColor: '#2E0C3D', zari: '#E9C46C', pattern: 'brocade', sizes: ['6.2m Heirloom Cut'], fabric: 'Banarasi Katan', weight: '720g' },
  { id: 'r6', name: 'Marigold Stripe Silk', category: 'Sarees', price: 24500, color: '#C96D12', secondaryColor: '#7A2F07', zari: '#F1CB6D', pattern: 'stripes', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Soft Kanjivaram', weight: '520g' },
  { id: 'r7', name: 'Chandana Tissue Fold', category: 'Sarees', price: 27600, color: '#E8DEC8', secondaryColor: '#C9AE74', zari: '#D3A23B', pattern: 'stripes', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Silk Tissue', weight: '490g' },
  { id: 'r8', name: 'Kumkum Zari Blouse', category: 'Blouses', price: 4800, color: '#8C1B2D', secondaryColor: '#5B0A16', zari: '#E8C26A', pattern: 'buti', sizes: ['32', '34', '36', '38', '40'], fabric: 'Brocade Raw Silk', weight: '180g', image: '/images/piece-blouse.webp' },
  { id: 'r9', name: 'Maragatham Blouse', category: 'Blouses', price: 4200, color: '#0E5D3C', secondaryColor: '#073B25', zari: '#E4BD69', pattern: 'checks', sizes: ['32', '34', '36', '38', '40'], fabric: 'Kanjivaram Silk', weight: '170g' },
  { id: 'r10', name: 'Plum Kadwa Checks', category: 'Checks', price: 22600, color: '#641A75', secondaryColor: '#E2B75B', zari: '#F0CC70', pattern: 'checks', sizes: ['Free Size', '6.2m + Blouse'], fabric: 'Banarasi Silk', weight: '560g' },
];

export const MOTION_REELS: MotionReel[] = [
  { id: 'reel-1', title: 'Magenta in Light', subtitle: 'How shot silk shifts colour', duration: '0:24', sareeId: 'magenta-shot', image: '/images/mood-bridal-elan.webp', accent: '#9E1162', caption: 'Two threads—magenta warp and violet weft—come alive with every step.' },
  { id: 'reel-2', title: 'Marigold Courtyards', subtitle: 'Festive Radiance edit', duration: '0:19', sareeId: 'marigold-dawn', image: '/images/mood-festive.webp', accent: '#C96D12', caption: 'Light as sunlight, woven for morning pujas and joyful family portraits.' },
  { id: 'reel-3', title: 'Temple Vows', subtitle: 'Bridal Sanctum preview', duration: '0:28', sareeId: 'kumkum-heirloom', image: '/images/mood-wedding.webp', accent: '#8C1526', caption: 'Three-ply pure zari bordered crimson woven over twenty-two loom days.' },
  { id: 'reel-4', title: 'Emerald & Gold', subtitle: 'Korvai border close-up', duration: '0:21', sareeId: 'emerald-court', image: '/images/mood-zari.webp', accent: '#0D6A44', caption: 'Three shuttles interlocked by hand so the border never tears from the body.' },
  { id: 'reel-5', title: 'Peacock Twilight', subtitle: 'Heritage pillar shoot', duration: '0:22', sareeId: 'peacock-teal', image: '/images/mood-kanchipuram.webp', accent: '#0C6F73', caption: 'Antique paisley butis glimmer quietly against deep peacock teal silk.' },
];

export const BRIDAL_LAMPS: BridalLamp[] = [
  { id: 'lamp-1', title: 'Arakku Nischayam Silk', subtitle: 'Kanjivaram · Temple border', price: 38700, sareeId: 'kumkum-heirloom', image: '/images/bridal-lamp-red.webp', silkTone: '#8C1526' },
  { id: 'lamp-2', title: 'Madhuram Ruby Brocade', subtitle: 'Bridal · Peacock pallu', price: 44200, sareeId: 'ruby-paithani', image: '/images/mood-wedding.webp', silkTone: '#9E1162' },
  { id: 'lamp-3', title: 'Maragatham Muhurtham', subtitle: 'Kanjivaram · Korvai gold', price: 33400, sareeId: 'emerald-court', image: '/images/mood-zari.webp', silkTone: '#0D6A44' },
  { id: 'lamp-4', title: 'Mayura Vow Drape', subtitle: 'Handloom · Paisley zari', price: 31200, sareeId: 'peacock-teal', image: '/images/mood-kanchipuram.webp', silkTone: '#0C6F73' },
  { id: 'lamp-5', title: 'Jamuni Reception Silk', subtitle: 'Banarasi · Kadwa brocade', price: 36900, sareeId: 'royal-plum', image: '/images/mood-banarasi.webp', silkTone: '#5B1B6E' },
  { id: 'lamp-6', title: 'Swarna Ivory Tissue', subtitle: 'Pure Tissue · Antique zari', price: 41500, sareeId: 'antique-gold', image: '/images/antique-gold.webp', silkTone: '#B98732' },
  { id: 'lamp-7', title: 'Kesari Haldi Silk', subtitle: 'Soft Silk · Copper edge', price: 24500, sareeId: 'marigold-dawn', image: '/images/mood-festive.webp', silkTone: '#C96D12' },
];

export const LOOM_SILKS: LoomSilkOption[] = [
  { id: 'ls-rani', name: 'Koorai Rani Checks', weave: 'Korvai checks', price: 12400, primary: '#9E1162', secondary: '#4E1A8F', zari: '#E6BF63', pattern: 'checks' },
  { id: 'ls-royal', name: 'Neelambari Indigo', weave: 'Temple twill', price: 11800, primary: '#172E7A', secondary: '#0C1740', zari: '#E5BE67', pattern: 'buti' },
  { id: 'ls-ivory', name: 'Chandana Tissue', weave: 'Pure zari weft', price: 13200, primary: '#EAE0CD', secondary: '#CBB17D', zari: '#D4A43C', pattern: 'stripes' },
  { id: 'ls-kumkum', name: 'Sindoor Crimson', weave: 'Bridal 3-ply', price: 14600, primary: '#8C1526', secondary: '#510914', zari: '#E8C268', pattern: 'brocade' },
  { id: 'ls-marigold', name: 'Marigold Utsav', weave: 'Shot saffron', price: 10900, primary: '#C96D12', secondary: '#8A3309', zari: '#F1CB6E', pattern: 'stripes' },
  { id: 'ls-emerald', name: 'Maragatham Green', weave: 'Gold buti', price: 12900, primary: '#0D6A44', secondary: '#063B25', zari: '#E6C16A', pattern: 'buti' },
  { id: 'ls-teal', name: 'Mayura Peacock', weave: 'Diagonal weave', price: 11900, primary: '#0C6F73', secondary: '#073A40', zari: '#E4BC62', pattern: 'checks' },
  { id: 'ls-plum', name: 'Jamuni Banarasi', weave: 'Floral brocade', price: 13800, primary: '#5B1B6E', secondary: '#2B0A38', zari: '#E7C068', pattern: 'brocade' },
  { id: 'ls-gold', name: 'Swarna Antique', weave: 'Zari tissue', price: 15200, primary: '#AD7B21', secondary: '#6D480E', zari: '#F5D680', pattern: 'stripes' },
];

export const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
