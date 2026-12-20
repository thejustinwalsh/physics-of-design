// Extracted from Design Theory src/color.ts. Opaque sRGB only.
// Keep the browser contrast path independent of the CLI schema validator.
export const HexColorSchema = {
  parse(s: unknown): string {
    if (typeof s !== 'string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s))
      throw TypeError('Expected opaque #rgb or #rrggbb sRGB');
    return (
      s.length === 4 ? '#' + [...s.slice(1)].map((x) => x + x).join('') : s
    ).toLowerCase();
  },
};
export type RGB = { r: number; g: number; b: number };
export type OKLab = { L: number; a: number; b: number };
export type OKLCH = { L: number; C: number; h: number | null };

const WCAG = 'https://www.w3.org/TR/2024/REC-WCAG22-20241212/';
const OKLAB = 'https://bottosson.github.io/posts/oklab/';
const CSS_COLOR = 'https://www.w3.org/TR/2026/CRD-css-color-4-20261022/';
const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const wrapHue = (h: number) => ((h % 360) + 360) % 360;
function rgb(hex: string): RGB {
  return {
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255,
  };
}
const linear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const encoded = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
function luminance(c: RGB) {
  return 0.2126 * linear(c.r) + 0.7152 * linear(c.g) + 0.0722 * linear(c.b);
}
export function relativeLuminance(hex: string): number {
  return luminance(rgb(HexColorSchema.parse(hex)));
}
export function contrastRatio(
  foregroundHex: string,
  backgroundHex: string,
): number {
  const a = relativeLuminance(foregroundHex),
    b = relativeLuminance(backgroundHex);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
function toLab(c: RGB): OKLab {
  const r = linear(c.r),
    g = linear(c.g),
    b = linear(c.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}
function fromLch(c: OKLCH): RGB {
  const rad = ((c.h ?? 0) * Math.PI) / 180,
    a = c.C * Math.cos(rad),
    b = c.C * Math.sin(rad);
  const l = (c.L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (c.L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (c.L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}
export function describeColor(value: string) {
  const hex = HexColorSchema.parse(value),
    srgb = rgb(hex),
    oklab = toLab(srgb);
  const C = Math.hypot(oklab.a, oklab.b);
  // Numerical hue instability at neutral is not color meaning. This epsilon is not a perceptual cutoff.
  const oklch: OKLCH = {
    L: oklab.L,
    C,
    h:
      C < 1e-6 ? null : wrapHue((Math.atan2(oklab.b, oklab.a) * 180) / Math.PI),
  };
  return {
    hex,
    srgb,
    luminance: luminance(srgb),
    oklab,
    oklch,
    gamut: 'sRGB' as const,
    alpha: 1 as const,
    provenance: [WCAG, OKLAB, CSS_COLOR],
  };
}
export type ColorDescription = ReturnType<typeof describeColor>;
function inGamut(c: RGB) {
  return Object.values(c).every((x) => x >= -1e-7 && x <= 1 + 1e-7);
}
function gamutHex(lch: OKLCH) {
  let selected = { ...lch },
    mapped = false;
  if (!inGamut(fromLch(selected))) {
    mapped = true;
    let lo = 0,
      hi = selected.C;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(fromLch({ ...selected, C: mid }))) lo = mid;
      else hi = mid;
    }
    selected = { ...selected, C: lo };
  }
  const c = fromLch(selected);
  const hex =
    '#' +
    [c.r, c.g, c.b]
      .map((v) =>
        Math.round(clamp(encoded(clamp(v))) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  return { hex, mapped, requested: lch, mappedChroma: selected.C };
}
export function swatch(l: number, c: number, h: number) {
  if (![l, c, h].every(Number.isFinite) || l < 0 || l > 1 || c < 0 || c > 1)
    throw RangeError('Invalid OKLCH');
  return gamutHex({ L: l, C: c, h: wrapHue(h) });
}
/** Repair foreground lightness, reducing chroma if necessary. Validate the rounded output. */
export function solveRole(
  foreground: string,
  background: string,
  minimum = 4.5,
) {
  if (!Number.isFinite(minimum) || minimum < 1 || minimum > 21)
    throw RangeError('Invalid contrast target');
  const fg = describeColor(foreground),
    bg = describeColor(background);
  const ratio = contrastRatio(fg.hex, bg.hex);
  if (ratio >= minimum)
    return { pass: true, hex: fg.hex, ratio, minimum, mapped: false };
  const { L, C, h } = fg.oklch;
  const choices = [0, 1].map((edge) => {
    let ok = edge,
      bad = L;
    for (let i = 0; i < 18; i++) {
      const mid = (bad + ok) / 2;
      if (contrastRatio(swatch(mid, C, h ?? 0).hex, bg.hex) >= minimum)
        ok = mid;
      else bad = mid;
    }
    const { hex, mapped } = swatch(ok, C, h ?? 0);
    const ratio = contrastRatio(hex, bg.hex);
    return {
      pass: ratio >= minimum,
      hex,
      ratio,
      minimum,
      mapped,
      delta: Math.abs(ok - L),
    };
  });
  return choices.sort((a, b) =>
    a.pass && b.pass ? a.delta - b.delta : b.ratio - a.ratio,
  )[0];
}
