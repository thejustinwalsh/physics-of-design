import { length } from './layout.js';
export type TypeOptions = {
  min: number;
  max: number;
  lines?: number;
  step?: number;
};
export type Reading = { lines: number; width: number };
/** Descending finite search includes both endpoints and tolerates discontinuous shaping. */
export function createType({ min, max, lines = 1, step = 1 }: TypeOptions) {
  if (!(
    length(min) > 0 &&
    length(max) >= min &&
    length(step) > 0 &&
    Number.isInteger(lines) &&
    lines > 0 &&
    (max - min) / step <= 2048
  ))
    throw RangeError('Invalid type range');
  return (width: number, read: (size: number) => Reading) => {
    length(width);
    const trials = [];
    for (let i = 0; i <= Math.ceil((max - min) / step); i++) {
      const size = Math.max(min, max - i * step);
      const r = read(size);
      if (!Number.isInteger(r.lines) || r.lines < 1)
        throw Error('Unmeasured type');
      const trial = { size, width: length(r.width), lines: r.lines };
      trials.push(trial);
      if (trial.width <= width && trial.lines <= lines)
        return { fit: true, ...trial, trials };
    }
    return { fit: false, ...trials[trials.length - 1], trials };
  };
}
/** Plain text only. Measure in the same DOM context. Call after fonts load. */
export function fitText(element: HTMLElement, options: TypeOptions) {
  const doc = element.ownerDocument,
    view = doc.defaultView;
  if (
    !view ||
    !element.isConnected ||
    element.children.length ||
    !element.textContent?.trim()
  )
    throw Error('Expected mounted plain text');
  const css = view.getComputedStyle(element);
  const width =
    element.clientWidth -
    parseFloat(css.paddingLeft) -
    parseFloat(css.paddingRight);
  if (width <= 0) throw Error('No available width');
  const probe = element.cloneNode(false) as HTMLElement;
  probe.removeAttribute('id');
  probe.setAttribute('aria-hidden', 'true');
  const s = probe.style;
  for (const k of [
    'font-family',
    'font-weight',
    'font-style',
    'font-stretch',
    'font-variation-settings',
    'font-feature-settings',
    'font-kerning',
    'font-optical-sizing',
    'text-transform',
    'text-align',
    'direction',
    'word-break',
    'overflow-wrap',
    'white-space',
    'hyphens',
    'text-wrap',
  ])
    s.setProperty(k, css.getPropertyValue(k));
  const tracking =
    css.letterSpacing === 'normal'
      ? 0
      : parseFloat(css.letterSpacing) / parseFloat(css.fontSize);
  Object.assign(s, {
    position: 'fixed',
    left: 0,
    top: 0,
    display: 'block',
    pointerEvents: 'none',
    visibility: 'hidden',
    background: 'none',
    width: width + 'px',
    minWidth: 0,
    maxWidth: 'none',
    height: 'auto',
    margin: 0,
    padding: 0,
    border: 0,
    lineHeight: '1.2',
    transition: 'none',
    animation: 'none',
    transform: 'none',
    letterSpacing: tracking + 'em',
  });
  probe.textContent = element.textContent;
  doc.body.append(probe);
  try {
    return createType(options)(width, (size) => {
      s.fontSize = size + 'px';
      // Line boxes may include glyph overhang or collapsed whitespace. Use the same scroll extent as the containing block.
      const lines = Math.round(
        probe.getBoundingClientRect().height /
          parseFloat(view.getComputedStyle(probe).lineHeight),
      );
      return {
        lines,
        width: width + Math.max(0, probe.scrollWidth - probe.clientWidth),
      };
    });
  } finally {
    probe.remove();
  }
}
