import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Bloom } from './Bloom';
import { fitText } from '../src/type';
import { swatch, solveRole, relativeLuminance } from '../src/palette';

const root = createRoot(document.querySelector('main'));
const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
function Engraving({ art }) {
  return (
    <svg
      className="lines"
      width="1200"
      height="630"
      fill="none"
      stroke="currentColor"
    >
      <g transform="translate(943 316)">
        {art === 'grid'
          ? series(21, (i) => (
              <path
                key={i}
                d={
                  'M-375 ' +
                  (i * 36 - 360) +
                  'h730 M' +
                  (i * 36 - 360) +
                  ' -360v730'
                }
                opacity=".38"
              />
            ))
          : art === 'spiral'
            ? series(330, (i) => {
                const t = i * 2.399963,
                  r = 22 * Math.sqrt(i);
                return (
                  <ellipse
                    key={i}
                    transform={'rotate(' + (t * 180) / Math.PI + ')'}
                    cx={r}
                    rx={3 + i * 0.046}
                    ry={2 + i * 0.024}
                    fill="currentColor"
                    stroke="none"
                  />
                );
              })
            : series(68, (i) => (
                <ellipse
                  key={i}
                  rx={art === 'rings' ? 60 + i * 5 : 360}
                  ry={
                    art === 'rings' ? 60 + i * 5 : 195 + 28 * Math.sin(i * 0.37)
                  }
                  transform={'rotate(' + (i * 180) / 68 + ')'}
                  strokeWidth={art === 'rings' ? 1.55 : 1.03}
                />
              ))}
      </g>
    </svg>
  );
}
function Art({ art, hue, images }) {
  const flower = (x, y, width, form, h, angle = 0, stem = false) => (
    <div
      className="flower"
      style={{
        left: x,
        top: y,
        width,
        transform: 'translate(-50%,-50%) rotate(' + angle + 'deg)',
      }}
    >
      <Bloom form={form} value={100} hue={h} stem={stem} />
    </div>
  );
  if (art === 'app')
    return (
      <>
        {flower(1130, 106, 415, 'Dahlia', hue)}
        {flower(765, 592, 374, 'Cosmos', hue + 18)}
        <div className={'screens count' + images.length}>
          {images.map((src, i) => (
            <img key={i} src={src} />
          ))}
        </div>
      </>
    );
  if (art === 'bouquet')
    return (
      <>
        {flower(1040, 53, 507, 'Aster', 300)}
        {flower(1090, 531, 544, 'Dahlia', 354)}
        {flower(834, 303, 506, 'Cosmos', hue, -15, true)}
      </>
    );
  if (art === 'split')
    return (
      <>
        {flower(943, 315, 687, 'Cosmos', hue)}
        <div className="slice">{flower(943, 315, 687, 'Dahlia', hue - 70)}</div>
      </>
    );
  if (art === 'stem') return flower(882, 351, 654, 'Dahlia', hue, 12, true);
  if (art === 'grid')
    return (
      <>
        {flower(810, 172, 308, 'Aster', hue)}
        {flower(1078, 165, 274, 'Cosmos', hue + 28)}
        {flower(814, 426, 235, 'Cosmos', hue + 48)}
        {flower(1071, 459, 379, 'Dahlia', hue)}
      </>
    );
  if (art === 'rings')
    return (
      <>
        {flower(947, 312, 480, 'Dahlia', hue)}
        {flower(1189, 570, 346, 'Aster', hue - 37)}
        {flower(694, 72, 206, 'Cosmos', hue + 28)}
      </>
    );
  if (art === 'spiral') return flower(941, 315, 492, 'Aster', hue);
  return flower(958, 314, 755, 'Cosmos', hue, -15, true);
}
function Seal() {
  return (
    <svg width="43" height="43" viewBox="-22 -22 44 44" fill="var(--accent)">
      {series(12, (i) => (
        <ellipse
          key={i}
          rx="3.5"
          ry="9"
          cy="-12"
          transform={'rotate(' + i * 30 + ')'}
        />
      ))}
    </svg>
  );
}
window.draw = async (data, plan, images) => {
  const { slug, paper, first, last, caption, hue, art } = data;
  const { type, pad, gap, title } = plan;
  const dark = relativeLuminance(paper) < 0.3;
  const ink = solveRole(dark ? '#fff6e8' : '#29142c', paper, 7);
  const accent = solveRole(
    swatch(dark ? 0.775 : 0.54, 0.204, hue).hex,
    paper,
    5,
  );
  const lead = slug === 'index';
  flushSync(() =>
    root.render(
      <article
        style={{
          '--ink': ink.hex,
          '--accent': accent.hex,
          background: paper,
          padding: pad * 2 + 'px ' + pad * 3 + 'px',
          '--weight': type.weight,
          '--tracking': type.trackingEm + 'em',
          '--leading': type.leading,
          '--gap': gap + 'px',
        }}
      >
        <Engraving art={art} />
        <Art {...data} images={images} />
        <section>
          <header>
            <Seal />
            {lead ? (
              <span className="mono">Night Garden</span>
            ) : (
              <span>
                Design <em>Theory</em>
              </span>
            )}
          </header>
          <div className="heading">
            <div>{first}</div>
            <em>{last}</em>
          </div>
          <footer>
            <span>{caption}</span>
          </footer>
        </section>
      </article>,
    ),
  );
  await Promise.all([...document.fonts].map((f) => f.load()));
  await Promise.all([...document.images].map((i) => i.decode()));
  const sizes = [];
  for (const line of document.querySelectorAll('.heading>*')) {
    const result = fitText(line, {
      min: 68,
      max: lead ? title + 36 : title + 12,
      step: 1,
    });
    if (!result.fit) throw Error('Title overflow ' + slug);
    sizes.push(
      Math.floor(
        (result.size *
          parseFloat(getComputedStyle(line.parentElement).fontSize)) /
          parseFloat(getComputedStyle(line).fontSize),
      ),
    );
  }
  const heading = document.querySelector('.heading');
  heading.style.fontSize = Math.min(...sizes) + 'px';
  const footer = document.querySelector('footer span');
  const label = fitText(footer, { min: 20, max: type.body + 4 });
  if (!label.fit || !ink.pass || !accent.pass)
    throw Error('Check caption and contrast for ' + slug);
  footer.style.fontSize = label.size + 'px';
  const bounds = Array.from(
    document.querySelectorAll('header,.heading>*,footer span'),
    (el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const { x, y, right, bottom } = r.getBoundingClientRect();
      if (
        x < 36 ||
        right > 644 ||
        y < 24 ||
        bottom > 612 ||
        el.scrollWidth > el.clientWidth + 1
      )
        throw Error(
          'Poster geometry ' +
            slug +
            ' ' +
            el.textContent +
            ' ' +
            JSON.stringify([x, y, right, bottom]),
        );
      return [x, y, right, bottom];
    },
  );
  return { sizes, caption: label.size, bounds, ink, accent };
};
