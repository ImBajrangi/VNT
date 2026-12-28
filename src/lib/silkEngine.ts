/**
 * Shared two-thread shot-silk + metallic zari renderer.
 * Every living cloth surface (Hero, Moods curtains, Endless Saree, Loom, Footer)
 * uses the same lighting law so the entire house shares one lamp.
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

export function shadeRgb(c: RGB, factor: number): RGB {
  return {
    r: Math.max(0, Math.min(255, Math.round(c.r * factor))),
    g: Math.max(0, Math.min(255, Math.round(c.g * factor))),
    b: Math.max(0, Math.min(255, Math.round(c.b * factor))),
  };
}

export function rgbString(c: RGB, alpha = 1): string {
  return alpha < 1 ? `rgba(${c.r},${c.g},${c.b},${alpha})` : `rgb(${c.r},${c.g},${c.b})`;
}

/**
 * Draw subtle woven warp/weft grain pattern onto a small cached offscreen tile
 * so main frames stay well under 6ms even on budget Android phones.
 */
const weaveTileCache = new Map<string, HTMLCanvasElement>();

export function getWeaveTile(warpHex: string, weftHex: string, zariHex: string): HTMLCanvasElement {
  const key = `${warpHex}|${weftHex}|${zariHex}`;
  const cached = weaveTileCache.get(key);
  if (cached) return cached;

  const tile = document.createElement('canvas');
  tile.width = 24;
  tile.height = 24;
  const ctx = tile.getContext('2d');
  if (!ctx) return tile;

  const warp = hexToRgb(warpHex);
  const weft = hexToRgb(weftHex);
  const zari = hexToRgb(zariHex);

  ctx.fillStyle = rgbString(warp);
  ctx.fillRect(0, 0, 24, 24);

  // Interlaced diagonal twill / shot-silk micro-threads
  for (let y = 0; y < 24; y += 2) {
    ctx.fillStyle = rgbString(weft, y % 4 === 0 ? 0.34 : 0.16);
    ctx.fillRect(0, y, 24, 1);
  }
  for (let x = 0; x < 24; x += 3) {
    ctx.fillStyle = rgbString(warp, 0.25);
    ctx.fillRect(x, 0, 1, 24);
  }
  // Faint gold glint specks
  ctx.fillStyle = rgbString(zari, 0.10);
  ctx.fillRect(4, 6, 1, 1);
  ctx.fillRect(16, 18, 1, 1);
  ctx.fillRect(11, 2, 1, 1);

  weaveTileCache.set(key, tile);
  return tile;
}

/**
 * Draw a shimmering vertical hanging silk drape with realistic gathered folds,
 * shot-silk colour shifting between warp (crest) and weft (valley),
 * scattered zari buti motifs, and a stepped temple zari border along the hem.
 */
export interface HangingSilkOptions {
  warp: string;
  weft: string;
  border: string;
  zari: string;
  time: number;
  pointerX: number; // 0..1
  pointerY: number; // 0..1
  foldCount?: number;
  drawBorder?: boolean;
  drawMotifs?: boolean;
  motifRows?: number;
  seedOffset?: number;
}

