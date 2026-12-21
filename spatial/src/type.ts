export * from './rhythm.js';
import { typeRhythm, type RhythmOptions } from './rhythm.js';
import { length } from './layout.js';
export type TypeOptions = {
  min: number;
  max: number;
  lines?: number;
  step?: number;
  rhythm?: RhythmOptions;
  maxHeight?: number;
};
export type Reading = { lines: number; width: number; height?: number };
/** Descending finite search includes both endpoints and tolerates discontinuous shaping. */
export function createType({
  min,
  max,
  lines = 1,
  step = 1,
  maxHeight,
}: TypeOptions) {
  if (!(
    (maxHeight === undefined || length(maxHeight) > 0) &&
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
      if (
        maxHeight !== undefined &&
        (r.height === undefined || !length(r.height))
      )
        throw Error('Expected measured height');
      const trial = {
        size,
        width: length(r.width),
        lines: r.lines,
        ...(r.height !== undefined ? { height: length(r.height) } : {}),
      };
      trials.push(trial);
      if (
        trial.width <= width &&
        trial.lines <= lines &&
        (maxHeight === undefined || r.height! <= maxHeight)
      )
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
    parseFloat(css.width) -
    (css.boxSizing === 'border-box'
      ? parseFloat(css.borderLeftWidth) +
        parseFloat(css.borderRightWidth) +
        parseFloat(css.paddingLeft) +
        parseFloat(css.paddingRight)
      : 0);
  if (!Number.isFinite(width) || width <= 0) throw Error('No available width');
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
    'font-size-adjust',
    'word-spacing',
    'text-indent',
    'line-break',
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
    lineHeight:
      css.lineHeight === 'normal'
        ? 'normal'
        : String(parseFloat(css.lineHeight) / parseFloat(css.fontSize)),
    transition: 'none',
    animation: 'none',
    transform: 'none',
    letterSpacing: tracking + 'em',
  });
  probe.textContent = element.textContent;
  doc.body.append(probe);
  try {
    const result = createType(options)(width, (size) => {
      if (options.rhythm) {
        const r = typeRhythm(size, options.rhythm);
        s.letterSpacing = r.trackingEm + 'em';
        s.lineHeight = String(r.leading);
        s.fontWeight = String(r.weight);
      }
      s.fontSize = size + 'px';
      // Line boxes may include glyph overhang or collapsed whitespace. Use the same scroll extent as the containing block.
      const height = () => probe.getBoundingClientRect().height;
      const h = height();
      const lh = view.getComputedStyle(probe).lineHeight;
      let lineHeight = parseFloat(lh);
      if (lh === 'normal') {
        const wrap = s.whiteSpace;
        s.whiteSpace = 'nowrap';
        lineHeight = height();
        s.whiteSpace = wrap;
      }
      const lines = Math.round(h / lineHeight);
      if (options.rhythm && lines > 2)
        s.lineHeight = String(typeRhythm(size, options.rhythm, lines).leading);
      return {
        lines,
        height: height(),
        width: width + Math.max(0, probe.scrollWidth - probe.clientWidth),
      };
    });
    return {
      ...result,
      rhythm: options.rhythm
        ? typeRhythm(result.size, options.rhythm, result.lines)
        : undefined,
    };
  } finally {
    probe.remove();
  }
}

/** Read plain, untransformed sibling blocks after fonts settle. A CSS line
 * box count is valid only for uniform explicit leading and an auto-height title. */
export function readTypography(title: HTMLElement, body: HTMLElement) {
  const view = title.ownerDocument.defaultView;
  if (
    !view ||
    !title.isConnected ||
    !body.isConnected ||
    !title.parentElement ||
    title.parentElement !== body.parentElement ||
    title.children.length ||
    !title.textContent?.trim() ||
    !body.textContent?.trim()
  )
    throw Error('Expected mounted heading and body siblings');
  const a = view.getComputedStyle(title),
    b = view.getComputedStyle(body);
  const metrics = (el: HTMLElement, style: CSSStyleDeclaration) => {
    if (
      !el.getClientRects().length ||
      !el.clientWidth ||
      style.visibility !== 'visible' ||
      style.lineHeight === 'normal' ||
      style.transform !== 'none'
    )
      throw Error('Expected visible text with explicit leading');
    const size = parseFloat(style.fontSize),
      leading = parseFloat(style.lineHeight);
    const height =
      el.getBoundingClientRect().height -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom) -
      parseFloat(style.borderTopWidth) -
      parseFloat(style.borderBottomWidth);
    if (!height || !leading || !size) throw Error('Cannot measure text');
    return {
      size,
      leading: leading / size,
      tracking: (parseFloat(style.letterSpacing) || 0) / size,
      lines: Math.round(height / leading),
    };
  };
  const h = metrics(title, a),
    p = metrics(body, b);
  return {
    title: h.size,
    lines: h.lines,
    weight: Number(a.fontWeight),
    trackingEm: h.tracking,
    leading: h.leading,
    body: p.size,
    bodyLeading: p.leading,
    bodyTrackingEm: p.tracking,
    gap:
      body.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
    intact: [title, body].every(
      (el) =>
        el.scrollWidth <= el.clientWidth + 1 &&
        el.scrollHeight <= el.clientHeight + 1,
    ),
  };
}
