import {
  memo,
  useRef,
  useState,
  useMemo,
  useLayoutEffect,
  useSyncExternalStore,
} from 'react';
import { Collection } from './Collection';
import { Bloom } from './Bloom';
import { Segments, Range } from './Controls';
import { useType, useWidth } from '../src/react';
import {
  typeRhythm,
  typeStyles,
  type Density,
  typographyCSS,
} from '../src/type';

import { describeColor } from '../src/palette';

import {
  coverGraph,
  decide,
  editions,
  layouts,
  measureCover,
  plans,
  recall,
  recipes,
  storageKey,
  tempos,
  type Brief,
} from './cover';
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const subscribe = (notify: () => void) => {
  preference.addEventListener('change', notify);
  return () => preference.removeEventListener('change', notify);
};
const CoverBloom = memo(Bloom);
const steps = ['Original', 'Violet', 'Quiet'];
export function Press({
  density,
  set,
}: {
  density: Density;
  set: (d: Density) => void;
}) {
  const [brief, update] = useState(recipes[0]);
  const [saved, remember] = useState(recall);
  const [storageError, failed] = useState(false);

  const [replay, animate] = useState(0);
  const [event, announce] = useState('');
  const { edition, title, bloom, layout, tempo } = brief;
  const reduced = useSyncExternalStore(subscribe, () => preference.matches);
  const ref = useRef<HTMLHeadingElement>(null);
  const frame = useRef<HTMLElement>(null);
  const width = useWidth(frame);
  const [graph] = useState(coverGraph);
  const [decision, commit] = useState(() =>
    decide(coverGraph(), brief, 0, reduced),
  );
  // Commit cache changes only for renders that reach the page. The Bloom
  // scrubber changes the illustration directly, independent of these choices.
  useLayoutEffect(() => {
    if (width) commit(decide(graph, { ...brief, density }, width, reduced));
  }, [edition, title, density, layout, tempo, width, reduced, graph]);
  const {
    colors: { paper, pigment, ink },
    duration,
    rhythm,
    max,
  } = decision;
  const theme = editions[edition][0];
  const hue = useMemo(() => describeColor(pigment).oklch.h ?? 30, [pigment]);
  const fit = useType(ref, title, { min: 26, max, lines: 2, step: 2, rhythm });
  const rejected = fit?.fit ? fit.trials.at(-2) : undefined;
  const type = fit?.rhythm ?? typeRhythm(48, rhythm);
  const style = typeStyles(type);
  const [receipt, record] = useState<ReturnType<typeof measureCover>>();
  const revision = JSON.stringify([
    edition,
    title,
    density,
    layout,
    tempo,
    width,
    reduced,
    decision.layout,
    duration,
    type.title,
  ]);
  useLayoutEffect(() => {
    const root = frame.current;
    if (!root || !fit || !title.trim() || !width) {
      record(undefined);
      return;
    }
    const read = () => record(measureCover(root, decision, revision));
    read();
    const observer = new ResizeObserver(read);
    observer.observe(root);
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [revision, fit, decision, replay]);
  function change(delta: Partial<Brief>) {
    const next = { ...brief, ...delta };
    set(next.density);
    update(next);
    announce('');
  }
  function run(i: number) {
    change(recipes[i]);
    animate((n) => n + 1);
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(brief));
      remember(brief);
      announce('Saved on this device.');
      failed(false);
    } catch {
      failed(true);
    }
  }

  // Scrubbing the illustration must not reflow the controls above a captured pointer.
  const matched = recipes.findIndex(
    (item) =>
      item.title === title &&
      item.density === density &&
      item.edition === edition &&
      item.layout === layout &&
      item.tempo === tempo,
  );
  const original = plans[edition];
  const keep = decision.reused;
  const download = () => {
    const css =
      '/* Supply the Newsreader italic face in your app. */\n.story h2 { font-family: "Newsreader", serif; font-style: italic; }\n' +
      typographyCSS(type);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    a.download = 'typography.css';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const renderCover = (mini: boolean) => (
    <article
      ref={mini ? undefined : frame}
      className={mini ? 'cover miniature' : 'cover'}
      aria-label={mini ? undefined : 'Live book cover'}
      data-layout={decision.layout}
      data-still={!duration}
      style={
        {
          backgroundColor: paper,
          '--paper': paper,
          '--pigment': pigment,
          '--ink-title': ink,
          '--duration': duration + 'ms',
          '--separation': original.handoff.gap + 'px',
        } as React.CSSProperties
      }
    >
      <div className="imprint">
        <span>
          FLORA <i>✳</i> PRESS
        </span>
        <span className="edition">
          NO. 08 &nbsp; / &nbsp; {theme.toUpperCase()}
        </span>
      </div>
      <div className="composition">
        <div className="cover-art" aria-hidden="true">
          <div className="orbits" />
          <div className="hero-flower" key={replay}>
            <CoverBloom hue={hue} value={bloom} />
          </div>
        </div>
        <div className="cover-type" style={style.group}>
          <h2 ref={mini ? undefined : ref} style={style.title}>
            {title}
          </h2>
          <p style={style.body}>
            A field guide to flowers that wait for the last light of day.
          </p>
        </div>
      </div>
      {mini ? (
        <div className="slider-space" />
      ) : (
        <div className="hero-controls">
          <Range
            label="Bloom"
            value={bloom}
            set={(v) => change({ bloom: v })}
          />
        </div>
      )}
    </article>
  );
  const [bounds, setBounds] = useState({ width: 1, height: 1 });
  useLayoutEffect(() => {
    const root = frame.current!;
    const read = () => {
      const { width, height } = root.getBoundingClientRect();
      setBounds((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(root);
    return () => observer.disconnect();
  }, [revision]);
  const preview = useRef<HTMLElement>(null);
  const space = useWidth(preview);
  const scale = Math.min(
    (space || 1) / bounds.width,
    (innerWidth <= 740 ? 112 : 410) / bounds.height,
    1,
  );
  return (
    <>
      <section className="intro press" aria-label="Design Theory walkthrough">
        <div className="copy">
          <small className="sup">
            <i /> Design tools for coding agents
          </small>
          <h1>
            Big type.
            <br />
            <em>Small screens.</em>
          </h1>
          <p>
            Design Theory gives coding agents the measurements to pull off
            ambitious layouts. Fit the real headline, protect the artwork and
            keep the main action in reach across screens.
          </p>
          <div className="press-links">
            <a className="primary" href="./guide.html">
              Set up your agent <span>↗</span>
            </a>
            <a className="plain" href="#layout">
              See it work ↓
            </a>
          </div>
          <div className="edits" role="group" aria-label="Cover editions">
            {steps.map((name, i) => (
              <button
                key={name}
                className="revision"
                aria-pressed={matched === i}
                onClick={() => run(i)}
              >
                <i style={{ background: plans[i].colors.action }} />
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="press-out" id="cover">
          {renderCover(false)}
          <div className="press-readout">
            <output>
              {fit ? (
                <>
                  {type.title}px · {fit.lines}{' '}
                  {fit.lines === 1 ? 'line' : 'lines'}
                  {fit.fit ? '' : ' · reflow'}
                </>
              ) : (
                'Enter a title'
              )}
            </output>
            <button onClick={() => animate((n) => n + 1)} disabled={!duration}>
              {reduced
                ? 'Reduced motion'
                : duration
                  ? 'Replay bloom ↻'
                  : 'Still cover'}
            </button>
          </div>
        </div>
      </section>
      <Collection />
      <section id="walkthrough" className="ledger">
        <div className="ledger-head">
          <div>
            <small className="sup">
              Night Garden &nbsp; / &nbsp; Live measurements
            </small>
            <h2>
              One cover. <em>Four decisions.</em>
            </h2>
          </div>
          <output className="checks" data-pass={receipt?.pass}>
            {!receipt
              ? 'Waiting for a title'
              : receipt.pass
                ? '✓ 4 of 4 checks passed'
                : Object.values(receipt.checks).filter(Boolean).length +
                  ' of 4 checks passed'}
          </output>
        </div>
        <p className="explain">
          Try a longer title. The browser tests sizes from large to small,
          adjusting tracking and line height at each step. Change the ink and
          the agent can reuse that fit.
        </p>
        <div className="work-area">
          <aside
            ref={preview}
            className="live-proof"
            aria-label="Current cover preview"
          >
            <div
              className="proof-crop"
              aria-hidden="true"
              inert
              style={{
                width: bounds.width * scale,
                height: bounds.height * scale,
              }}
            >
              <div
                className="press"
                style={{
                  width: bounds.width,
                  transform: 'scale(' + scale + ')',
                }}
              >
                {renderCover(true)}
              </div>
            </div>
            <div className="proof-caption">
              <small className="sup">Live cover</small>
              <a href="#cover" onClick={() => animate((n) => n + 1)}>
                Full size ↑
              </a>
            </div>
          </aside>
          <div className="work-controls">
            <div className="decision-labels">
              <span>Design choice</span>
              <span>Adjust</span>
              <span>Measured in this browser</span>
              <span>Last change</span>
            </div>
            {(['Typography', 'Color', 'Layout', 'Motion'] as const).map(
              (name, i) => (
                <div className="decision" data-choice={name} key={name}>
                  <strong>
                    <b
                      aria-hidden="true"
                      key={i === 3 ? replay : i}
                      style={
                        i === 0
                          ? { letterSpacing: style.title.letterSpacing }
                          : i === 1
                            ? {
                                background:
                                  'linear-gradient(130deg,' +
                                  paper +
                                  ' 50%,' +
                                  pigment +
                                  ' 50%)',
                              }
                            : i === 3
                              ? { animationDuration: duration + 'ms' }
                              : {}
                      }
                    >
                      {
                        [
                          'Aa',
                          '',
                          decision.layout === 'Stack'
                            ? '⬒'
                            : decision.layout === 'Split'
                              ? '◫'
                              : '◩',
                          duration ? '〰' : '—',
                        ][i]
                      }
                    </b>
                    {name}
                  </strong>
                  <div className="adjust">
                    {i === 0 ? (
                      <Segments
                        label="Text spacing"
                        options={['Tight', 'Balanced', 'Spacious']}
                        value={density[0].toUpperCase() + density.slice(1)}
                        set={(v) =>
                          change({ density: v.toLowerCase() as Density })
                        }
                      />
                    ) : i === 1 ? (
                      <div className="inks">
                        {editions.map(([name, base], i) => (
                          <button
                            key={name}
                            aria-pressed={edition === i}
                            onClick={() => change({ edition: i })}
                          >
                            <i
                              style={{
                                background:
                                  'linear-gradient(120deg,' +
                                  base +
                                  ' 50%,' +
                                  plans[i].colors.action +
                                  ' 50%)',
                              }}
                            />
                            {name}
                          </button>
                        ))}
                      </div>
                    ) : i === 2 ? (
                      <Segments
                        label="Cover layout"
                        options={[...layouts]}
                        value={layout}
                        set={(v) => change({ layout: v as Brief['layout'] })}
                      />
                    ) : (
                      <Segments
                        label="Flower motion"
                        options={[...tempos]}
                        value={tempo}
                        set={(v) => {
                          change({ tempo: v as Brief['tempo'] });
                          animate((n) => n + 1);
                        }}
                      />
                    )}
                  </div>
                  <span
                    className="reading-value"
                    data-ok={receipt?.checks[name]}
                  >
                    {!receipt
                      ? '—'
                      : [
                          receipt.metrics.title +
                            'px · ' +
                            receipt.metrics.lines +
                            (receipt.metrics.lines === 1 ? ' line' : ' lines') +
                            (receipt.metrics.lines > 2 ? ' · over target' : ''),
                          receipt.ratio.toFixed(2) + '∶1 · edition label',
                          decision.layout +
                            ' · ' +
                            receipt.width +
                            'px' +
                            (layout !== decision.layout
                              ? ' · split needs more room'
                              : ''),
                          reduced
                            ? '0ms · reduced motion'
                            : receipt.ms
                              ? receipt.ms + 'ms per petal'
                              : '0ms · still',
                        ][i]}
                  </span>
                  <small data-kept={keep.includes(name)}>
                    {keep.includes(name) ? 'Kept' : 'Calculated'}
                  </small>
                </div>
              ),
            )}
            <div className="title-editor">
              <label htmlFor="cover-title">Cover title</label>
              <input
                id="cover-title"
                value={title}
                maxLength={72}
                onChange={(e) => change({ title: e.target.value })}
              />
              {fit && (
                <dl className="type-metrics">
                  {[
                    ['Tracking', type.trackingEm + 'em'],
                    ['Line height', type.leading + '×'],
                    ['Text gap', type.gap + 'px'],
                    ['Body leading', type.bodyLeading + '×'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {fit && (
                <output className="fit-boundary">
                  {fit.fit
                    ? rejected
                      ? `${fit.size}px fits. At ${rejected.size}px the title ${rejected.lines > 2 ? 'takes ' + rejected.lines + ' lines' : 'overflows'}.`
                      : `${fit.size}px fits at the largest size requested.`
                    : `Even ${fit.size}px exceeds the two-line space. Try a wider layout.`}
                </output>
              )}
              <button
                className="text-action"
                disabled={!fit}
                onClick={download}
              >
                Export type CSS ↓
              </button>
            </div>
          </div>
        </div>
        <div className="memory">
          <div>
            <small className="sup">Project memory</small>
            <h3>Pick up where you left off.</h3>
            <p>
              Save this cover in your browser and restore it at another width.
              In a project, MCP stores design decisions by name so your agent
              can reopen them next session.
            </p>
          </div>
          <div className="memory-actions">
            <div>
              <button className="primary" onClick={save} disabled={!fit}>
                Save cover
              </button>
              <button
                className="plain"
                onClick={() => {
                  if (saved) {
                    change(saved);
                    animate((n) => n + 1);
                    announce('Restored and measured at the current width.');
                  }
                }}
                disabled={!saved}
              >
                Restore cover
              </button>
              <a className="text-action" href="#cover">
                View cover ↑
              </a>
            </div>
            <output role="status">
              {storageError
                ? 'Browser storage is unavailable.'
                : event ||
                  (saved
                    ? 'Saved here · ' + saved.title
                    : 'No cover saved on this device yet.')}
            </output>
          </div>
        </div>
        <details className="provenance">
          <summary>Inspect the MCP calculations</summary>
          <p>
            The build script calls Design Theory through MCP. It tests type
            sizes, gaps and margins against five widths and saves the choices in
            the project. This cover uses the resulting type and colors. We chose
            the three compositions and petal timings.
          </p>
          <ol>
            {plans.map((plan, i) => (
              <li key={plan.ref}>
                <strong>{steps[i]}</strong> ·{' '}
                {plan.restored
                  ? 'design_plan recovered the earlier layout in a new session.'
                  : 'design_plan → design_explore · ' +
                    plan.viable +
                    ' of ' +
                    plan.tested +
                    ' candidates fit.'}{' '}
                <samp>{plan.ref}</samp>
              </li>
            ))}
          </ol>
          <p>
            The browser fits the title to two lines, checks the solid edition
            label against 4.5∶1, measures the arrangement and reads the petal
            animation duration. “Kept” means the decision graph reused that
            choice on the last edit. Saving a cover preserves your inputs.
            Restoring it runs the checks again.
          </p>
        </details>
      </section>
    </>
  );
}
export function Examples() {
  return (
    <section id="examples">
      <div className="division">
        <span>Working examples</span>
        <div />
        <a href="./evidence.html#orbit">Agent comparisons ↗</a>
      </div>
      <h2>
        More <em>live builds.</em>
      </h2>
      <div className="example-row">
        {[
          [
            'orbit-io',
            'orbit-io-revision-final',
            'Night Signal',
            'Search the night sky and plan a session.',
            'Agent build · saved design decisions',
          ],
          [
            'press-cobalt',
            'press-cobalt-repair',
            'Print workshop',
            'Choose a workshop and reserve a seat.',
            'Layout repair · responsive actions',
          ],
          [
            'signal-glass',
            'signal-glass',
            'Festival timetable',
            'Browse sets and build a personal schedule.',
            'Agent build · color contrast',
          ],
        ].map(([image, link, name, copy, tag]) => (
          <a key={link} href={'./' + link + '.html'}>
            <div>
              <img src={'./' + image + '.png'} alt="" loading="lazy" />
            </div>
            <small>{tag}</small>
            <strong>{name} ↗</strong>
            <p>{copy}</p>
          </a>
        ))}
      </div>
      <a className="app-followup" href="./night-signal.html">
        Explore the responsive Night Signal planner ↗
      </a>
    </section>
  );
}
