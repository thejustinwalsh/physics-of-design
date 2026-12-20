// Page and poster structure adapted from Vercel Labs UI SDK docs. See NOTICE.txt.
import { createRoot } from 'react-dom/client';
import {
  useState,
  useRef,
  useLayoutEffect,
  useMemo,
  type ReactNode,
  type CSSProperties,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import { createAgent } from '@ui-sdk/react/agent';
import { grid, hatch } from './home-patterns';
import { Range, Toggle, Segments } from './Controls';
import { Input } from '@ui-sdk/react/input';
import { Studio } from './Studio';
import { createTheme } from '../src/theme';
import { describeColor } from '../src/palette';
import { Bloom } from './Bloom';
import {
  createLayout,
  inspectLayout,
  inspectBounds,
  solveRole,
  contrastRatio,
  swatch,
  createDecisions,
  createVerification,
} from '../src/index';
import { useType, useWidth, useGrowth } from '../src/react';
const styles = stylex.create({
  main: {
    maxWidth: 1440,
    marginInline: 'auto',
    paddingInline: 'clamp(16px, 5vw, 86px)',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
});
const names = [
  'Layout',
  'Typography',
  'Inspection',
  'Color',
  'Decisions',
  'Verification',
];
const archive = './design-theory-spatial-0.1.0.tgz';
function Mark() {
  return (
    <a href="#top" className="logo">
      Design <b>Theory</b>
    </a>
  );
}
function Header() {
  return (
    <header {...stylex.props(styles.nav)}>
      <Mark />
      <nav>
        <a href="#studio">Themes</a>
        <a href="#layout">Behaviors</a>
        <a href="./README.txt">Docs</a>
        <a href="https://ui-sdk.dev">UI SDK ↗</a>
      </nav>
    </header>
  );
}
function Tendril({ index }: { index: number }) {
  const mirrored = index % 2 === 1;
  return (
    <svg viewBox="0 0 128 210" className="sprout" aria-hidden>
      <g transform={mirrored ? 'translate(128 0) scale(-1 1)' : undefined}>
        <path
          pathLength="1"
          d="M59 210 C-10 135 105 112 67 8"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        {Array.from({ length: 7 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              [42, 46, 60, 73, 79, 79, 73][i] +
              ' ' +
              (178 - 26 * i) +
              ') rotate(' +
              (i % 2 ? -59 : 52) +
              ') scale(' +
              (1 - i * 0.09) +
              ')'
            }
          >
            <g className="leaf" style={{ '--order': i } as CSSProperties}>
              <path
                d="M0 0 Q-24 -34 8 -57 Q27 -23 0 0"
                fill={i % 2 ? '#698633' : '#a8bf53'}
              />
              <path d="M0 0Q0 -26 8 -55" fill="none" stroke="#324c1e" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
function Hero({ hue }: { hue: number }) {
  const [value, set] = useState(72);
  const frame = useRef<HTMLDivElement>(null);
  useGrowth(frame);
  return (
    <section className="intro">
      <div className="copy">
        <h1>
          Give interfaces
          <br />
          room to <em>grow.</em>
        </h1>
        <p>
          Turn a phrase into a color system, fit real type and test layouts with
          UI SDK.
        </p>
        <div {...stylex.props(styles.row)}>
          <a className="primary" href="#studio">
            Generate a theme <span>↓</span>
          </a>
          <a href="#install" className="plain">
            Get started ↗
          </a>
        </div>
      </div>
      <div className="drawing" ref={frame}>
        <div className="paper" style={grid} />
        <i className="cross tl" />
        <i className="cross br" />
        <i className="cross tr" />
        <i className="cross bl" />
        <div className="hero-flower">
          <Bloom value={value} hue={hue} stem />
        </div>
        <div className="index">FIG. 01</div>
        <div className="hero-controls">
          <Range label="Bloom" value={value} set={set} />
        </div>
      </div>
    </section>
  );
}
function Source({ code }: { code: string }) {
  const [copied, set] = useState(false);
  return (
    <details onToggle={() => set(false)}>
      <summary>View code</summary>
      <pre>
        <code>{code}</code>
      </pre>
      <button
        onClick={async (e) => {
          const block = e.currentTarget.parentElement!.querySelector('code')!;
          try {
            await navigator.clipboard.writeText(code);
            set(true);
          } catch {
            const r = document.createRange();
            r.selectNodeContents(block);
            getSelection()?.removeAllRanges();
            getSelection()?.addRange(r);
          }
        }}
      >
        {copied ? 'Copied ✓' : 'Copy code'}
      </button>
    </details>
  );
}
function Poster({
  i,
  title,
  body,
  code,
  children,
}: {
  i: number;
  title: string;
  body: string;
  code: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useGrowth(ref);
  return (
    <section ref={ref} className={'poster p' + i} id={names[i].toLowerCase()}>
      <Tendril index={i} />
      <div className="story">
        <div className="eyebrow">
          <span>{'ABCDEF'[i]}</span> {names[i]}
        </div>
        <h2>{title}</h2>
        <p>{body}</p>
        <Source code={code} />
      </div>
      <div className="stage">
        <div className="patch" style={hatch} />
        {children}
      </div>
    </section>
  );
}
const plan = createLayout([
  { id: 'Row', columns: [126, 126, 126], gap: 12 },
  { id: 'Pair', columns: [126, 126], gap: 12 },
  { id: 'Stack', columns: [0] },
]);
function Layout() {
  const [width, set] = useState(456);
  const plate = useRef<HTMLDivElement>(null);
  const limit = Math.min(540, Math.floor(useWidth(plate)) || 540);
  const active = Math.min(width, limit);
  const result = plan(active).choice!;
  return (
    <Poster
      i={0}
      title="Let content set the breakpoint."
      body="Drag the frame narrower. Each print needs 126 pixels. When three no longer fit, the remaining prints move to a new line."
      code={`import { createLayout } from '@design-theory/spatial/layout'

const plan = createLayout([
  { id: 'Row', columns: [126,126,126], gap: 12 },
  { id: 'Pair', columns: [126,126], gap: 12 },
  { id: 'Stack', columns: [0] }
])
const { choice } = plan(456)
const columns = choice?.count ?? 1`}
    >
      <div className="plates" ref={plate}>
        <div
          className="prints"
          style={
            {
              width: active + 'px',
              maxWidth: '100%',
              '--count': result.count,
            } as CSSProperties
          }
        >
          {['Cosmos', 'Dahlia', 'Aster'].map((name, i) => (
            <div key={name}>
              <Bloom hue={[29, 78, 310][i]} value={[73, 98, 55][i]} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="tray">
        <Range
          label="Frame width"
          min={Math.min(126, limit - 1)}
          max={limit}
          value={active}
          set={set}
          suffix=" px"
        />
        <output>
          {result.id} · {result.count}{' '}
          {result.count === 1 ? 'column' : 'columns'}
        </output>
      </div>
    </Poster>
  );
}
function Typography() {
  const [text, set] = useState('Wildflower');
  const [italic, change] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const fit = useType(
    ref,
    text,
    { min: 18, max: 152, lines: 1, step: 2 },
    String(italic),
  );
  return (
    <Poster
      i={1}
      title="Fit the words you have."
      body="Edit the title or change the typeface. The browser measures each candidate size and keeps the largest one that fits."
      code={`import { useType } from '@design-theory/spatial/react'
import { useRef } from 'react'

function Title({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const fit = useType(ref, text, { min: 18, max: 152, step: 2 })
  return <h2 ref={ref} style={{ fontSize: fit?.size }}>
    {text}
  </h2>
}`}
    >
      <div className="typeproof">
        <div
          className={'sample ' + (italic ? 'italic' : '')}
          style={{ fontSize: fit?.size ?? 18 }}
          ref={ref}
        >
          {text}
        </div>
      </div>
      <div className="tray">
        <label htmlFor="title" className="row">
          Title{' '}
          <output>
            {fit ? fit.size + ' px' + (fit.fit ? '' : ' · wraps') : '—'}
          </output>
        </label>
        <Input
          id="title"
          aria-label="Title"
          maxLength={85}
          value={text}
          onValueChange={set}
        />
        <Toggle label="Newsreader Italic" value={italic} set={change} />
      </div>
    </Poster>
  );
}
function Inspection() {
  const [size, set] = useState(50);
  const ref = useRef<HTMLDivElement>(null),
    child = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const [box, read] = useState<ReturnType<typeof inspectBounds>>(null);
  useLayoutEffect(() => {
    if (ref.current && child.current)
      read(inspectBounds(ref.current, child.current));
  }, [size, width]);
  const info = inspectLayout(plan, box?.width ?? 0);
  return (
    <Poster
      i={2}
      title="See the next break."
      body="Resize the measured region. The guides read its live border box and show how far it can grow or shrink before the layout changes."
      code={`import { inspectLayout, inspectBounds } from '@design-theory/spatial/debug'
import { createLayout } from '@design-theory/spatial/layout'

const plan = createLayout([
  { id: 'Pair', columns: [126,126], gap: 12 },
  { id: 'Stack', columns: [0] }
])
function inspect(frame: Element, region: Element) {
  const box = inspectBounds(frame, region)
  return box && inspectLayout(plan, box.width)
}`}
    >
      <div className="diagram" ref={ref} style={grid}>
        <div className="region" ref={child} style={{ width: size + '%' }}>
          <output>{box?.width.toFixed(1)} px</output>
          {Array.from({ length: info.choice!.count }, (_, i) => (
            <i key={i} style={hatch} />
          ))}
        </div>
      </div>
      <div className="tray">
        <Range label="Region width" min={20} max={100} value={size} set={set} />
        <output>
          {info.choice?.id} ·{' '}
          {info.growBy !== null
            ? 'Add ' + Math.ceil(info.growBy) + ' px for ' + info.next
            : 'Shrink by up to ' + Math.floor(info.shrinkBy!) + ' px'}
        </output>
      </div>
    </Poster>
  );
}
function Color() {
  const [hue, set] = useState(338);
  const [paper, select] = useState('Cream');
  const bg = paper === 'Cream' ? '#fff6dc' : '#201724';
  const original = swatch(0.69, 0.24, hue).hex;
  const ink = solveRole(original, bg);
  return (
    <Poster
      i={3}
      title="Keep the hue. Recover contrast."
      body="Move through the color wheel. The petal keeps your original color. The label adjusts in OKLCH until the rendered hex pair reaches 4.5 to 1."
      code={`import { swatch, solveRole } from '@design-theory/spatial/palette'

const petal = swatch(0.69, 0.24, 338).hex
const ink = solveRole(petal, '#fff6dc', 4.5)
if (ink.pass) console.log(ink.hex, ink.ratio)`}
    >
      <div className="palette" style={{ background: bg, color: ink.hex }}>
        <Bloom hue={hue} />
        <em>In bloom</em>
        <output>
          {ink.hex} · {ink.ratio.toFixed(2)}∶1
        </output>
      </div>
      <div className="tray">
        <Range label="Petal hue" value={hue} max={359} set={set} suffix="°" />
        <div className="row wrap">
          <output>
            <i className="chip" style={{ background: original }} />
            {original} · {contrastRatio(original, bg).toFixed(2)}∶1
          </output>
          <Segments
            label="Paper"
            value={paper}
            options={['Cream', 'Plum']}
            set={select}
          />
        </div>
      </div>
    </Poster>
  );
}
function Decisions() {
  const machine = useMemo(
    () =>
      createDecisions({
        Layout: {
          depends: ['width'],
          choose: ({ width }) => plan(Number(width)).choice!.id,
        },
        Hue: {
          depends: ['seed'],
          choose: ({ seed }) => swatch(0.68, 0.21, Number(seed)).hex,
        },
        Ink: {
          depends: ['Hue'],
          choose: ({ Hue }) => solveRole(String(Hue), '#fff').hex,
        },
      }),
    [],
  );
  const [inputs, set] = useState({ width: 410, seed: 38 });
  const [snapshot, save] = useState(() => machine.run(inputs));
  function run(next = inputs) {
    save(machine.run(next));
    set(next);
  }
  return (
    <Poster
      i={4}
      title="Reuse a decision."
      body="Replay the same inputs. Then change one. A choice runs again only when one of its own inputs changes."
      code={`import { createDecisions } from '@design-theory/spatial/decisions'

const graph = createDecisions({
  hue: { depends: ['seed'], choose: ({ seed }) => Number(seed) % 360 }
})
graph.run({ seed: 38 })
graph.run({ seed: 38 }) // reused → ['hue']`}
    >
      <div className="nodes">
        {['Layout', 'Hue', 'Ink'].map((k, i) => (
          <div key={k}>
            <span
              style={{ background: i ? String(snapshot.values[k]) : '#dbff88' }}
            />
            <strong>{k}</strong>
            <output>{snapshot.values[k]}</output>
            <small>{snapshot.reused.includes(k) ? 'Reused' : 'Computed'}</small>
          </div>
        ))}
      </div>
      <div className="tray">
        <div className="row wrap">
          <button
            onClick={() =>
              run({ ...inputs, width: inputs.width === 410 ? 340 : 410 })
            }
          >
            Change width
          </button>
          <button
            onClick={() => run({ ...inputs, seed: (inputs.seed + 84) % 360 })}
          >
            Change hue
          </button>
          <button className="primary" onClick={() => run()}>
            Replay ↻
          </button>
        </div>
      </div>
    </Poster>
  );
}
const widths = [320, 768, 1280];
const verify = createVerification(widths.map(String), ['contained', 'fits']);
function Verification() {
  const [text, set] = useState('Primrose');
  const [revision, revise] = useState(1);
  useLayoutEffect(() => {
    const invalidate = () => revise((v) => v + 1);
    document.fonts.addEventListener('loadingdone', invalidate);
    return () => document.fonts.removeEventListener('loadingdone', invalidate);
  }, []);
  const [evidence, record] = useState<Parameters<typeof verify>[1]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const result = verify(String(revision), evidence);
  function measure() {
    const els = Array.from(ref.current!.children) as HTMLElement[];
    record(
      els.map((el) => ({
        id: String(el.clientWidth),
        revision: String(revision),
        checks: {
          contained: el.scrollWidth <= el.clientWidth,
          fits: el.scrollHeight <= el.clientHeight,
        },
      })),
    );
  }
  return (
    <Poster
      i={5}
      title="Prove it still fits."
      body="Run three browser checks against a two-line label. Change the text to invalidate the evidence, then measure again."
      code={`import { createVerification } from '@design-theory/spatial/verify'

const verify = createVerification(['320'], ['fits'])
function check(label: HTMLElement, revision: string) {
  return verify(revision, [{
    id: '320', revision,
    checks: { fits: label.scrollHeight <= label.clientHeight }
  }])
}`}
    >
      <div className="checks">
        {result.results.map((r) => (
          <div className="row" key={r.id}>
            <strong>{r.id} px</strong>
            <output data-status={r.status}>{r.status}</output>
          </div>
        ))}
      </div>
      <div className="probes" aria-hidden ref={ref}>
        {widths.map((w) => (
          <div key={w} style={{ width: w }}>
            {text}
          </div>
        ))}
      </div>
      <div className="tray">
        <label>
          Test label
          <Input
            aria-label="Test label"
            value={text}
            onValueChange={(v) => {
              set(v);
              revise(revision + 1);
            }}
          />
        </label>
        <button className="primary" disabled={!text.trim()} onClick={measure}>
          Run checks ↗
        </button>
      </div>
    </Poster>
  );
}
function App() {
  const [seed, apply] = useState('Poppy meadow');
  const hue = useMemo(
    () => describeColor(createTheme(seed).source.seed).oklch.h ?? 0,
    [seed],
  );
  return (
    <main id="top" {...stylex.props(styles.main)}>
      <Header />
      <Hero hue={hue} />
      <Studio themeName={seed} apply={apply} />
      <section className="paths">
        <h2>Where does it run?</h2>
        <div>
          <article>
            <h3>In your build</h3>
            <p>
              Ask an agent to generate a theme, compare layouts or check
              measurements. Ship the CSS. Your visitors load no library for
              these decisions.
            </p>
            <pre>design-theory theme "Poppy meadow" --css &gt; theme.css</pre>
          </article>
          <article>
            <h3>In the browser</h3>
            <p>
              This page runs the SDK as you edit. Use it when the text, color or
              container changes at runtime. For a known breakpoint, a CSS
              container query is enough.
            </p>
            <pre>
              const fit = useType(ref, title, &#123; min: 24, max: 86, lines: 2
              &#125;)
            </pre>
          </article>
        </div>
      </section>
      <div className="division">
        <span>Six behaviors</span>
        <div style={hatch} />
        <span>A — F</span>
      </div>
      <Layout />
      <Typography />
      <Inspection />
      <Color />
      <Decisions />
      <Verification />
      <section id="install">
        <Bloom hue={51} />
        <h2>
          Start <em>growing.</em>
        </h2>
        <p>Install the local package with React 19.2 and UI SDK.</p>
        <a className="primary" download href={archive}>
          Download SDK ↓
        </a>
        <a className="plain" href="./README.txt">
          Read the docs ↗
        </a>
        <pre>
          npm install ./design-theory-spatial-0.1.0.tgz
          @ui-sdk/core@0.1.0-beta.26 @ui-sdk/react@0.1.0-beta.26
        </pre>
      </section>
      <footer>
        <Mark />
        <span>
          Independent companion to <a href="https://ui-sdk.dev">UI SDK ↗</a>
        </span>
        <a href="./NOTICE.txt">Credits</a>
      </footer>
    </main>
  );
}
const root = createRoot(document.querySelector('#root')!);
root.render(<App />);
Object.assign(window, {
  agent: createAgent(),
  unmountSpatial: () => root.unmount(),
});
