import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useSwipe } from '../lib/useSwipe';
import { useStore } from '../store/StoreContext';
import { PillButton } from './ActionButton';
import { SilkPortrait } from './SilkPortrait';

/**
 * Silk, in Motion (Pseudocode #15):
 * Upright editorial reel cards drifting calmly with Ken Burns GPU transforms.
 * Tapping any card opens a full-screen story viewer with progress bars,
 * side tap navigation, hold/button pause, Escape key close, and direct Add to bag.
 */
export const SilkInMotionSection: React.FC = () => {
  const { sarees: ALL_SAREES, reels: MOTION_REELS, addToBag } = useStore();
  const [centerIdx, setCenterIdx] = useState(2);
  const [storyIdx, setStoryIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);

  // Story viewer progress timer
  useEffect(() => {
    if (storyIdx === null || paused || MOTION_REELS.length === 0) return;
    setProgress(0);
    const start = performance.now();
    const duration = 5000;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setStoryIdx((idx) => (idx === null ? null : (idx + 1) % MOTION_REELS.length));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [storyIdx, paused, MOTION_REELS.length]);

  // Keyboard Escape & Arrow support
  useEffect(() => {
    if (storyIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryIdx(null);
      if (e.key === 'ArrowRight') setStoryIdx((i) => (i === null ? null : (i + 1) % MOTION_REELS.length));
      if (e.key === 'ArrowLeft')
        setStoryIdx((i) => (i === null ? null : (i - 1 + MOTION_REELS.length) % MOTION_REELS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [storyIdx, MOTION_REELS.length]);

  const storySwipe = useSwipe({
    onSwipeLeft: () =>
      setStoryIdx((i) => (i === null ? null : (i + 1) % Math.max(1, MOTION_REELS.length))),
    onSwipeRight: () =>
      setStoryIdx((i) =>
        i === null ? null : (i - 1 + Math.max(1, MOTION_REELS.length)) % Math.max(1, MOTION_REELS.length)
      ),
    onSwipeDown: () => setStoryIdx(null),
  });

  if (MOTION_REELS.length === 0) return null;

  const activeStory = storyIdx !== null ? MOTION_REELS[storyIdx] : null;
  const linkedSaree = activeStory
    ? ALL_SAREES.find((s) => s.id === activeStory.sareeId) || ALL_SAREES[0]
    : null;

  return (
    <section id="reels" className="reels" aria-labelledby="reels-heading">
      <div className="sec-head sec-head--split">
        <div>
          <span className="eyebrow">The Muse Reels</span>
          <h2 id="reels-heading" className="sec-title">
            Silk, <span className="text-shine">in motion.</span>
          </h2>
        </div>
        <p className="sec-aside">
          Five drapes captured as they move. Tap any film card to open the full story and shop the saree directly.
        </p>
      </div>

      <div className="reels__strip">
        {MOTION_REELS.map((reel, idx) => {
          const offset = idx - centerIdx;
          const isCenter = offset === 0;
          const saree = ALL_SAREES.find((s) => s.id === reel.sareeId) || ALL_SAREES[0];

          return (
            <button
              key={reel.id}
              type="button"
              className={`reel-card squircle ${isCenter ? 'is-center' : ''}`}
              onClick={() => {
                setCenterIdx(idx);
                setPaused(false);
                setStoryIdx(idx);
              }}
              aria-label={`Play reel ${reel.title}`}
            >
              <div className="reel-card__media">
                <div className={isCenter ? 'reel-card__kenburns' : ''}>
                  <SilkPortrait silk={{ ...saree, image: reel.image || saree.image }} size="arch" fit="cover" />
                </div>
                <span className="reel-card__scrim" aria-hidden="true" />
              </div>

              <span className="reel-card__play" aria-hidden="true">
                <Play size={18} fill="currentColor" />
              </span>

              <div className="reel-card__meta">
                <span className="reel-card__dur">{reel.duration}</span>
                <strong>{reel.title}</strong>
                <span>{reel.subtitle}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full-screen Story Viewer */}
      {activeStory && linkedSaree && (
        <div
          className="story-backdrop"
          onClick={() => setStoryIdx(null)}
          role="dialog"
          aria-label={activeStory.title}
        >
          <div className="story-frame squircle" onClick={(e) => e.stopPropagation()}>
            {/* Top progress bars */}
            <div className="story-bars" aria-hidden="true">
              {MOTION_REELS.map((r, i) => (
                <div key={r.id} className="story-bar">
                  <span
                    style={{
                      transform: `scaleX(${
                        i < (storyIdx ?? 0) ? 1 : i === storyIdx ? progress : 0
                      })`,
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="story-top">
              <div>
                <strong>{activeStory.title}</strong>
                <span>{activeStory.subtitle}</span>
              </div>
              <div className="story-top__btns">
                <button
                  type="button"
                  className="story-icon-btn"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume story' : 'Pause story'}
                >
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button
                  type="button"
                  className="story-icon-btn"
                  onClick={() => setStoryIdx(null)}
                  aria-label="Close story viewer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              className="story-visual"
              style={{ touchAction: 'none' }}
              onMouseDown={() => setPaused(true)}
              onMouseUp={() => setPaused(false)}
              {...storySwipe}
            >
              <SilkPortrait silk={{ ...linkedSaree, image: activeStory.image || linkedSaree.image }} size="arch" fit="cover" />
              <div className="story-tap-zones">
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={() =>
                    setStoryIdx((i) =>
                      i === null ? null : (i - 1 + MOTION_REELS.length) % MOTION_REELS.length
                    )
                  }
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  aria-label="Next story"
                  onClick={() =>
                    setStoryIdx((i) => (i === null ? null : (i + 1) % MOTION_REELS.length))
                  }
                >
                  <ChevronRight size={22} />
                </button>
              </div>
            </div>

            <div className="story-foot">
              <p>{activeStory.caption}</p>
              <div className="story-shop">
                <div>
                  <strong>{linkedSaree.name}</strong>
                  <span>{formatINR(linkedSaree.price)}</span>
                </div>
                <PillButton
                  label="Add to bag"
                  doneLabel="Added"
                  variant="light"
                  icon="plus"
                  onAction={() =>
                    addToBag({
                      id: linkedSaree.id,
                      name: linkedSaree.name,
                      subtitle: linkedSaree.subtitle,
                      price: linkedSaree.price,
                      image: linkedSaree.image,
                      swatch: linkedSaree.warp,
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
