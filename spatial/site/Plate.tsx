import { memo, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Bloom } from './Bloom';
import { compose, type PrintFits } from './compose-prints';
import {
  flowers,
  prints,
  printTitle,
  type Edition,
  type Report,
} from './print-data';

const Illustration = memo(Bloom);
const colors = prints.plan.colors;

function savePrint(root: HTMLElement, name: string, paper: string) {
  const document = root.ownerDocument;
  const el = root
    .querySelector<SVGSVGElement>('.plate-art .bloom')!
    .cloneNode(true) as SVGSVGElement;

  el.setAttribute('width', '1620');
  el.setAttribute('height', '1590');
  const background = document.createElementNS(el.namespaceURI, 'rect');
  for (const [key, value] of Object.entries({
    width: '100%',
    height: '100%',
    fill: paper,
  }))
    background.setAttribute(key, value);
  el.prepend(background);
  const href = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(el)], {
      type: 'image/svg+xml',
    }),
  );
  const link = document.createElement('a');
  link.href = href;
  link.download = name + '.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
export const Plate = memo(function Plate({
  edition,
  onChange,
  onReport,
  viewport,
}: {
  edition: Edition;
  onChange: (next: Edition) => void;
  onReport?: (report: Report) => void;
  viewport?: number;
}) {
  const root = useRef<HTMLElement>(null);
  const fits = useRef<PrintFits>(new Map());
  const { index, long, guides } = edition;
  const f = flowers[index],
    num = '0' + (index + 1);
  // Reset the preview only when changing devices, never on a flower click.
  useLayoutEffect(() => {
    if (viewport !== undefined)
      root.current!.ownerDocument.defaultView!.scrollTo({
        top: 0,
        behavior: 'instant',
      });
  }, [viewport]);
  useLayoutEffect(() => {
    const el = root.current!;
    const doc = el.ownerDocument;
    const view = doc.defaultView!;
    // The host sets the iframe size in the same commit as the new edition.
    // Flush that size before reading viewport units in the child document.
    view.frameElement?.getBoundingClientRect();
    let frame = 0;
    let active = true;
    function update() {
      if (!active || !el.isConnected) return;
      // Discard old rectangles before reading overflow at the new size.
      const overlay = el.querySelector<HTMLElement>('.guides')!;
      overlay.hidden = true;
      const result = compose(el, edition, fits.current);
      const read = (selector: string) =>
        el.querySelector<HTMLElement>(selector)!;
      const base = el.getBoundingClientRect();
      for (const [selector, label] of [
        ['.plate-art', 'Artwork'],
        ['h1', 'Title'],
        ['[data-action]', 'Action'],
      ]) {
        const r = read(selector).getBoundingClientRect(),
          guide = read('[data-for="' + label + '"]');
        Object.assign(guide.style, {
          top: r.y - base.y + 'px',
          left: r.x - base.x + 'px',
          width: r.width + 'px',
          height: r.height + 'px',
        });
        guide.dataset.label =
          label + ' · ' + Math.round(r.width) + ' × ' + Math.round(r.height);
      }
      overlay.hidden = !guides;
      el.dataset.ready = 'true';
      (view as Window & { printReport?: Report }).printReport = result;
      onReport?.(result);
    }
    let lastWidth = view.innerWidth,
      lastHeight = view.innerHeight;
    const schedule = () => {
      if (lastWidth === view.innerWidth && lastHeight === view.innerHeight)
        return;
      lastWidth = view.innerWidth;
      lastHeight = view.innerHeight;
      view.cancelAnimationFrame(frame);
      frame = view.requestAnimationFrame(update);
    };
    const refresh = () => {
      fits.current.clear();
      update();
    };
    // Compose on mount as well as on edits. Waiting for fonts.ready here
    // would expose the unmeasured poster and trigger a second layout.
    update();
    doc.fonts.addEventListener('loadingdone', refresh);
    if (viewport === undefined) {
      view.addEventListener('resize', schedule);
      view.visualViewport?.addEventListener('resize', schedule);
    }
    return () => {
      active = false;
      view.cancelAnimationFrame(frame);
      doc.fonts.removeEventListener('loadingdone', refresh);
      view.removeEventListener('resize', schedule);
      view.visualViewport?.removeEventListener('resize', schedule);
    };
  }, [edition, viewport, onReport]);
  return (
    <main
      className="print-room"
      ref={root}
      style={
        {
          '--paper': f.paper,
          '--plate-ink': f.line,
          '--accent': colors.action,
          '--label': colors.onAction,
          '--margin': prints.result.handoff.gap + 'px',
        } as CSSProperties
      }
    >
      <div className="print-head">
        <strong>
          Flora <i>✳</i> Press
        </strong>
        <span>Night Garden &nbsp; / &nbsp; Vol. 08</span>
      </div>
      <div className="collection">
        <div className="plate-art">
          <svg
            className="engraving"
            viewBox="-280 -280 560 560"
            fill="none"
            aria-hidden
          >
            <circle r="242" />
            <circle r="225" strokeDasharray="1 6" strokeWidth="6" />
            {Array.from({ length: 54 }, (_, i) => (
              <ellipse
                key={i}
                rx="204"
                ry="239"
                transform={'rotate(' + (i * 360) / 54 + ')'}
              />
            ))}
          </svg>
          <Illustration
            key={index}
            form={f.name}
            stem
            hue={f.hue}
            value={f.open}
          />
          <span>Fig. {num}</span>
          <i>{f.latin}</i>
        </div>
        <section className="plate-notes">
          <div className="plate-no">
            Botanical prints &nbsp; / &nbsp; {num} of 03
          </div>
          <div className="caption">
            <h1>{printTitle(f.name, long)}</h1>
            <p>{f.copy}</p>
          </div>
          <button
            data-action
            onClick={() => savePrint(root.current!, f.name, f.paper)}
          >
            Download print <span>SVG &nbsp; ↓</span>
          </button>
        </section>
        <nav className="print-list" aria-label="Choose a print">
          {flowers.map((flower, i) => (
            <button
              key={flower.name}
              aria-pressed={index === i}
              onClick={() => onChange({ ...edition, index: i })}
            >
              <i style={{ background: flower.paper }}>
                <img
                  className="bloom"
                  src={'./' + flower.name + '.png'}
                  alt=""
                  width="320"
                  height="320"
                />
              </i>
              <span>{flower.name}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="guides" hidden={!guides} aria-hidden>
        {['Artwork', 'Title', 'Action'].map((label) => (
          <span key={label} data-for={label} />
        ))}
      </div>
    </main>
  );
});
