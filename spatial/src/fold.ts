export type SpaceControl = {
  id: string;
  current: number;
  min: number;
  // Translation of the target per pixel. Zero for an independent column.
  influence: number;
  cost?: number;
};
export type FoldObservation = {
  id: string;
  height: number;
  top: number;
  bottom: number;
  insetTop?: number;
  insetBottom?: number;
  crossAxisFits: boolean;
  controls: SpaceControl[];
};
function finite(value: number, min = 0, max = 1e7) {
  if (!Number.isFinite(value) || value < min || value > max)
    throw RangeError('Invalid fold dimension or coefficient');
  return value;
}
function unique(ids: string[]) {
  if (
    ids.some((id) => typeof id !== 'string' || !id.trim()) ||
    new Set(ids).size !== ids.length
  )
    throw Error('Expected unique nonempty identifiers');
}
/** Minimize sum(cost * reduction²) under affine translation and hard lower bounds.
 * Nonlinear reflow requires measuring a new observation for each topology. */
export function projectFold(input: FoldObservation) {
  const { id, height, top, bottom, crossAxisFits, controls } = input;
  unique([id]);
  unique(controls.map((c) => c.id));
  finite(height, Number.EPSILON);
  finite(top, -1e7);
  finite(bottom, top);
  if (
    bottom === top ||
    typeof crossAxisFits !== 'boolean' ||
    controls.length > 128
  )
    throw Error('Expected a measured target and up to 128 controls');
  const start = finite(input.insetTop ?? 0),
    end = height - finite(input.insetBottom ?? 0);
  if (start >= end) throw RangeError('No usable frame');
  const items = controls.map((c) => ({
    ...c,
    cost: finite(c.cost ?? 1, 1e-6, 1e6),
    influence: finite(c.influence, 0, 1024),
    cap: finite(c.current) - finite(c.min, 0, c.current),
  }));
  const slack = end - bottom,
    deficit = Math.max(0, -slack);
  const capacity = items.reduce((s, c) => s + c.cap * c.influence, 0);
  const reason = !crossAxisFits
    ? 'cross-axis'
    : top < start
      ? 'above-frame'
      : bottom - top > end - start
        ? 'target-too-tall'
        : capacity < deficit
          ? 'insufficient-space'
          : null;
  const base = { id, slack, deficit, capacity, reason };
  if (reason)
    return {
      ...base,
      status: 'reflow' as const,
      values: null,
      predicted: null,
      requiresMeasurement: true,
    };
  // Water filling. A saturated control leaves the free set permanently.
  let remaining = deficit;
  const reductions = items.map(() => 0);
  let free = items.map((c, i) => i).filter((i) => items[i].influence > 0);
  while (remaining > 0 && free.length) {
    const lambda =
      remaining /
      free.reduce((s, i) => s + items[i].influence ** 2 / items[i].cost, 0);
    const pinned = free.filter(
      (i) => (lambda * items[i].influence) / items[i].cost >= items[i].cap,
    );
    if (!pinned.length) {
      for (const i of free)
        reductions[i] = (lambda * items[i].influence) / items[i].cost;
      break;
    }
    for (const i of pinned) {
      reductions[i] = items[i].cap;
      remaining -= items[i].cap * items[i].influence;
    }
    free = free.filter((i) => !pinned.includes(i));
  }
  const values = items.map((c, i) => ({
    id: c.id,
    value: Math.max(c.min, c.current - reductions[i]),
  }));
  const shift = items.reduce(
    (s, c, i) => s + (c.current - values[i].value) * c.influence,
    0,
  );
  return {
    ...base,
    status: deficit ? ('adjust' as const) : ('fits' as const),
    values,
    predicted: { top: top - shift, bottom: bottom - shift },
    requiresMeasurement: deficit > 0,
  };
}
export function inspectFolds(input: {
  revision: string;
  observations: FoldObservation[];
}) {
  if (!input.observations.length) throw Error('Expected viewport observations');
  unique([input.revision]);
  unique(input.observations.map((x) => x.id));
  const results = input.observations.map(projectFold);
  return {
    revision: input.revision,
    pass: results.every((r) => r.status === 'fits'),
    results,
  };
}

