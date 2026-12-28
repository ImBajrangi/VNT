import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Play, RotateCcw, ShoppingBag } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../store/StoreContext';

const ZARI = '#e4c372';
const PARTS = ['body', 'pallu', 'border'] as const;
const ROWS = 36;
const RH = 20;
const CW = 520;
const CH = ROWS * RH;
const FELL = 470;

function diamond(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.7, y);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.7, y);
  c.fill();
}

function paisley(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(4, -18);
  c.bezierCurveTo(-4, -8, -16, -2, -12, 9);
  c.bezierCurveTo(-8, 20, 14, 18, 12, 2);
  c.bezierCurveTo(11, -8, 2, -8, 4, -18);
  c.stroke();
  for (let i = 0; i < 6; i++) {
    diamond(c, Math.cos(i * 1.05) * 6, 4 + Math.sin(i * 1.05) * 6, 2.5);
  }
  diamond(c, 0, 4, 4);
  c.restore();
}

function flower(c: CanvasRenderingContext2D, x: number, y: number) {
  for (let i = 0; i < 8; i++) {
    diamond(c, x + Math.cos(i * 0.785) * 8, y + Math.sin(i * 0.785) * 8, 3.6);
  }
  diamond(c, x, y, 5);
}

/**
 * Interactive Handloom ("Three silks, one weave") with real shed-opening warp threads,
 * counter-moving heddle shafts, beater reed, trailing weft boat shuttle, paisley &
 * stepped temple-border cloth synthesis, PNG export, and 10%-off bag integration.
 */
