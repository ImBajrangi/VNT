/**
 * Pure TypeScript schema & formatting helpers.
 * ZERO hardcoded catalog data lives here — 100% of sarees, rack items,
 * moods, looks, reels, bridal lamps, and loom silks are loaded live from Supabase.
 */

export type SareeKind = 'Kanjivaram' | 'Banarasi' | 'Tissue' | 'Soft Silk' | 'Organza' | 'Bridal';
export type SareeColorFamily = 'Magenta' | 'Green' | 'Red' | 'Gold' | 'Teal' | 'Violet' | 'Ivory' | 'Marigold';

export interface SilkPalette {
  id: string;
  name: string;
  subtitle: string;
  kind: SareeKind;
  colorFamily: SareeColorFamily;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  visible?: boolean;
  inHero?: boolean;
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
  compareAtPrice?: number;
  stock?: number;
  visible?: boolean;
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

export const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