/** Inspect the live target and optional nested control at scroll origin.
 * Clipping and center hit testing are recorded separately from the projection. */
export function measureFold(
  target: HTMLElement,
  options: Pick<
    FoldObservation,
    'id' | 'insetTop' | 'insetBottom' | 'controls'
  >,
  action: HTMLElement = target,
) {
  const doc = target.ownerDocument,
    view = doc.defaultView;
  if (
    !view ||
    !target.isConnected ||
    !target.contains(action) ||
    !target.getClientRects().length ||
    !action.getClientRects().length ||
    [target, action].some(
      (node) =>
        view.getComputedStyle(node).visibility !== 'visible' ||
        (node.checkVisibility &&
          !node.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })),
    )
  )
    return null;
  const a = target.getBoundingClientRect(),
    b = action.getBoundingClientRect();
  if (![a.width, a.height, b.width, b.height].every((n) => n > 0)) return null;
  const viewport = view.visualViewport;
  const x = viewport?.offsetLeft ?? 0,
    y = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? doc.documentElement.clientWidth;
  const height = viewport?.height ?? doc.documentElement.clientHeight;
  const left = Math.min(a.left, b.left),
    right = Math.max(a.right, b.right),
    top = Math.min(a.top, b.top),
    bottom = Math.max(a.bottom, b.bottom);
  const observation: FoldObservation = {
    ...options,
    height,
    top: top - y,
    bottom: bottom - y,
    crossAxisFits: left >= x && right <= x + width,
  };
  const projection = projectFold(observation);
  const center = doc.elementFromPoint(
    b.left + b.width / 2,
    b.top + b.height / 2,
  );
  const reachable =
    !!center &&
    action.contains(center) &&
    !action.closest('[inert],[aria-disabled="true"],:disabled');
  let clipped = false,
    atOrigin = view.scrollY === 0 && view.scrollX === 0;
  let wholeRow = false;
  for (
    let p: HTMLElement | null = action;
    p && p !== doc.documentElement;
    p = p.parentElement
  ) {
    const r = p.getBoundingClientRect(),
      style = view.getComputedStyle(p);
    if (p.scrollTop || p.scrollLeft) atOrigin = false;
    if (p === target) wholeRow = true;
    const bounds = wholeRow ? { top, bottom, left, right } : b;
    if (
      (style.overflowY !== 'visible' &&
        (bounds.top < r.top || bounds.bottom > r.bottom)) ||
      (style.overflowX !== 'visible' &&
        (bounds.left < r.left || bounds.right > r.right))
    )
      clipped = true;
  }
  return {
    observation,
    projection,
    clipped,
    atOrigin,
    reachable,
    pass: atOrigin && !clipped && reachable && projection.status === 'fits',
  };
}

/** Compare two orders of a vertical flex stack. Blocks have fixed measured
 * heights within this topology, no collapsing margins or distributed space.
 * The target offset is relative to its own block, independent of current order. */
export function planStack(input: {
  start: number;
  preceding: number;
  gap: number;
  target: FoldObservation;
}) {
  const { start, preceding, gap, target } = input;
  finite(start);
  finite(preceding);
  finite(gap);
  const at = (offset: number) =>
    projectFold({
      ...target,
      top: offset + target.top,
      bottom: offset + target.bottom,
    });
  const preferred = at(start + preceding + gap);
  const promoted = at(start);
  // Prefer fitting without disturbing the content. Either order can still fail.
  const order =
    preferred.status === 'fits'
      ? 'original'
      : promoted.status === 'fits'
        ? 'action-first'
        : 'reflow';
  return { order, preferred, promoted, requiresMeasurement: true } as const;
}
