import {
  createDecisions,
  createLayout,
  solveRole,
  contrastRatio,
  readTypography,
  createVerification,
  type Density,
} from '../src/index';

type Plan = {
  input: { surface: string; intent?: string; seed: string };
  ref: string;
  tested?: number;
  viable?: number;
  restored: boolean;
  handoff: {
    type: { density: Density; weight: number; measureCh: number; body: number };
    gap: number;
    title: number;
  };
  colors: { action: string; text: string };
};
declare const __COVER_PLANS__: Plan[];
export const plans = __COVER_PLANS__;
export const editions = [
  ['Ember', '#32132a'],
  ['Iris', '#131941'],
  ['Citrus', '#12332a'],
];
export const layouts = ['Overlay', 'Split', 'Stack'] as const;
export const tempos = ['Slow', 'Quick', 'Still'] as const;
export type Brief = {
  title: string;
  edition: number;
  density: Density;
  layout: (typeof layouts)[number];
  tempo: (typeof tempos)[number];
  bloom: number;
};
export const recipes = plans.map(({ handoff }, edition): Brief => ({
  title: 'Night Garden',
  edition,
  density: handoff.type.density,
  layout: edition === 2 ? 'Stack' : 'Overlay',
  tempo: edition === 2 ? 'Still' : 'Slow',
  bloom: 86,
}));
export const storageKey = 'design-theory.cover.v1';
export function recall(): Brief | null {
  try {
    const b = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (
      b &&
      typeof b.title === 'string' &&
      b.title.trim() &&
      b.title.length <= 72 &&
      Number.isInteger(b.edition) &&
      editions[b.edition] &&
      layouts.includes(b.layout) &&
      tempos.includes(b.tempo) &&
      ['tight', 'balanced', 'spacious'].includes(b.density) &&
      Number.isInteger(b.bloom) &&
      b.bloom >= 0 &&
      b.bloom <= 100
    )
      return b;
  } catch {}
  return null;
}
// The agent chose these art directions. The SDK computes which one fits.
const arrangement = createLayout([
  { id: 'Split', columns: [215, 180], gap: plans[0].handoff.gap },
  { id: 'Stack', columns: [0] },
]);
export function coverGraph() {
  return createDecisions({
    Layout: {
      depends: ['available', 'mode'],
      choose: ({ available, mode }) =>
        mode === 'Split' ? arrangement(Number(available)).choice!.id : mode,
    },
    Typography: {
      depends: ['title', 'spacing', 'Layout', 'available'],
      choose: ({ spacing, Layout, available }) => {
        // Stacked art and type share the same vertical space. Keep two lines
        // within roughly 30% of the live cover width, even at spacious leading.
        const fraction =
          Layout === 'Stack' ? 0.132 : Layout === 'Split' ? 0.155 : 0.2;
        return JSON.stringify({
          density: spacing,
          max: Math.max(
            44,
            Math.min(
              plans[0].handoff.title * 2,
              Math.round(Number(available) * fraction),
            ),
          ),
        });
      },
    },
    Color: {
      depends: ['edition'],
      choose: ({ edition }) => {
        const i = Number(edition),
          paper = editions[i][1],
          { action, text } = plans[i].colors;
        return JSON.stringify({
          paper,
          pigment: solveRole(action, paper, 4.5).hex,
          ink: solveRole(text, paper, 4.5).hex,
        });
      },
    },
    Motion: {
      depends: ['tempo', 'reduce'],
      choose: ({ tempo, reduce }) =>
        reduce || tempo === 'Still' ? 0 : tempo === 'Quick' ? 520 : 1480,
    },
  });
}
export function decide(
  graph: ReturnType<typeof coverGraph>,
  brief: Brief,
  available: number,
  reduce: boolean,
) {
  const { title, density, edition, tempo, layout } = brief;
  const r = graph.run({
    title,
    spacing: density,
    edition,
    tempo,
    mode: layout,
    available,
    reduce,
  });
  const { max, density: spacing } = JSON.parse(String(r.values.Typography));
  const { weight, body, measureCh } = plans[edition].handoff.type;
  return {
    layout: String(r.values.Layout),
    duration: Number(r.values.Motion),
    colors: JSON.parse(String(r.values.Color)) as {
      paper: string;
      pigment: string;
      ink: string;
    },
    rhythm: { density: spacing as Density, weight, body, measureCh },
    max: Number(max),
    reused: r.reused,
    evaluated: r.evaluated,
  };
}
const validate = createVerification(
  ['cover'],
  ['Typography', 'Color', 'Layout', 'Motion'],
);
function rgb(value: string) {
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value);
  if (!channels) throw Error('Expected a solid label');
  return (
    '#' +
    channels
      .slice(1)
      .map((n) => Number(n).toString(16).padStart(2, '0'))
      .join('')
  );
}
export function measureCover(
  root: HTMLElement,
  expected: ReturnType<typeof decide>,
  revision: string,
) {
  const heading = root.querySelector('h2')!;
  const metrics = readTypography(
    heading,
    heading.nextElementSibling as HTMLElement,
  );
  const label = getComputedStyle(root.querySelector('.edition')!);
  const ratio = contrastRatio(rgb(label.color), rgb(label.backgroundColor));
  const petal = getComputedStyle(root.querySelector('.petal')!);
  const ms =
    petal.animationName === 'none'
      ? 0
      : Math.round(parseFloat(petal.animationDuration) * 1000);
  const box = root.getBoundingClientRect(),
    title = heading.getBoundingClientRect();
  const art = root.querySelector('.cover-art')!.getBoundingClientRect();
  const contained =
    title.left >= box.left - 1 &&
    title.right <= box.right + 1 &&
    root.clientWidth >= root.scrollWidth - 1;
  const position =
    expected.layout === 'Split'
      ? art.left >= title.right - 1
      : expected.layout === 'Stack'
        ? art.bottom <= title.top + 1
        : art.bottom > title.top;
  const checks = {
    Typography: metrics.intact && metrics.lines <= 2,
    Color: ratio >= 4.5,
    Layout: contained && position,
    Motion: ms === expected.duration,
  };
  return {
    metrics,
    ratio,
    ms,
    width: Math.round(box.width),
    checks,
    pass: validate(revision, [{ revision, id: 'cover', checks }]).pass,
  };
}
