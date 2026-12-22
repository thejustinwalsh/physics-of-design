import { useState, useRef, useEffect } from 'react';
import { projectFold } from '../src/layout';
import { useWidth } from '../src/react';
import { Segments } from './Controls';
import { hatch } from './home-patterns';

import {
  projects,
  comparisonFor,
  comparisonPage,
  devices,
  viewports,
  replaySizes,
  type Pair,
  type Project,
} from './field-projects';
declare const __FIELD_RESULTS__: {
  original: Record<string, Pair>;
  reach: Record<string, boolean[]>;
};
const { original, reach } = __FIELD_RESULTS__;
const totals = [0, 1].map((i) =>
  projects.reduce((n, p) => n + reach[p.final[i]].filter(Boolean).length, 0),
);
const cases = projects.reduce((n, p) => n + reach[p.final[0]].length, 0);
const arms = ['A · Without', 'B · With'];
const stages = ['First pass', 'Revised'];

function Preview({
  project,
  slug,
  index,
  width,
  height,
  active,
}: {
  project: Project;
  slug: string;
  index: number;
  width: number;
  height: number;
  active: boolean;
}) {
  const block = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null);
  const scale = Math.min(1, (useWidth(block) || width) / width);
  const [slack, set] = useState<number | null>();
  const [revision, load] = useState(0);
  useEffect(() => {
    const element = frame.current;
    const doc = element?.contentDocument;
    if (!element || !doc || !revision) return;
    let disposed = false;
    let raf = 0;
    const measure = () => {
      if (disposed || element.contentDocument !== doc || !element.contentWindow)
        return;
      const action = doc.querySelector(project.selector);
      if (!action?.getClientRects().length) {
        set(null);
        return;
      }
      const box = action.getBoundingClientRect(),
        view = element.contentWindow;
      const result = projectFold({
        id: project.id,
        height: view.innerHeight,
        top: box.top + view.scrollY,
        bottom: box.bottom + view.scrollY,
        crossAxisFits: box.left >= 0 && box.right <= view.innerWidth,
        controls: [],
      });
      set(Math.round(result.slack));
    };
    const schedule = () => {
      if (disposed) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(doc.body);
    const mutations = new MutationObserver(schedule);
    mutations.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'hidden'],
    });
    // Entrance transforms can move the button without resizing the body.
    doc.addEventListener('animationend', schedule, true);
    doc.addEventListener('transitionend', schedule, true);
    doc.addEventListener('scroll', schedule, true);
    void doc.fonts.ready.then(schedule);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      doc.removeEventListener('animationend', schedule, true);
      doc.removeEventListener('transitionend', schedule, true);
      doc.removeEventListener('scroll', schedule, true);
      observer.disconnect();
      mutations.disconnect();
    };
  }, [revision, project, width, height, active]);
  const src = './' + slug + '.html';
  const label = (index ? 'With' : 'Without') + ' Design Theory';
  return (
    <article className="field-pane" data-active={active}>
      <div className="field-caption">
        <strong>
          <b>{index ? 'B' : 'A'}</b>
          {label}
        </strong>
        <a
          href={src}
          target="_blank"
          rel="noopener"
          aria-label={'Open ' + project.title + ' ' + label + ' in a new tab'}
        >
          Open ↗
        </a>
      </div>
      <div
        ref={block}
        className="field-window"
        style={{ height: height * scale }}
      >
        <iframe
          ref={frame}
          title={project.title + ' ' + label}
          src={src}
          width={width}
          height={height}
          style={{ transform: 'scale(' + scale + ')' }}
          onLoad={() => load((n) => n + 1)}
        />
      </div>
      <output data-slack={slack ?? undefined}>
        {slack === undefined
          ? 'Measuring…'
          : slack === null
            ? 'Action off this screen'
            : project.action +
              ' · ' +
              Math.abs(slack) +
              'px ' +
              (slack < 0 ? 'below' : 'above') +
              ' the fold'}
      </output>
    </article>
  );
}

const params = new URLSearchParams(location.search);
const initial =
  comparisonFor(location.pathname) ??
  projects.find((p) => p.id === params.get('app'));
