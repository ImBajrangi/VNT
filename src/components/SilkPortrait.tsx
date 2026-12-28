import React, { useState } from 'react';

export interface SilkPortraitData {
  id: string;
  name: string;
  warp: string;
  weft: string;
  border: string;
  zari: string;
  image?: string;
}

interface SilkPortraitProps {
  silk: SilkPortraitData;
  size?: 'hero' | 'arch' | 'card' | 'bridal' | 'thumb';
  fit?: 'contain' | 'cover';
  priority?: boolean;
  className?: string;
}

/**
 * Renders the real editorial WebP photograph (alpha cutout using object-fit: contain
 * for full-length head-to-sandal alignment, or cover for environmental arch/bridal scenes).
 * Falls back cleanly to a subtle woven silk swatch only if an image URL fails to load.
 */
export const SilkPortrait: React.FC<SilkPortraitProps> = ({
  silk,
  size = 'card',
  fit,
  priority = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedFit = fit || (size === 'arch' || size === 'bridal' ? 'cover' : 'contain');

  if (!silk.image || imgFailed) {
    return (
      <div
        className={`silk-portrait silk-portrait--${size} ${className}`}
        style={{
          background: `linear-gradient(155deg, ${silk.warp}, ${silk.weft} 70%, ${silk.border})`,
        }}
        role="img"
        aria-label={silk.name}
      />
    );
  }

  return (
    <div className={`silk-portrait silk-portrait--${size} silk-portrait--${resolvedFit} ${className}`}>
      <img
        src={silk.image}
        alt={silk.name}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`silk-portrait__photo silk-portrait__photo--${resolvedFit}`}
        onError={() => setImgFailed(true)}
      />
    </div>
  );
};
