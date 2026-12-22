import { projectFold, type FoldObservation } from './fold.js';

/** Inputs are observations of the same task in authored preference order.
 * Each variant must be laid out separately. No linear estimate of wrapping. */
export type Arrangement = Omit<FoldObservation, 'controls'> & {
  overflow: number;
  clear: boolean;
  minTarget: number;
};
export function chooseArrangement(
  variants: readonly Arrangement[],
  target: number,
) {
  if (
    !variants.length ||
    new Set(variants.map((v) => v.id)).size !== variants.length ||
    !Number.isFinite(target) ||
    target <= 0
  )
    throw Error('Expected unique arrangements and a positive target');
  const results = variants.map((v) => {
    if (
      !Number.isFinite(v.overflow) ||
      v.overflow < 0 ||
      !Number.isFinite(v.minTarget) ||
      v.minTarget < 0 ||
      typeof v.clear !== 'boolean'
    )
      throw Error('Invalid observation');
    const fit = projectFold({ ...v, controls: [] });
    const usable = v.minTarget >= target && !v.overflow && v.crossAxisFits;
    // A transient obstruction can invalidate a hit test without changing
    // placement. Keep both facts so persistent controls can stay anchored.
    const fits = usable && fit.status === 'fits';
    return {
      id: v.id,
      slack: fit.slack,
      usable,
      fits,
      pass: fits && v.clear,
    };
  });
  const choice = results.find((r) => r.pass);
  // Preserve controls and prefer the smallest deficit if natural scrolling is necessary.
  const fallback = results
    .filter((r) => r.usable)
    .sort((a, b) => Math.min(0, b.slack) - Math.min(0, a.slack))[0];
  return {
    choice: choice?.id ?? null,
    fallback: fallback?.id ?? null,
    results,
  };
}
