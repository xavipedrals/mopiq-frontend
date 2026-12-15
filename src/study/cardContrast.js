const DEFAULT_SKIP_SELECTOR = [
  'script', 'style', 'noscript', 'template',
  'svg', 'svg *',
  'math', 'math *', 'mjx-container', 'mjx-container *',
  '.anki-audio-control', '.anki-audio-control *',
  '.anki-audio-expanded', '.anki-audio-expanded *',
  '.anki-tts-btn', '.anki-tts-btn *',
  '.anki-hint-toggle', '.anki-hint-toggle *',
  '.anki-type-wrap', '.anki-type-wrap *',
  '.anki-type-result', '.anki-type-result *',
  '.io-mask', '.io-mask *',
  '.cloze-hidden .cloze-fill', '.cloze-hidden .cloze-fill *',
].join(', ');

export function parseCssColor(str) {
  if (!str) return null;
  const trimmed = String(str).trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], a: 1 };
  }
  const m = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i);
  if (!m) return null;
  let a = 1;
  if (m[4] !== undefined) {
    a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  }
  return { rgb: [+m[1], +m[2], +m[3]], a: Math.max(0, Math.min(1, a)) };
}

export function rgbToHex([r, g, b]) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function composite(fg, a, bg) {
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
  ];
}

function srgbToLinear(c) {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}

function linearToSrgb(x) {
  const cl = Math.max(0, Math.min(1, x));
  const v = cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
  return Math.round(v * 255);
}

export function relativeLuminance(rgb) {
  return 0.2126 * srgbToLinear(rgb[0]) + 0.7152 * srgbToLinear(rgb[1]) + 0.0722 * srgbToLinear(rgb[2]);
}

export function contrastRatio(rgbA, rgbB) {
  const y1 = relativeLuminance(rgbA);
  const y2 = relativeLuminance(rgbB);
  return (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);
}

function rgbToOklch(rgb) {
  const lr = srgbToLinear(rgb[0]);
  const lg = srgbToLinear(rgb[1]);
  const lb = srgbToLinear(rgb[2]);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const C = Math.hypot(a, b);
  const H = C < 1e-6 ? 0 : Math.atan2(b, a);
  return { L, C, H };
}

function oklchToLinearRgb(L, C, H) {
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function isInGamut([lr, lg, lb]) {
  return lr >= -1e-5 && lr <= 1 + 1e-5 && lg >= -1e-5 && lg <= 1 + 1e-5 && lb >= -1e-5 && lb <= 1 + 1e-5;
}

function maxChromaAt(L, H) {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) * 0.5;
    if (isInGamut(oklchToLinearRgb(L, mid, H))) lo = mid;
    else hi = mid;
  }
  return lo;
}

function oklchToGamutRgb(L, C, H) {
  const clL = Math.max(0, Math.min(1, L));
  const direct = oklchToLinearRgb(clL, C, H);
  if (isInGamut(direct)) return direct.map(linearToSrgb);
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    if (isInGamut(oklchToLinearRgb(clL, mid, H))) lo = mid;
    else hi = mid;
  }
  return oklchToLinearRgb(clL, lo, H).map(linearToSrgb);
}

/**
 * Adjusts foreground RGB in OKLCH lightness (preserving hue and gamut-safe chroma)
 * so its WCAG 2.1 contrast ratio against bgRgb reaches at least targetContrast.
 */
export function adjustForContrast(
  fgRgb,
  bgRgb,
  { triggerContrast = 4.0, targetContrast = 4.5, preserveVibrancy = true } = {},
) {
  const before = contrastRatio(fgRgb, bgRgb);
  if (before >= triggerContrast) {
    return { rgb: fgRgb, adjusted: false, ratio: before };
  }

  const orig = rgbToOklch(fgRgb);
  const origMaxC = maxChromaAt(orig.L, orig.H);
  const relSat = origMaxC > 1e-4 ? Math.min(1, orig.C / origMaxC) : 0;

  function rgbAtL(L) {
    let c = orig.C;
    if (preserveVibrancy && orig.C > 0.015) {
      const maxC = maxChromaAt(L, orig.H);
      const boosted = Math.min(maxC, relSat * maxC * 0.85);
      c = Math.max(orig.C, boosted);
    }
    return oklchToGamutRgb(L, c, orig.H);
  }

  const darkExt = rgbAtL(0);
  const lightExt = rgbAtL(1);
  const cDark = contrastRatio(darkExt, bgRgb);
  const cLight = contrastRatio(lightExt, bgRgb);

  let darkCand = null;
  if (cDark >= targetContrast) {
    let lo = 0;
    let hi = orig.L;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) * 0.5;
      if (contrastRatio(rgbAtL(mid), bgRgb) >= targetContrast) lo = mid;
      else hi = mid;
    }
    darkCand = { L: lo, rgb: rgbAtL(lo) };
  }

  let lightCand = null;
  if (cLight >= targetContrast) {
    let lo = orig.L;
    let hi = 1;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) * 0.5;
      if (contrastRatio(rgbAtL(mid), bgRgb) >= targetContrast) hi = mid;
      else lo = mid;
    }
    lightCand = { L: hi, rgb: rgbAtL(hi) };
  }

  let chosen;
  if (darkCand && lightCand) {
    chosen = Math.abs(darkCand.L - orig.L) <= Math.abs(lightCand.L - orig.L) ? darkCand.rgb : lightCand.rgb;
  } else if (darkCand) {
    chosen = darkCand.rgb;
  } else if (lightCand) {
    chosen = lightCand.rgb;
  } else {
    chosen = cDark >= cLight ? darkExt : lightExt;
  }

  return { rgb: chosen, adjusted: true, ratio: contrastRatio(chosen, bgRgb) };
}