export function Field() {
  const [project, select] = useState(initial ?? projects[0]);
  const [stage, setStage] = useState(
    params.get('stage') === 'first' ? stages[0] : stages[1],
  );
  const [device, setDevice] = useState(
    devices.find((d) => d.toLowerCase() === params.get('device')) ?? devices[0],
  );
  const [arm, setArm] = useState(arms[0]);
  const [width, height] = viewports[devices.indexOf(device)];
  const first = stage === stages[0] && !!project.first;
  const pair = (first && project.first) || project.final;
  useEffect(() => {
    const url = new URL(location.href);
    if (initial || project !== projects[0] || comparisonFor(url.pathname)) {
      url.pathname = new URL(comparisonPage(project.id), url).pathname;
      url.searchParams.delete('app');
      document.title = project.title + ' · Compare builds · Design Theory';
    }
    if (first) url.searchParams.set('stage', 'first');
    else url.searchParams.delete('stage');
    if (device !== devices[0])
      url.searchParams.set('device', device.toLowerCase());
    else url.searchParams.delete('device');
    history.replaceState(history.state, '', url);
  }, [project, first, device]);
  useEffect(() => {
    if (location.hash === '#results')
      document
        .getElementById('results')
        ?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <section id="field">
      <div className="division">
        <span>Five app briefs</span>
        <div style={hatch} />
        <a href="#results">Compare results ↓</a>
      </div>
      <div className="field-layout">
        <div className="field-copy">
          <h1>
            Same brief.
            <br />
            <em>Two builds.</em>
          </h1>
          <p>
            Same model, separate sessions. Try A without Design Theory and B
            with it.
          </p>
          <label className="field-select">
            Choose app
            <select
              value={project.id}
              onChange={(e) =>
                select(projects.find((p) => p.id === e.target.value)!)
              }
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          {project.first ? (
            <Segments
              label="Build stage"
              options={stages}
              value={stage}
              set={setStage}
            />
          ) : (
            <div className="field-stage">
              {project.id === 'orbit'
                ? 'Revised club brief'
                : 'First submission'}
            </div>
          )}
          <Segments
            label="Device"
            options={devices}
            value={device}
            set={setDevice}
          />
          <p className="field-task">{project.task}</p>
          <small>
            {width} × {height} px · Live React apps
          </small>
        </div>
        <div className="field-comparison">
          <div className="field-toggle">
            <Segments
              label="Compare Design Theory"
              options={arms}
              value={arm}
              set={setArm}
            />
          </div>
          <div className="field-frames">
            {pair.map((slug, i) => (
              <Preview
                key={slug}
                project={project}
                slug={slug}
                index={i}
                active={arms[i] === arm}
                width={width}
                height={height}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="field-method">
        <p>
          {project.method}{' '}
          {project.id === 'signal' && (
            <>
              B now uses the{' '}
              <a href="./signal-palette.txt">Cobalt Poppy palette</a>. The study
              used yellow.{' '}
            </>
          )}
          <a href={'./evidence.html#' + project.study}>Study details ↗</a>
        </p>
        <p>
          The readout shows how far each button ends above or below the screen
          edge before scrolling. Open either app to try it at full size.
        </p>
        {project.id === 'workshop' && (
          <a href="./press-cobalt-repair.html">Open the later repair ↗</a>
        )}
      </div>
      <section id="results">
        <small className="sup">
          <i /> Recorded browser tests
        </small>
        <h2>
          Across <em>five briefs.</em>
        </h2>
        <p>
          Before scrolling, we could reach the chosen button in{' '}
          <strong>
            {totals[0]} of {cases}
          </strong>{' '}
          layouts without Design Theory and{' '}
          <strong>
            {totals[1]} of {cases}
          </strong>{' '}
          with it. We tested one pair per brief at six sizes. Each leaf
          represents one size. Chrome and WebKit agreed on every check.
        </p>
        <div className="reach-key">
          <span>
            <i />
            In reach
          </span>
          <span>
            <i />
            Missed
          </span>
        </div>
        <div
          className="field-totals"
          role="table"
          aria-label="Reach before scrolling"
        >
          <div role="row">
            <strong role="columnheader">App and button</strong>
            <strong role="columnheader">A · Without</strong>
            <strong role="columnheader">B · With</strong>
          </div>
          {projects.map((p) => (
            <div role="row" key={p.id}>
              <span role="rowheader">
                <a href={'./' + comparisonPage(p.id)}>{p.title} ↗</a>
                <small>{p.action}</small>
              </span>
              {p.final.map((slug) => (
                <span role="cell" key={slug}>
                  <span className="reach-strip">
                    <span aria-hidden="true">
                      {reach[slug].map((hit, i) => (
                        <i data-hit={hit} key={i} />
                      ))}
                    </span>
                    <strong>
                      {reach[slug].filter(Boolean).length} /{' '}
                      {reach[slug].length}
                    </strong>
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
        <p>
          From left to right, each group shows{' '}
          {new Intl.ListFormat('en').format(
            replaySizes.map(([w, h]) => w + ' × ' + h),
          )}
          . The button must fit on screen and respond to hit tests at its center
          and four inset corners.{' '}
          <a href="./app-replay.txt">View measurements ↗</a>
        </p>
        <details className="field-original">
          <summary>How did the original studies compare?</summary>
          <p>
            A and B tied on first-pass action visibility for Signal Press and
            Quiet Atlas. After one revision, B showed the action on one more
            screen than A in both apps. A passed more of Night Signal’s stress
            tests.
          </p>
          <div
            className="field-totals"
            role="table"
            aria-label="Recorded app comparisons"
          >
            <div role="row">
              <strong role="columnheader">App and check</strong>
              <strong role="columnheader">A · Without</strong>
              <strong role="columnheader">B · With</strong>
            </div>
            {projects.map((p) => (
              <div role="row" key={p.id}>
                <span role="rowheader">
                  <a href={'./' + comparisonPage(p.id)}>{p.title} ↗</a>
                  <small>{p.metric}</small>
                </span>
                {original[p.id].map((value, i) => (
                  <span role="cell" key={i}>
                    {value}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p>
            Arrows show first pass → revision. Festival counts show complete
            rows at 390, 768 and 1440px. Each row compares one pair from its own
            study. <a href="./evidence.html">See the tests and token use ↗</a>
          </p>
        </details>
      </section>
    </section>
  );
}