export const TheLoomSection: React.FC = () => {
  const { addToBag, loomSilks } = useStore();
  const SILKS = useMemo<[string, string, string, number][]>(
    () =>
      loomSilks.length > 0
        ? loomSilks.map((s) => [s.name, s.primary, s.secondary, s.price])
        : [['Silk', '#84222b', '#4c1018', 0]],
    [loomSilks]
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clothRef = useRef<HTMLCanvasElement | null>(null);

  const [picks, setPicks] = useState<number[]>([0, 3, 8]); // Start with a rich preview weave ready to throw
  const [rows, setRows] = useState<number>(8);
  const [autoWeaving, setAutoWeaving] = useState(false);
  const [adding, setAdding] = useState(false);

  const stateRef = useRef({
    picks: [0, 3, 8],
    rows: 8,
    t: 1,
    start: 0,
    auto: false,
    busy: false,
    raf: 0,
    timer: 0,
  });

  const getColour = useCallback(
    (part: (typeof PARTS)[number], list = stateRef.current.picks) => {
      const rawIdx = list[PARTS.indexOf(part)] ?? list[0] ?? 0;
      return SILKS[rawIdx % SILKS.length] || SILKS[0];
    },
    [SILKS]
  );

  const paintCloth = useCallback(
    (list: number[]) => {
      let cloth = clothRef.current;
      if (!cloth) {
        cloth = document.createElement('canvas');
        cloth.width = CW;
        cloth.height = CH;
        clothRef.current = cloth;
      }
      const c = cloth.getContext('2d');
      if (!c) return;
      c.clearRect(0, 0, CW, CH);

      const body = getColour('body', list);
      const pallu = getColour('pallu', list);
      const edge = getColour('border', list);
      const palluH = 12 * RH; // pallu woven last so it sits on top

      const shade = (s: [string, string, string, number], y: number, h: number) => {
        const gr = c.createLinearGradient(0, 0, CW, 0);
        [0, 0.25, 0.5, 0.75, 1].forEach((p, i) => gr.addColorStop(p, s[i % 2 ? 2 : 1]));
        c.fillStyle = gr;
        c.fillRect(0, y, CW, h);
      };

      shade(pallu, 0, palluH);
      shade(body, palluH, CH - palluH);
      c.fillStyle = c.strokeStyle = ZARI;

      for (let y = palluH + 40, r = 0; y < CH - 20; y += 62, r++) {
        for (let x = 118 + (r % 2) * 36; x < CW - 100; x += 72) {
          if (r % 4 < 2) flower(c, x, y);
          else paisley(c, x, y, 0.8);
        }
      }
      [12, 24, 196, 222].forEach((y) => c.fillRect(0, y, CW, y % 24 ? 3 : 6));
      for (let x = 0; x < CW; x += 20) {
        for (let i = 0; i < 4; i++) {
          c.fillRect(x + i * 2.5, 36 + i * 6, 20 - i * 5, 6);
          c.fillRect(x + i * 2.5, 186 - i * 6, 20 - i * 5, 6);
        }
      }
      for (let x = 40; x < CW; x += 74) paisley(c, x, 112, 1.6);

      for (const side of [0, 1]) {
        c.save();
        if (side) {
          c.translate(CW, 0);
          c.scale(-1, 1);
        }
        c.fillStyle = edge[1];
        c.fillRect(0, 0, 76, CH);
        c.fillStyle = c.strokeStyle = ZARI;
        c.fillRect(6, 0, 4, CH);
        c.fillRect(58, 0, 3, CH);
        for (let y = 0; y < CH; y += 20) {
          for (let i = 0; i < 4; i++) c.fillRect(61 + i * 5, y + i * 2.5, 5, 20 - i * 5);
        }
        for (let y = 24; y < CH; y += 48) flower(c, 34, y);
        c.restore();
      }

      for (let y = 0; y < CH; y += 3) {
        c.fillStyle = 'rgba(0,0,0,.13)';
        c.fillRect(0, y, CW, 1);
      }
      for (let x = 0; x < CW; x += 3) {
        c.fillStyle = 'rgba(255,240,220,.07)';
        c.fillRect(x, 0, 1, CH);
      }
    },
    [getColour]
  );

  const drawLoom = useCallback(() => {
    const cv = canvasRef.current;
    const g = cv?.getContext('2d');
    const cloth = clothRef.current;
    if (!cv || !g || !cloth) return;

    const st = stateRef.current;
    const t = st.t;
    const rCount = st.rows;
    g.clearRect(0, 0, 720, 820);

    const wood = (x: number, y: number, w: number, h: number) => {
      const gr = g.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, '#b98552');
      gr.addColorStop(0.35, '#8a5a30');
      gr.addColorStop(1, '#3f2412');
      g.save();
      g.shadowColor = 'rgba(50,25,10,.3)';
      g.shadowBlur = 14;
      g.shadowOffsetY = 8;
      g.fillStyle = gr;
      g.beginPath();
      g.roundRect(x, y, w, h, h / 3);
      g.fill();
      g.restore();
    };

    const fly = Math.min(1, Math.max(0, (t - 0.12) / 0.55));
    const beat = t > 0.68 && t < 1 ? Math.sin(((t - 0.68) / 0.32) * Math.PI) : 0;
    const open = Math.sin(Math.min(1, t / 0.75) * Math.PI);
    const reedY = 250 + beat * (FELL - 290);
    const warp = getColour('body', st.picks);

    wood(34, 80, 22, 700);
    wood(664, 80, 22, 700);
    wood(70, 40, 580, 42);

    for (let i = 0; i <= 74; i++) {
      const up = (i + rCount) % 2;
      const x0 = 130 + i * 6.22;
      const x1 = 100 + i * 7.03;
      const lift = (up ? -18 : 18) * open;
      g.strokeStyle = i < 11 || i > 63 ? ZARI : warp[up ? 1 : 2];
      g.lineWidth = up ? 2.2 : 1.6;
      g.beginPath();
      g.moveTo(x0, 82);
      g.lineTo((x0 + x1) / 2, 250 + lift);
      g.lineTo(x1, FELL);
      g.stroke();
    }

    [0, 1].forEach((k) => {
      const y = 150 + k * 34 + ((k + rCount) % 2 ? -14 : 14) * open;
      wood(84, y, 552, 14);
    });

    const h = rCount * RH;
    if (h > 0) {
      g.save();
      g.shadowColor = 'rgba(40,10,10,.25)';
      g.shadowBlur = 24;
      g.shadowOffsetY = 10;
      const show = Math.min(h, 820 - FELL);
      g.drawImage(cloth, 0, CH - h, CW, show, 100, FELL, CW, show);
      g.restore();
    }

    g.strokeStyle = '#6c4423';
    g.lineWidth = 1.5;
    for (let x = 96; x <= 624; x += 8) {
      g.beginPath();
      g.moveTo(x, reedY);
      g.lineTo(x, reedY + 34);
      g.stroke();
    }
    wood(78, reedY - 14, 564, 18);
    wood(78, reedY + 30, 564, 18);

    const ltr = rCount % 2 === 0;
    const x = ltr ? 70 + fly * 580 : 650 - fly * 580;
    const y = FELL - 32;
    if (fly > 0 && t < 0.72) {
      g.strokeStyle = getColour(rCount >= 24 ? 'pallu' : 'body', st.picks)[1];
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(ltr ? 100 : 620, FELL - 8);
      g.quadraticCurveTo(360, FELL - 2, x, y);
      g.stroke();
    }

    g.save();
    g.translate(x, y);
    g.shadowColor = 'rgba(0,0,0,.35)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 6;
    g.fillStyle = '#7a4a24';
    g.beginPath();
    g.moveTo(-58, 0);
    g.quadraticCurveTo(0, -26, 58, 0);
    g.quadraticCurveTo(0, 26, -58, 0);
    g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = warp[2];
    g.beginPath();
    g.roundRect(-24, -7, 48, 14, 7);
    g.fill();
    g.fillStyle = ZARI;
    for (let i = -18; i < 20; i += 7) g.fillRect(i, -7, 2, 14);
    g.restore();

    wood(60, FELL - 14, 600, 20);
  }, [getColour]);

  useEffect(() => {
    paintCloth(stateRef.current.picks);
    drawLoom();
    return () => {
      cancelAnimationFrame(stateRef.current.raf);
      window.clearTimeout(stateRef.current.timer);
    };
  }, [paintCloth, drawLoom]);

  const shoot = useCallback(() => {
    const st = stateRef.current;
    if (st.busy || st.picks.length < 3 || st.rows >= ROWS) return;
    st.busy = true;
    st.start = performance.now();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = still ? 1 : st.auto ? 220 : 660;

    const step = (now: number) => {
      if (!st.busy) return;
      st.t = Math.min(1, Math.max(0, (now - st.start) / dur));
      drawLoom();
      if (st.t < 1) {
        st.raf = requestAnimationFrame(step);
        return;
      }
      st.busy = false;
      st.rows += 1;
      st.t = 1;
      navigator.vibrate?.(8);
      setRows(st.rows);
      drawLoom();
      if (st.rows >= ROWS) {
        st.auto = false;
        setAutoWeaving(false);
        return;
      }
      if (st.auto) {
        st.timer = window.setTimeout(shoot, 26);
      }
    };
    st.raf = requestAnimationFrame(step);
  }, [drawLoom]);

  const resetLoom = (clearPicks: boolean) => {
    const st = stateRef.current;
    cancelAnimationFrame(st.raf);
    window.clearTimeout(st.timer);
    st.busy = false;
    st.auto = false;
    st.rows = 0;
    st.t = 1;
    if (clearPicks) {
      st.picks = [];
      setPicks([]);
    }
    setRows(0);
    setAutoWeaving(false);
    paintCloth(st.picks);
    drawLoom();
  };

  const handlePickSilk = (silkIdx: number) => {
    const st = stateRef.current;
    const next = st.picks.length === 3 ? [silkIdx] : [...st.picks, silkIdx];
    st.picks = next;
    setPicks(next);
    cancelAnimationFrame(st.raf);
    window.clearTimeout(st.timer);
    st.busy = false;
    st.auto = false;
    st.rows = next.length === 3 ? 6 : 0;
    st.t = 1;
    setRows(st.rows);
    setAutoWeaving(false);
    paintCloth(next);
    drawLoom();
  };

  const handleSave = () => {
    const cloth = clothRef.current;
    if (!cloth) return;
    const a = document.createElement('a');
    a.download = 'vnt-custom-saree.png';
    a.href = cloth.toDataURL('image/png');
    a.click();
  };

  const handleAddCustom = async () => {
    if (picks.length < 3 || adding) return;
    setAdding(true);
    try {
      const full = picks.reduce((sum, i) => sum + (SILKS[i % SILKS.length]?.[3] || 0), 0);
      const discounted = Math.round(full * 0.9);
      const names = picks.map((i) => SILKS[i % SILKS.length]?.[0] || '');
      let loomPreview: string | undefined;
      try {
        loomPreview = clothRef.current?.toDataURL('image/webp', 0.8);
      } catch {
        loomPreview = undefined;
      }
      addToBag({
        id: `loom-${picks.join('-')}`,
        name: 'Custom Handloom Saree',
        subtitle: `Body: ${names[0]} · Pallu: ${names[1]} · Border: ${names[2]}`,
        price: discounted,
        originalPrice: full,
        image: loomPreview,
        swatch: SILKS[picks[0] % SILKS.length]?.[1] || '#84222b',
        tag: 'CUSTOM WEAVE · 10% OFF',
      });
      await new Promise((r) => window.setTimeout(r, 260));
    } finally {
      setAdding(false);
    }
  };

  if (loomSilks.length === 0) return null;

  const fullPrice = picks.reduce((a, i) => a + (SILKS[i % SILKS.length]?.[3] || 0), 0);
  const salePrice = Math.round(fullPrice * 0.9);
  const isComplete = rows >= ROWS;

  return (
    <section id="the-loom" className="loom" aria-labelledby="loom-heading">
      <div className="loom__layout loom__layout--canvas">
        <div className="loom__controls">
          <span className="eyebrow">Weave your own</span>
          <h2 id="loom-heading" className="sec-title">
            Three silks, <span className="text-shine">one weave.</span>
          </h2>
          <p className="loom__desc" aria-live="polite">
            {picks.length < 3
              ? `Pick a silk for the ${PARTS[picks.length]}. Tap the loom or press Throw shuttle to weave row by row.`
              : isComplete
                ? 'Your heirloom saree is woven — save your design or add all three silks at 10% off.'
                : `${rows} of ${ROWS} throws woven. Keep throwing or tap Weave all.`}
          </p>

          <div className="loom__swatches" role="group" aria-label="Select three silks">
            {SILKS.map((s, i) => {
              const positions = picks
                .map((p, k) => (p === i ? k + 1 : null))
                .filter((x): x is number => x !== null);
              return (
                <button
                  key={s[0]}
                  type="button"
                  className={`loom__swatch ${positions.length ? 'is-picked' : ''}`}
                  style={{
                    background: `repeating-linear-gradient(45deg, ${s[1]} 0 8px, ${s[2]} 8px 16px)`,
                    borderColor: ZARI,
                  }}
                  title={s[0]}
                  aria-label={`${s[0]} (${formatINR(s[3])})`}
                  aria-pressed={positions.length > 0}
                  onClick={() => handlePickSilk(i)}
                >
                  {positions.length > 0 && (
                    <span className="loom__swatch-badge">{positions.join('·')}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="loom__part-tags">
            {PARTS.map((part, k) => (
              <div key={part} className="loom__part-chip">
                <span className="loom__part-role">{part}</span>
                <strong>{picks[k] !== undefined ? SILKS[picks[k] % SILKS.length]?.[0] : '—'}</strong>
              </div>
            ))}
          </div>

          {picks.length > 0 && (
            <div className="loom__price-row">
              <strong>{formatINR(salePrice)}</strong>
              <s>{formatINR(fullPrice)}</s>
              <span className="badge-save">10% bundle off</span>
            </div>
          )}

          <progress className="loom__progress" max={ROWS} value={rows} aria-label="Weaving progress" />

          <div className="loom__btn-grid">
            <button
              type="button"
              className="pill-btn pill-btn--primary squircle"
              disabled={picks.length < 3 || isComplete}
              onClick={() => {
                stateRef.current.auto = false;
                setAutoWeaving(false);
                shoot();
              }}
            >
              <span className="pill-btn__label">Throw shuttle</span>
            </button>

            <button
              type="button"
              className="chip squircle"
              disabled={picks.length < 3 || isComplete || autoWeaving}
              onClick={() => {
                stateRef.current.auto = true;
                setAutoWeaving(true);
                shoot();
              }}
            >
              <Play size={14} style={{ marginRight: 6 }} />
              {autoWeaving ? 'Weaving…' : 'Weave all'}
            </button>

            <button type="button" className="chip squircle" onClick={() => resetLoom(true)}>
              <RotateCcw size={14} style={{ marginRight: 6 }} />
              Start again
            </button>

            <button
              type="button"
              className="chip squircle"
              disabled={!isComplete}
              onClick={handleSave}
            >
              <Download size={14} style={{ marginRight: 6 }} />
              Save design
            </button>
          </div>

          {picks.length === 3 && (
            <button
              type="button"
              className="pill-btn pill-btn--dark pill-btn--full squircle"
              style={{ marginTop: 12 }}
              disabled={adding}
              aria-busy={adding}
              onClick={handleAddCustom}
            >
              <span className="pill-btn__label">
                {adding ? 'Adding custom weave…' : `Add custom weave to bag · ${formatINR(salePrice)}`}
              </span>
              <span className="pill-btn__circle" aria-hidden="true">
                {adding ? <Loader2 size={14} className="spin" /> : <ShoppingBag size={14} />}
              </span>
            </button>
          )}
        </div>

        <div className="loom__canvas-wrap">
          <canvas
            ref={canvasRef}
            width={720}
            height={820}
            className="loom__canvas"
            aria-label="Interactive wooden handloom. Tap to throw the shuttle."
            onClick={() => {
              stateRef.current.auto = false;
              setAutoWeaving(false);
              shoot();
            }}
          />
        </div>
      </div>
    </section>
  );
};
