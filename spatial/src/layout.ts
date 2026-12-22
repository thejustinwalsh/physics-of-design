export { projectFlowGap } from './flow-gap.js';
export type LayoutOption = {
  id: string;
  columns: readonly number[];
  rail?: number;
  gap?: number;
};
export type LayoutResult = ReturnType<ReturnType<typeof createLayout>>;
export function length(value: number) {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError('Expected nonnegative finite length');
  return value;
}
/** First feasible in authored preference order. Gap separates adjacent columns and a nonzero rail. */
export function createLayout(options: readonly LayoutOption[]) {
  if (
    !options.length ||
    new Set(options.map((o) => o.id)).size !== options.length
  )
    throw Error('Supply unique layouts');
  const modes = options.map(({ id, columns, rail = 0, gap = 0 }) => {
    if (!id || !columns.length) throw Error('Missing layout id or columns');
    const minimum = length(
      columns.reduce((sum, n) => sum + length(n), 0) +
        length(rail) +
        length(gap) * (columns.length - 1 + Number(rail > 0)),
    );
    return { id, minimum, rail, gap, count: columns.length };
  });
  return (width: number) => {
    length(width);
    const alternatives = modes.map((m) => ({
      ...m,
      slack: width - m.minimum,
      content: width - m.rail - (m.rail ? m.gap : 0),
    }));
    const choice = alternatives.find((m) => m.slack >= 0);
    return { width, choice: choice ?? null, alternatives };
  };
}

export * from './fold.js';
export * from './arrangements.js';
