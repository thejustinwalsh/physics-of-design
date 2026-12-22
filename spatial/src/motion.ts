/** Drive a local reveal with viewport position, with an optional one-time bloom. */
export function observeGrowth(
  target: Element,
  draw: (progress: number) => void,
  {
    once = false,
    start = 0.94,
    end = 0.52,
  }: { once?: boolean; start?: number; end?: number } = {},
) {
  const view = target.ownerDocument.defaultView;
  if (!view || !Number.isFinite(start) || !Number.isFinite(end) || start <= end)
    throw RangeError('Invalid growth range');
  const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    last = -1;
  function update() {
    frame = 0;
    const position = target.getBoundingClientRect().top / view!.innerHeight;
    const next = motion.matches
      ? 1
      : Math.max(
          once ? last : 0,
          Math.min(1, (start - position) / (start - end)),
        );
    if (next !== last) {
      last = next;
      draw(next);
    }
  }
  function queue() {
    if (!frame) frame = view!.requestAnimationFrame(update);
  }
  const resize = new ResizeObserver(queue);
  resize.observe(target);
  view.addEventListener('scroll', queue, { passive: true, capture: true });
  view.addEventListener('resize', queue);
  motion.addEventListener('change', queue);
  update();
  return () => {
    resize.disconnect();
    view.removeEventListener('scroll', queue, true);
    view.removeEventListener('resize', queue);
    motion.removeEventListener('change', queue);
    view.cancelAnimationFrame(frame);
  };
}
