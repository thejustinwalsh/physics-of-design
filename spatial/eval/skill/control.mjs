// Authored positive control. Never include this file in a builder workspace.
import { createLayout } from '@design-theory/spatial/layout';
import { inspectLayout } from '@design-theory/spatial/debug';
import { createDecisions } from '@design-theory/spatial/decisions';
import { createVerification } from '@design-theory/spatial/verify';
import { fitText } from '@design-theory/spatial/type';
import { solveRole } from '@design-theory/spatial/palette';
const resolve = createLayout([
  { id: 'wide', columns: [300, 240], rail: 80, gap: 16 },
  { id: 'pair', columns: [240, 180], gap: 12 },
  { id: 'single', columns: [180] },
]);
export function view(width) {
  const { choice, shrinkBy, growBy, next } = inspectLayout(resolve, width);
  return { mode: choice?.id ?? null, shrinkBy, growBy, next };
}
export async function styleHeading(el, ink, paper) {
  await el.ownerDocument.fonts.ready;
  const { size, fit } = fitText(el, { min: 18, max: 54, lines: 2 });
  const { hex } = solveRole(ink, paper, 4.5);
  Object.assign(el.style, {
    fontSize: size + 'px',
    color: hex,
    backgroundColor: paper,
  });
  return { size, fit, hex };
}
export function makeSession(select) {
  const cache = createDecisions({
    mode: {
      depends: ['width'],
      choose: ({ width }) => (width >= 432 ? 'pair' : 'single'),
    },
    accent: {
      depends: ['mode', 'seed', 'revision'],
      choose: ({ mode, seed, revision }) => select(mode, seed, revision),
    },
  });
  const gate = createVerification(
    ['phone', 'tablet', 'desktop'],
    ['fits', 'contrast'],
  );
  return ({ width, seed, revision, receipts }) => {
    const { mode, accent } = cache.run({ width, seed, revision }).values;
    let pass = false;
    try {
      pass = gate(revision, receipts).pass;
    } catch {}
    return { mode, accent, pass };
  };
}
