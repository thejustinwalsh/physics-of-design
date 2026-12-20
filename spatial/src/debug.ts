import { type LayoutResult, length } from './layout.js';
export function inspectLayout(
  resolve: (width: number) => LayoutResult,
  width: number,
) {
  const result = resolve(width);
  const index = result.alternatives.findIndex(
    (a) => a.id === result.choice?.id,
  );
  const tighter = result.alternatives
    .slice(0, index < 0 ? undefined : index)
    .sort((a, b) => b.slack - a.slack)[0];
  return {
    ...result,
    shrinkBy: result.choice?.slack ?? null,
    growBy: tighter ? -tighter.slack : null,
    next: tighter?.id ?? null,
  };
}
/** Bounding boxes relative to the current frame. Re-read after a change to geometry. */
export function inspectBounds(frame: Element, child: Element) {
  if (
    !frame.isConnected ||
    !frame.contains(child) ||
    !child.getClientRects().length ||
    !frame.getClientRects().length
  )
    return null;
  const a = frame.getBoundingClientRect(),
    b = child.getBoundingClientRect();
  const left = b.left - a.left,
    top = b.top - a.top,
    right = a.right - b.right,
    bottom = a.bottom - b.bottom;
  return {
    left,
    top,
    right,
    bottom,
    width: length(b.width),
    height: length(b.height),
    overflow: Math.max(0, -left, -right, -top, -bottom),
  };
}
