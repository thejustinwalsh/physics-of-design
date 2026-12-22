import { createRoot } from 'react-dom/client';
import { useState, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Bloom } from './Bloom';
import { compose } from './compose-prints';
import { flowers, prints, type Edition, type Report } from './print-data';

const params = new URLSearchParams(location.search);
const initial: Edition = {
  index: Math.max(
    0,
    flowers.findIndex((f) => f.name === params.get('print')),
  ),
  artFirst: params.has('art'),
  long: params.has('long'),
  draft: params.has('draft'),
  guides: params.has('guides'),
};
const colors = prints.plan.colors;

function savePrint(root: HTMLElement, name: string, paper: string) {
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
function Plate() {
  const [edition, set] = useState(initial);
  const root = useRef<HTMLElement>(null);
  const { index, long, guides } = edition;
  const f = flowers[index],
    num = '0' + (index + 1);
  useLayoutEffect(() => {
    const el = root.current!;
    let live = true,
      frame = 0;
    function update() {
      if (!live) return;
      // Discard old rectangles before reading overflow at the new size.
      const overlay = el.querySelector<HTMLElement>('.guides')!;
      overlay.hidden = true;
      const result = compose(el, edition);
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
      if (window.parent !== window)
        window.parent.postMessage(
          { kind: 'print-reading', result },
          location.origin,
        );
      (window as Window & { printReport?: Report }).printReport = result;
    }
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onCommand = (e: MessageEvent) => {
      if (
        e.origin === location.origin &&
        e.source === window.parent &&
        e.data?.kind === 'print-change' &&
        flowers[e.data.edition?.index]
      )
        set(e.data.edition);
    };
    window.addEventListener('message', onCommand);
    window.addEventListener('resize', schedule);
    document.fonts.addEventListener('loadingdone', schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    void document.fonts.ready.then(() => {
      if (live) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        update();
      }
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      document.fonts.removeEventListener('loadingdone', schedule);
      window.visualViewport?.removeEventListener('resize', schedule);
      window.removeEventListener('message', onCommand);
    };
  }, [edition]);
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
        <div className="plate-art" key={index}>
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
          <Bloom form={f.name} stem hue={f.hue} value={f.open} />
          <span>Fig. {num}</span>
          <i>{f.latin}</i>
        </div>
        <section className="plate-notes">
          <div className="plate-no">
            Botanical prints &nbsp; / &nbsp; {num} of 03
          </div>
          <div className="caption">
            <h1>{long ? f.name + ' in the last light of summer' : f.name}</h1>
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
              onClick={() => {
                set({ ...edition, index: i });
                if (window.parent !== window)
                  window.parent.postMessage(
                    { kind: 'print-select', index: i },
                    location.origin,
                  );
              }}
            >
              <i style={{ background: flower.paper }}>
                <Bloom
                  form={flower.name}
                  hue={flower.hue}
                  value={flower.open}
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
}
createRoot(document.querySelector('#root')!).render(<Plate />);
