import React, { useEffect, useState } from 'react';
import { BRAND } from '../data/brand';

interface LogoOpeningProps {
  onComplete: () => void;
}

/**
 * Opening sequence using the real VNT Heritage Crest & woven Crimson Silk Border WebP:
 * 1. Ivory silk canvas reveals the ornate burgundy-and-gold VNT crest (`logo-crest.webp`).
 * 2. Crimson VNT-bordered silk (`silk-border-vnt.webp`) sweeps down behind the crest.
 * 3. Drape lifts smoothly away revealing the finished live Hero.
 * Offers instant Skip and respects prefers-reduced-motion.
 */
export const LogoOpening: React.FC<LogoOpeningProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'crest' | 'silk' | 'reveal' | 'done'>('crest');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => setPhase('silk'), 950);
    const t2 = window.setTimeout(() => setPhase('reveal'), 1950);
    const t3 = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    setPhase('done');
    onComplete();
  };

  return (
    <div
      className={`opening opening--${phase}`}
      role="status"
      aria-label={`Opening ${BRAND.name}`}
    >
      {/* Real woven Crimson VNT silk falling curtain */}
      <div className="opening__silk-wrap" aria-hidden="true">
        <img
          src="/images/silk-border-vnt.webp"
          alt=""
          className="opening__silk-photo"
          decoding="async"
        />
        <div className="opening__silk-shade" />
      </div>

      {/* Real ornate VNT Heritage Crest WebP */}
      <div className="opening__center">
        <img
          src="/images/logo-crest.webp"
          alt={`${BRAND.name} heritage crest, established ${BRAND.estd}`}
          className="opening__crest-img"
        />
        <div className="opening__wordmark">{BRAND.name.toUpperCase()}</div>
      </div>

      <button
        type="button"
        className="opening__skip"
        onClick={handleSkip}
        aria-label="Skip opening animation"
      >
        Skip
      </button>
    </div>
  );
};
