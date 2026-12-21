// Portable subset of src/factors.ts in the research toolkit. The neutral centers
// and log-size/weight interpolation are heuristics. Direction offsets are editable.
export const densities = ['tight', 'balanced', 'spacious'] as const;
export type Density = (typeof densities)[number];
export type RhythmOptions = {
  density?: Density;
  weight?: number;
  body?: number;
  trackingEm?: number;
  leading?: number;
  bodyTrackingEm?: number;
  bodyLeading?: number;
  measureCh?: number;
  gap?: number;
};
const round = (x: number) => Math.round(x * 10000) / 10000;
function range(x: number, min: number, max: number) {
  if (!Number.isFinite(x) || x < min || x > max)
    throw RangeError('Invalid typography parameter');
  return x;
}
export function trackingTarget(size: number, weight: number) {
  range(size, 1, 10000);
  range(weight, 1, 1000);
  return Math.max(
    -0.035,
    Math.min(
      0.025,
      0.008 - 0.012 * Math.log2(size / 16) - (0.006 * (weight - 400)) / 500,
    ),
  );
}
// Conservative fallback for English briefs. The model should pass a typed density
// for scope, negation, non-English instructions or mixed directions.
export function textDirection(intent: string): Density | undefined {
  const cues = new Set<Density>();
  for (const clause of intent.toLowerCase().split(/[.,;!?\n]/)) {
    if (/\b(not|never|avoid|without|no|don.t|isn.t|less)\b/.test(clause))
      continue;
    const pattern =
      /\b(tight|balanced|spacious)\s+(?:display\s+|body\s+)?(?:type|typography|text|tracking|letter spacing|letterspacing|headlines?|headings?)\b|\b(?:type|typography|text|tracking|headlines?|headings?)\s+(?:feel\s+|more\s+)?(tight|balanced|spacious)\b/g;
    for (const m of clause.matchAll(pattern))
      cues.add((m[1] ?? m[2]) as Density);
  }
  return cues.size === 1 ? [...cues][0] : undefined;
}
export function typeRhythm(
  title: number,
  options: RhythmOptions = {},
  lines = 1,
) {
  const { density = 'balanced', weight = 500, body = 16 } = options;
  if (!densities.includes(density) || !Number.isInteger(lines) || lines < 1)
    throw RangeError('Invalid text direction or line count');
  range(body, 1, 1000);
  const d = densities.indexOf(density) - 1;
  const hierarchy = Math.log2(title / body);
  const measureCh = range(options.measureCh ?? 62 - 6 * d, 10, 160);
  const track = trackingTarget(title, weight);
  const trackingEm = range(
    options.trackingEm ?? round(track + d * 0.024),
    -0.2,
    1,
  );
  const leading = range(
    options.leading ?? round(1.04 + (lines > 2 ? 0.04 : 0) + 0.065 * d),
    0.8,
    3,
  );
  const bodyLeading = range(
    options.bodyLeading ??
      Math.max(1.35, round(1.5 + 0.14 * d + 0.12 * Math.log2(measureCh / 62))),
    1,
    4,
  );
  const bodyTrackingEm = range(
    options.bodyTrackingEm ?? round(trackingTarget(body, 400) + 0.009 * d),
    -0.2,
    1,
  );
  // Preserve a larger optical break under multi-line titles with short leading.
  const gap = range(
    options.gap ??
      Math.max(
        1,
        Math.round(
          body * 0.9 * 2 ** (0.4 * d + 0.15 * (hierarchy - 1)) +
            (lines > 1 ? title * Math.max(0, 1 - leading) : 0),
        ),
      ),
    0,
    10000,
  );
  return {
    density,
    title,
    weight,
    trackingEm,
    leading,
    body,
    bodyTrackingEm,
    bodyLeading,
    measureCh,
    gap,
    interval: round(hierarchy),
  };
}
export type Rhythm = ReturnType<typeof typeRhythm>;
export function typeStyles(r: Rhythm) {
  return {
    title: {
      fontSize: r.title + 'px',
      fontWeight: r.weight,
      letterSpacing: r.trackingEm + 'em',
      lineHeight: r.leading,
    },
    body: {
      fontSize: r.body + 'px',
      letterSpacing: r.bodyTrackingEm + 'em',
      lineHeight: r.bodyLeading,
      maxWidth: r.measureCh + 'ch',
    },
    group: { gap: r.gap + 'px' },
  };
}

/** Static, single-width specimen. Font files remain with the application. */
export function typographyCSS(r: Rhythm) {
  const styles = typeStyles(r);
  return [
    '.story { display: flex; flex-direction: column; gap: ' +
      r.gap / 16 +
      'rem; }',
    '.story h2 { margin: 0; font-size: ' +
      r.title / 16 +
      'rem; font-weight: ' +
      r.weight +
      '; letter-spacing: ' +
      styles.title.letterSpacing +
      '; line-height: ' +
      r.leading +
      '; overflow-wrap: anywhere; text-wrap: balance; }',
    '.story p { margin: 0; max-width: ' +
      styles.body.maxWidth +
      '; font-size: ' +
      r.body / 16 +
      'rem; letter-spacing: ' +
      styles.body.letterSpacing +
      '; line-height: ' +
      r.bodyLeading +
      '; }',
  ].join('\n');
}