export function drawHangingSilk(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: HangingSilkOptions
): void {
  const {
    warp: warpHex,
    weft: weftHex,
    border: borderHex,
    zari: zariHex,
    time,
    pointerX,
    pointerY,
    foldCount = 7,
    drawBorder = true,
    drawMotifs = true,
    motifRows = 3,
    seedOffset = 0,
  } = opts;

  const warp = hexToRgb(warpHex);
  const weft = hexToRgb(weftHex);
  const border = hexToRgb(borderHex);
  const zari = hexToRgb(zariHex);
  const borderTop = drawBorder ? h * 0.82 : h + 10;

  // Smooth continuous silk fold gradient (ZERO vertical bar steps!)
  const stops = 64;
  const bodyGrad = ctx.createLinearGradient(0, 0, w, 0);
  const borderGrad = drawBorder ? ctx.createLinearGradient(0, 0, w, 0) : null;

  for (let i = 0; i <= stops; i++) {
    const u = i / stops;
    const distP = u - pointerX;
    const pointerPush = Math.exp(-(distP * distP) * 18) * (pointerY - 0.5) * 0.65;

    const phase =
      u * Math.PI * 2 * foldCount +
      Math.sin(time * 0.72 + u * 5.2 + seedOffset) * 0.34 +
      pointerPush * 1.4;
    const slope = Math.cos(phase);
    const height = (Math.sin(phase) + 1) * 0.5;

    const shotMix = Math.max(0, Math.min(1, 0.14 + (1 - height) * 0.66 + Math.max(0, -slope) * 0.2));
    const base = mixRgb(warp, weft, shotMix);
    const sheen = Math.pow(Math.max(0, slope * 0.65 + 0.35), 3.6) * 0.34;
    const shadow = 0.62 + height * 0.36 + Math.max(0, slope) * 0.14;
    const lit = mixRgb(shadeRgb(base, shadow), zari, sheen * 0.18);
    bodyGrad.addColorStop(u, rgbString(lit));

    if (borderGrad) {
      const bColor = shadeRgb(border, 0.70 + height * 0.38 + sheen * 0.22);
      borderGrad.addColorStop(u, rgbString(bColor));
    }
  }

  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, w, borderTop);

  if (drawBorder && borderGrad) {
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, borderTop, w, h - borderTop);

    // Smooth stepped Kanjivaram temple sawtooth border
    const teeth = Math.max(24, Math.round(w / 34));
    const toothW = w / teeth;
    ctx.fillStyle = rgbString(zari, 0.9);
    ctx.beginPath();
    ctx.moveTo(0, borderTop + 2);
    for (let i = 0; i < teeth; i++) {
      const x0 = i * toothW;
      ctx.lineTo(x0 + toothW * 0.5, borderTop - Math.max(12, h * 0.036));
      ctx.lineTo(x0 + toothW, borderTop + 2);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(0, borderTop + 10, w, 3);
    ctx.fillRect(0, borderTop + 20, w, 2);
    ctx.fillRect(0, h - Math.max(10, h * 0.032), w, Math.max(4, h * 0.012));

    // Fine gold zari diamonds along center of border
    const bandY = borderTop + (h - borderTop) * 0.5;
    for (let i = 0; i < teeth * 2; i++) {
      const bx = (i + 0.5) * (toothW * 0.5);
      ctx.fillStyle = rgbString(zari, 0.72);
      ctx.beginPath();
      ctx.moveTo(bx, bandY - 5);
      ctx.lineTo(bx + 4, bandY);
      ctx.lineTo(bx, bandY + 5);
      ctx.lineTo(bx - 4, bandY);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Subtle woven grain overlay
  const tile = getWeaveTile(warpHex, weftHex, zariHex);
  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Scattered zari paisley/diamond butis that bend softly with folds
  if (drawMotifs) {
    const cols = Math.max(5, Math.round(w / 190));
    ctx.save();
    for (let r = 0; r < motifRows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5 + (r % 2) * 0.45) / cols;
        if (u > 0.98) continue;
        const v = 0.19 + (r / Math.max(1, motifRows)) * 0.52;
        const sway =
          Math.sin(time * 0.75 + u * Math.PI * 2 * foldCount + seedOffset) * 5;
        const mx = u * w + sway;
        const my = v * h + Math.cos(time * 0.5 + c) * 2;
        const glint =
          0.35 +
          Math.pow(
            (Math.sin(u * Math.PI * 2 * foldCount + time * 0.72 + seedOffset) + 1) * 0.5,
            2
          ) *
            0.55;

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate((r + c) % 2 === 0 ? -0.25 : 0.25);
        ctx.fillStyle = rgbString(zari, glint * 0.78);
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.quadraticCurveTo(9, -2, 6, 8);
        ctx.quadraticCurveTo(0, 12, -6, 6);
        ctx.quadraticCurveTo(-8, -3, 0, -11);
        ctx.fill();

        ctx.fillStyle = rgbString(warp, glint * 0.45);
        ctx.beginPath();
        ctx.arc(0, 2, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Soft studio vignette for depth
  const vignette = ctx.createRadialGradient(
    w * (0.35 + pointerX * 0.3),
    h * (0.28 + pointerY * 0.2),
    Math.min(w, h) * 0.12,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.8
  );
  vignette.addColorStop(0, 'rgba(255,244,224,0.12)');
  vignette.addColorStop(0.6, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(12,6,10,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Draw a pleated silk curtain panel that gathers tightly when pulled aside
 * (keeps constant cloth width while increasing fold density).
 */
export function drawCurtainPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  w: number,
  h: number,
  openAmount: number, // 0 closed -> 1 open
  warpHex: string,
  weftHex: string,
  borderHex: string,
  zariHex: string,
  side: 'left' | 'right',
  time: number
): void {
  if (w <= 2) return;
  const warp = hexToRgb(warpHex);
  const weft = hexToRgb(weftHex);
  const border = hexToRgb(borderHex);
  const zari = hexToRgb(zariHex);

  const strips = Math.max(18, Math.round(w / 5));
  const stripW = w / strips + 0.8;
  const foldCount = 3.5 + openAmount * 3.5; // Tighter gathers when pulled aside!

  for (let i = 0; i < strips; i++) {
    const u = i / strips;
    const edgeFactor = side === 'left' ? u : 1 - u;
    const phase =
      u * Math.PI * 2 * foldCount + Math.sin(time * 0.9 + edgeFactor * 2) * 0.15 * openAmount;
    const height = (Math.sin(phase) + 1) * 0.5;
    const slope = Math.cos(phase);

    const shot = mixRgb(warp, weft, 0.18 + (1 - height) * 0.62);
    const lit = shadeRgb(shot, 0.64 + height * 0.42 + Math.max(0, slope) * 0.14);

    const sx = x + i * (w / strips);
    ctx.fillStyle = rgbString(lit);
    ctx.fillRect(sx, 0, stripW, h * 0.85);

    // Subtle vertical zari stripes along cloth
    if (i % 7 === 0) {
      ctx.fillStyle = rgbString(zari, 0.25 + height * 0.22);
      ctx.fillRect(sx, 0, Math.min(2, stripW), h * 0.85);
    }

    // Bottom temple border
    const bLit = shadeRgb(border, 0.68 + height * 0.42);
    ctx.fillStyle = rgbString(bLit);
    ctx.fillRect(sx, h * 0.85, stripW, h * 0.15);

    ctx.fillStyle = rgbString(zari, 0.55 + height * 0.35);
    ctx.fillRect(sx, h * 0.85, stripW, 3);
    ctx.fillRect(sx, h * 0.92, stripW, 2);
  }
}
