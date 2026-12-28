import React, { useCallback, useEffect, useState } from 'react';
import { BRAND } from '../data/brand';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import ArchCurtain from './ArchCurtain';

/**
 * Six Moods powered by Claude's width-preserving dual-spring ArchCurtain.
 * Each curtain keeps constant fabric arc-length (tighter, deeper gathers as it parts)
 * and trails the bottom hem smoothly behind the pinned rod.
 */
export const SixMoodsSection: React.FC = () => {
  const { moods: MOOD_ARCHES } = useStore();
  const [openIdx, setOpenIdx] = useState(3); // Festive Radiance open initially
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || MOOD_ARCHES.length === 0) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const t = window.setInterval(() => {
      setOpenIdx((i) => (i + 1) % MOOD_ARCHES.length);
    }, 5200);
    return () => clearInterval(t);
  }, [paused, MOOD_ARCHES.length]);

  const jumpTo = useCallback((targetId: string) => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  if (MOOD_ARCHES.length === 0) return null;

  return (
    <section
      id="moods"
      className="moods"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-labelledby="moods-heading"
    >
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">
            The {BRAND.shortName} archive
          </span>
          <h2 id="moods-heading" className="sec-title">
            Six moods. <span className="text-shine">Timeless drapes.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Six temple windows, six handloom silks. Draw a curtain aside to reveal the drape inside.
        </p>
      </div>

      <div className="moods__row moods__row--curtains">
        {MOOD_ARCHES.map((mood, idx) => {
          const isOpen = idx === openIdx;
          return (
            <div
              key={mood.id}
              className={`arch-slot ${isOpen ? 'is-open' : ''}`}
              onMouseEnter={() => {
                setPaused(true);
                setOpenIdx(idx);
              }}
            >
              <div className="arch-slot__stage">
                <ArchCurtain
                  silk={{
                    warp: mood.warp,
                    weft: mood.weft,
                    border: mood.border,
                    zari: mood.zari,
                  }}
                  open={isOpen ? 1 : 0}
                  label={`${mood.label} — ${mood.caption}`}
                  onClick={() => {
                    setPaused(true);
                    setOpenIdx(idx);
                  }}
                >
                  <img
                    src={mood.image}
                    alt={mood.label}
                    className="arch-slot__photo"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="arch-slot__scrim" aria-hidden="true" />
                </ArchCurtain>

                <div className={`arch-slot__cta ${isOpen ? 'is-visible' : ''}`}>
                  <p>{mood.caption}</p>
                  <PillButton
                    label="Step inside"
                    variant="light"
                    icon="arrow"
                    asyncDelayMs={100}
                    onAction={() => jumpTo(mood.targetSection)}
                  />
                </div>
              </div>
              <div className={`arch__label ${isOpen ? 'is-active' : ''}`}>{mood.label}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