/**
 * Parent-window DOM pass that improves low-contrast card text while preserving
 * each author's intended hue. Safe to run on a scriptless sandboxed iframe.
 */
export function fixCardContrast(
  doc,
  {
    dark = false,
    fallbackBg = dark ? [2, 6, 23] : [255, 255, 255],
    triggerContrast = 4.0,
    targetContrast = 4.5,
    preserveVibrancy = true,
  } = {},
) {
  const win = doc?.defaultView;
  if (!win || !doc.body) return 0;

  const textOwners = new Set();
  const walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !/\S/.test(node.nodeValue)) continue;
    if (node.parentElement) textOwners.add(node.parentElement);
  }

  const bgCache = new WeakMap();
  function resolveContext(el) {
    if (bgCache.has(el)) return bgCache.get(el);
    const cs = win.getComputedStyle(el);
    const hidden = cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0;
    const bgParsed = parseCssColor(cs.backgroundColor);
    const hasBgImg = Boolean(cs.backgroundImage && cs.backgroundImage !== 'none');

    let result;
    if (hidden) {
      result = { hidden: true, hasBgImg: false, bg: fallbackBg };
    } else if (bgParsed && bgParsed.a >= 0.999) {
      let ancHidden = false;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const pcs = win.getComputedStyle(p);
        if (pcs.display === 'none' || parseFloat(pcs.opacity) === 0) {
          ancHidden = true;
          break;
        }
      }
      result = { hidden: ancHidden, hasBgImg, bg: bgParsed.rgb };
    } else {
      const parentCtx = el.parentElement
        ? resolveContext(el.parentElement)
        : { hidden: false, hasBgImg: false, bg: fallbackBg };
      if (parentCtx.hidden) {
        result = { hidden: true, hasBgImg: false, bg: fallbackBg };
      } else {
        const bg = (bgParsed && bgParsed.a > 0)
          ? composite(bgParsed.rgb, bgParsed.a, parentCtx.bg)
          : parentCtx.bg;
        result = { hidden: false, hasBgImg: hasBgImg || parentCtx.hasBgImg, bg };
      }
    }
    bgCache.set(el, result);
    return result;
  }

  // Phase 1: Read all text-bearing elements before mutating any styles
  const plannedWrites = new Map();
  const passingInfo = new Map();
  const colorCache = new Map();

  for (const el of textOwners) {
    if (el.matches(DEFAULT_SKIP_SELECTOR) || el.closest(DEFAULT_SKIP_SELECTOR)) continue;
    const cs = win.getComputedStyle(el);
    if ((parseFloat(cs.fontSize) || 16) === 0) continue;

    const ctx = resolveContext(el);
    if (ctx.hidden || ctx.hasBgImg) continue;

    const fgParsed = parseCssColor(cs.color);
    if (!fgParsed || fgParsed.a === 0) continue;

    const effFg = fgParsed.a < 1 ? composite(fgParsed.rgb, fgParsed.a, ctx.bg) : fgParsed.rgb;
    const bgHex = rgbToHex(ctx.bg);
    const fgHex = rgbToHex(effFg);
    const key = `${fgHex}|${bgHex}|${triggerContrast}|${targetContrast}`;

    let cached = colorCache.get(key);
    if (!cached) {
      const res = adjustForContrast(effFg, ctx.bg, { triggerContrast, targetContrast, preserveVibrancy });
      cached = res.adjusted ? { adjusted: true, hex: rgbToHex(res.rgb) } : { adjusted: false, hex: fgHex };
      colorCache.set(key, cached);
    }

    if (cached.adjusted) {
      plannedWrites.set(el, { hex: cached.hex, bgHex });
    } else {
      passingInfo.set(el, { fgHex, bgHex });
    }
  }

  // Pin already-passing descendants on a different background than a mutated ancestor
  const pinnedPassing = [];
  for (const [el, info] of passingInfo.entries()) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const parentWrite = plannedWrites.get(p);
      if (parentWrite && parentWrite.bgHex !== info.bgHex) {
        pinnedPassing.push({ el, fgHex: info.fgHex });
        break;
      }
    }
  }

  // Phase 2: Batch writes
  for (const [el, write] of plannedWrites.entries()) {
    el.style.setProperty('color', write.hex, 'important');
  }
  for (const pin of pinnedPassing) {
    pin.el.style.setProperty('color', pin.fgHex, 'important');
  }
  return plannedWrites.size;
}
