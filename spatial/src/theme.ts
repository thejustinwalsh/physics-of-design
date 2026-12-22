import Color from 'colorjs.io';
import {
  describeColor,
  contrastRatio,
  swatch,
  HexColorSchema,
  type OKLab,
} from './palette.js';
const lexicon: Record<string, string> = {
  desert: '#d56f35',
  dusk: '#705494',
  sunset: '#f46942',
  sunrise: '#ff8950',
  poppy: '#ef491e',
  marigold: '#f7a818',
  orchard: '#9db431',
  meadow: '#6da042',
  lichen: '#97a52d',
  pine: '#286148',
  forest: '#257042',
  moss: '#778f30',
  fern: '#48833e',
  matcha: '#a4ba50',
  olive: '#949632',
  rain: '#5583b8',
  ocean: '#0679ba',
  sea: '#18869d',
  glacier: '#5eafdc',
  ice: '#98cefa',
  ink: '#203069',
  midnight: '#323579',
  night: '#393683',
  indigo: '#4837d2',
  iris: '#7051ee',
  violet: '#884bc4',
  plum: '#952476',
  lavender: '#9976d1',
  lilac: '#b886ea',
  orchid: '#c441ca',
  rose: '#d72e6f',
  cherry: '#bc1f44',
  berry: '#a81662',
  coral: '#ff6854',
  clay: '#bd5638',
  ember: '#ec4d18',
  fire: '#fa511e',
  peach: '#fc9257',
  citrus: '#faaf00',
  lemon: '#e0b500',
  honey: '#db911f',
  sand: '#e5b571',
  gold: '#d59620',
  paper: '#ebddba',
  stone: '#878181',
  slate: '#586377',
  cobalt: '#244bdf',
  electric: '#3f46ff',
  neon: '#bdf326',
  copper: '#ba653a',
  blue: '#284ed3',
  red: '#ec2932',
  yellow: '#f6c61d',
  green: '#17864c',
  orange: '#fc6a0c',
  purple: '#8a39d5',
  pink: '#eb469b',
};
function seedFor(source: string) {
  const input = source.trim().toLowerCase();
  if (!input || input.length > 240)
    throw Error('Enter a color or a short phrase');
  let parsed: Color | undefined;
  try {
    parsed = new Color(input);
  } catch {}
  if (parsed) {
    if (
      parsed.alpha !== 1 ||
      parsed.coords.some((n) => n === null || !Number.isFinite(n))
    )
      throw Error('Use an opaque, fully specified color');
    return {
      seed: HexColorSchema.parse(
        parsed
          .to('srgb')
          .toGamut()
          .toString({ format: 'hex', collapse: false }),
      ),
      method: 'CSS color',
      words: [],
      secondary: undefined,
    };
  }
  if (/[()#;{}]/.test(input)) throw Error('Check the CSS color syntax');
  const words = input.split(/[^a-z]+/).filter((w) => Object.hasOwn(lexicon, w));
  const hash = Array.from(input).reduce(
    (h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0,
    2166136261,
  );
  return {
    seed: lexicon[words[0]] ?? swatch(0.67, 0.2, hash % 360).hex,
    method: words.length ? 'Word palette' : 'Stable hash',
    words,
    secondary: lexicon[words[1]],
  };
}
export const deltaOK = (a: OKLab, b: OKLab) =>
  Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
export type ThemeOptions = {
  mode?: 'light' | 'dark';
  harmony?: 'analogous' | 'complementary' | 'triadic';
  contrast?: 4.5 | 7;
  chroma?: number;
};
type Tokens = Record<
  | 'canvas'
  | 'surface'
  | 'text'
  | 'muted'
  | 'border'
  | 'action'
  | 'hover'
  | 'onAction'
  | 'focus'
  | 'accent',
  string
>;
type Role = keyof Tokens;
const pairs: [Role, Role, 'text' | 'non-text'][] = [
  ['text', 'canvas', 'text'],
  ['text', 'surface', 'text'],
  ['muted', 'canvas', 'text'],
  ['muted', 'surface', 'text'],
  ['border', 'surface', 'non-text'],
  ['border', 'canvas', 'non-text'],
  ['action', 'surface', 'non-text'],
  ['action', 'canvas', 'non-text'],
  ['hover', 'surface', 'non-text'],
  ['hover', 'canvas', 'non-text'],
  ['onAction', 'action', 'text'],
  ['onAction', 'hover', 'text'],
  ['focus', 'surface', 'non-text'],
  ['focus', 'canvas', 'non-text'],
  ['accent', 'surface', 'text'],
  ['accent', 'canvas', 'text'],
];
export function auditTheme(tokens: Tokens, minimum: 4.5 | 7 = 4.5) {
  if (minimum !== 4.5 && minimum !== 7)
    throw Error('Unsupported text threshold');
  return pairs.map(([role, against, use]) => {
    const ratio = contrastRatio(tokens[role], tokens[against]),
      target = use === 'text' ? minimum : 3;
    return { role, against, use, ratio, target, pass: ratio >= target };
  });
}
/** Candidate search in OKLCH, sorted by OKLab distance to authored targets after sRGB quantization. */
export function createTheme(input: string, options: ThemeOptions = {}) {
  const source = seedFor(input);
  const {
    mode = 'light',
    harmony = 'analogous',
    chroma = 1,
    contrast = 4.5,
  } = options;
  const turns = { analogous: 36, complementary: 180, triadic: 120 };
  if (
    !['light', 'dark'].includes(mode) ||
    !Object.hasOwn(turns, harmony) ||
    !Number.isFinite(chroma) ||
    chroma < 0 ||
    chroma > 2
  )
    throw RangeError('Invalid theme options');
  const dark = mode === 'dark',
    { h, C } = describeColor(source.seed).oklch;
  const hue = h ?? 0,
    c = Math.min(0.36, C * chroma),
    tint = Math.min(0.024, c * 0.14);
  const other =
    source.secondary && options.harmony === undefined
      ? (describeColor(source.secondary).oklch.h ?? hue)
      : hue + turns[harmony];
  const color = (l: number, x: number, angle = hue) => swatch(l, x, angle).hex;
  const canvas = color(dark ? 0.165 : 0.972, tint),
    surface = color(dark ? 0.235 : 0.997, tint * 0.48);
  const backgrounds = [canvas, surface];
  const onAction = dark ? '#000000' : '#ffffff';
  const raw: Tokens = {
    canvas,
    surface,
    text: color(dark ? 0.93 : 0.22, tint * 2),
    muted: color(dark ? 0.66 : 0.61, tint * 2),
    border: color(dark ? 0.45 : 0.78, tint),
    action:
      chroma === 1 ? source.seed : color(describeColor(source.seed).oklch.L, c),
    hover: color(dark ? 0.82 : 0.55, c),
    onAction,
    focus: color(0.69, c, other),
    accent: color(0.6, c, other),
  };
  function nearest(target: string, valid: (hex: string) => boolean) {
    if (valid(target)) return target;
    const { oklab, oklch } = describeColor(target);
    let best = '',
      distance = Infinity;
    for (let i = 0; i <= 100; i++) {
      const hex = color(i / 100, oklch.C, oklch.h ?? 0);
      if (!valid(hex)) continue;
      const d = deltaOK(oklab, describeColor(hex).oklab);
      if (d < distance) {
        distance = d;
        best = hex;
      }
    }
    if (!best) throw Error('No feasible role color');
    return best;
  }
  const onPaper = (target: number) => (hex: string) =>
    backgrounds.every((b) => contrastRatio(hex, b) >= target);
  const button = (hex: string) =>
    onPaper(3)(hex) && contrastRatio(onAction, hex) >= contrast;
  const action = nearest(raw.action, button),
    base = describeColor(action);
  const hoverTarget = color(
    base.oklch.L +
      (base.oklch.L > 0.85 || (!dark && base.oklch.L > 0.18) ? -0.09 : 0.09),
    c,
  );
  const hover = nearest(
    hoverTarget,
    (hex) =>
      button(hex) && deltaOK(base.oklab, describeColor(hex).oklab) >= 0.045,
  );
  const tokens: Tokens = {
    ...raw,
    text: nearest(raw.text, onPaper(contrast)),
    muted: nearest(raw.muted, onPaper(contrast)),
    border: nearest(raw.border, onPaper(3)),
    focus: nearest(raw.focus, onPaper(3)),
    accent: nearest(raw.accent, onPaper(contrast)),
    action,
    hover,
  };
  const checks = auditTheme(tokens, contrast);
  const ramp = Array.from({ length: 11 }, (_, i) => color(0.97 - i * 0.085, c));
  const corrections = (Object.keys(raw) as Role[])
    .filter((k) => tokens[k] !== raw[k])
    .map((role) => ({
      role,
      from: raw[role],
      to: tokens[role],
      delta: deltaOK(
        describeColor(raw[role]).oklab,
        describeColor(tokens[role]).oklab,
      ),
    }));
  return {
    source,
    mode,
    contrast,
    raw,
    tokens,
    checks,
    before: auditTheme(raw, contrast),
    pass: checks.every((r) => r.pass),
    ramp,
    corrections,
    scope:
      'Opaque sRGB pairs only. Use a visible offset focus ring on the tested backgrounds. Preserve labels and non-color cues. Test actual CSS states and controls.',
  };
}
export function themeCSS(
  theme: ReturnType<typeof createTheme>,
  selector = ':root',
) {
  if (
    !theme.pass ||
    !auditTheme(theme.tokens, theme.contrast).every((r) => r.pass)
  )
    throw Error('Cannot export failing theme');
  if (
    ![':root', '[data-theme="dark"]', '[data-theme="light"]'].includes(selector)
  )
    throw Error('Unknown theme selector');
  return (
    selector +
    ' {\n' +
    Object.entries(theme.tokens)
      .map(
        ([k, v]) =>
          '  --dt-' +
          k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) +
          ': ' +
          HexColorSchema.parse(v) +
          ';',
      )
      .join('\n') +
    '\n}'
  );
}
