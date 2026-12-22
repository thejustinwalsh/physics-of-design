import { loadType } from './fonts';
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
import { comparisonFor } from './field-projects';
import { Field } from './Field';
import { Press, Examples } from './Press';
import { typeStyles, type Density } from '../src/type';
import { grid, hatch } from './home-patterns';
import { Range, Toggle, Segments } from './Controls';
import { Input } from '@ui-sdk/react/input';
import { Sample, type SampleName } from './Code';
import { Studio } from './Studio';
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
    <header className="library-head">
      <Mark />
      <nav>
        <a href="#walkthrough">Decisions</a>
        <a href="./cases.html">Apps</a>
        <a href="./docs.html">Docs</a>
        <a href="./theory.html">Theory</a>
        <a href="./guide.html">Get started ↗</a>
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
function Poster({
  i,
  title,
  body,
  result,
  code,
  children,
}: {
  i: number;
  title: string;
  body: string;
  result: ReactNode;
  code: SampleName;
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
        <div className="decision-readout">
          <b>
            {
              [
                'createLayout',
                'useType',
                'inspectLayout',
                'solveRole',
                'createDecisions',
                'createVerification',
              ][i]
            }
          </b>
          <output>{result}</output>
        </div>
        <details>
          <summary>Use in {i === 1 ? 'React' : 'TypeScript'}</summary>
          <Sample name={code} />
        </details>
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
function Typography({ density }: { density: Density }) {
  const [text, set] = useState('Wildflower');
  const [italic, change] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const fit = useType(
    ref,
    text,
    { min: 18, max: 152, lines: 1, step: 2, rhythm: { density, weight: 450 } },
    String(italic),
  );
  return (
    <Poster
      i={1}
      title="Fit the words you have."
      body="Edit the title, then change the font. The hook tries sizes in 2px steps, resetting tracking and leading each time. Apply the first fit to your heading."
      result={
        !fit
          ? 'Enter a title.'
          : !fit.fit
            ? 'Allow a second line or widen the frame.'
            : `${fit.size}px fits on one line. ${fit.trials.length > 1 ? fit.trials.at(-2)!.size + 'px ran out of room.' : 'At the requested maximum.'}`
      }
      code="type"
    >
      <div className="typeproof">
        <div
          className={'sample ' + (italic ? 'italic' : '')}
          style={fit?.rhythm ? typeStyles(fit.rhythm).title : { fontSize: 18 }}
          ref={ref}
        >
          {text}
        </div>
      </div>
      <div className="tray">
        <a className="type-link" href="#cover-title">
          Spacing · {density} ↗
        </a>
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
  const minPercent = Math.min(99, Math.ceil((110 / (width || 550)) * 100));
  return (
    <Poster
      i={2}
      title="Inspect the print index."
      body="The original three-print study. Move the guide to find the two widths an agent should test for each change in the index."
      result={
        info.growBy !== null
          ? `Check ${Math.round((box?.width ?? 0) + info.growBy) - 1}px and ${Math.round((box?.width ?? 0) + info.growBy)}px for the switch to ${info.next}.`
          : 'Check 401px and 402px for the switch to Row.'
      }
      code="inspect"
    >
      <div className="diagram" ref={ref} style={grid}>
        <div
          className="region"
          ref={child}
          style={{ width: Math.max(minPercent, size) + '%' }}
        >
          <output>{box?.width.toFixed(1)} px</output>
          <div
            className="prints"
            style={{ '--count': info.choice!.count } as CSSProperties}
          >
            {['Cosmos', 'Dahlia', 'Aster'].map((name, i) => (
              <div key={name}>
                <Bloom hue={[29, 78, 310][i]} value={[73, 98, 55][i]} />
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="tray">
        <Range
          label="Region width"
          min={minPercent}
          max={100}
          value={Math.max(minPercent, size)}
          set={set}
        />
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
      body="Pick a petal and a paper color. Keep the original for the art. For the label, the solver adjusts lightness in OKLCH and checks the final hex pair against 4.5∶1."
      result={`${original} → ${ink.hex} · ${contrastRatio(original, bg).toFixed(2)}∶1 → ${ink.ratio.toFixed(2)}∶1`}
      code="palette"
    >
      <div className="palette" style={{ background: bg, color: ink.hex }}>
        <div className="corolla" style={{ rotate: hue / 4 + 'deg' }}>
          <Bloom hue={hue} />
        </div>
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
      body="Change the hue. Ink depends on the petal color, so it gets checked again. The layout depends on width and stays put. Replay to see which calculations you can skip."
      result={`${snapshot.reused.length} of 3 reused at ${inputs.width}px. ${snapshot.evaluated.length ? 'Recomputed ' + snapshot.evaluated.join(', ') + '.' : 'All inputs match.'}`}
      code="replay"
    >
      <div className="nodes">
        {['Layout', 'Hue', 'Ink'].map((k, i) => (
          <div key={k}>
            <span
              key={String(snapshot.values[k])}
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
      title="Catch a broken label."
      body="Run the checks, then try a long product name. Each edit expires the previous readings. Measure again to find which width needs more room."
      result={
        result.pass
          ? 'The label fits at all three widths.'
          : result.results.some((r) => r.status === 'fail')
            ? 'Reflow at ' +
              result.results
                .filter((r) => r.status === 'fail')
                .map((r) => r.id + 'px')
                .join(', ') +
              '.'
            : 'Measure the current label at 320, 768 and 1280px.'
      }
      code="verify"
    >
      <div className="checks">
        {result.results.map((r) => (
          <div className="row" key={r.id}>
            <strong>{r.id} px</strong>
            <output key={r.status} data-status={r.status}>
              {r.status}
            </output>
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
        <button
          onClick={() => {
            set(
              text === 'Primrose'
                ? 'Evening primrose, Oenothera biennis'
                : 'Primrose',
            );
            revise((v) => v + 1);
          }}
        >
          {text === 'Primrose' ? 'Try the botanical name' : 'Use short name'}
        </button>
        <button className="primary" disabled={!text.trim()} onClick={measure}>
          Run checks ↗
        </button>
      </div>
    </Poster>
  );
}
function App() {
  const [seed, apply] = useState('Poppy meadow');
  const [density, setDensity] = useState<Density>('tight');
  return (
    <main id="top" {...stylex.props(styles.main)}>
      <Header />
      <Press density={density} set={setDensity} />

      <Studio themeName={seed} apply={apply} density={density} />
      <section className="paths">
        <h2>Where does it run?</h2>
        <div>
          <article>
            <h3>In your build</h3>
            <p>
              Your agent can test one brand color against sixteen combinations
              of text, controls and backgrounds. It saves the chosen palette and
              layout in your project. Your app can ship plain CSS.
            </p>
            <Sample name="generate" />
          </article>
          <article>
            <h3>In the browser</h3>
            <p>
              The cover measures each new title in the loaded font. When a
              translation adds a line, the React hook finds the largest tested
              size that fits and returns matching spacing.
            </p>
            <Sample name="fit" />
          </article>
        </div>
      </section>
      <div className="division">
        <span>Inspect the individual tools</span>
        <div style={hatch} />
        <span>B — F</span>
      </div>
      <Typography density={density} />
      <Inspection />
      <Color />
      <Decisions />
      <Verification />

      <section className="trail">
        <small>Resources</small>
        <h2>
          Go <em>deeper.</em>
        </h2>
        <p>
          Generate CSS at build time or measure changing text in the browser.
          See how <a href="./night-signal.html">Night Signal ↗</a> adapts to the
          space available using plain React.
        </p>
        <nav>
          <a href="./theory.html">
            <small>Theory</small>Explore the equations ↗
          </a>
          <a href="./evidence.html">
            <small>Benchmarks</small>Compare the agents ↗
          </a>
          <a href="./cases.html">
            <small>Live apps</small>With and without Design Theory ↗
          </a>
          <a href="./proof.html">
            <small>Live comparison</small>Run both panels ↗
          </a>
          <a href="./guide.html">
            <small>Get started</small>Build with the SDK ↗
          </a>
        </nav>
      </section>
      <section id="install">
        <Bloom hue={51} />
        <h2>
          Add <em>Design Theory.</em>
        </h2>
        <p>Connect your agent with MCP. React and UI SDK are optional.</p>
        <a className="primary" download href={archive}>
          Download SDK ↓
        </a>
        <a className="plain" href="./docs.html">
          Read the docs ↗
        </a>
        <Sample name="install" />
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
void loadType(document).then(() => {
  root.render(
    location.pathname.endsWith('/cases.html') ||
      comparisonFor(location.pathname) ? (
      <main id="top" {...stylex.props(styles.main)}>
        <nav className="case-nav">
          <a href="./">← Design Theory</a>
          <a href="./evidence.html">All studies ↗</a>
        </nav>
        <Field />
        <Examples />
      </main>
    ) : (
      <App />
    ),
  );
  Object.assign(window, {
    agent: createAgent(),
    unmountSpatial: () => root.unmount(),
  });
});
