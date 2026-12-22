import { useRef, useLayoutEffect, useState } from 'react';
import { Sample } from './Code';
import {
  devices,
  flowers,
  prints,
  type Edition,
  type Report,
} from './print-data';
import { useWidth } from '../src/react';

const px = (x: number) => Math.round(x) + 'px';
function Decision({ report }: { report: Report }) {
  const { trials, current: c, width, attempts, pass, edition } = report;
  const first = trials[0],
    last = trials.at(-1)!;
  const kept = first.art - last.art;
  const distance = c.height - c.bottom;
  const change =
    last.id === 'Triptych'
      ? 'Moved the title and print index beside the artwork. All three prints stay visible.'
      : last.id === 'Spread'
        ? 'Paired the title with the index below the illustration. That leaves room for a wide print.'
        : last.id === 'Facing'
          ? 'Placed the print alongside the title, with the index on its own line.'
          : last.id === 'Pocket'
            ? 'Moved the index below the action and cropped the print for the shorter screen.'
            : kept > 0
              ? 'Trimmed ' +
                px(kept) +
                ' from the artwork and tightened both gaps to ' +
                px(last.gap) +
                '.'
              : 'Kept the full illustration and both ' + px(c.gap) + ' gaps.';
  return (
    <div className="record">
      <div className="decision-readout">
        <b>
          {edition.draft ? 'First layout' : 'Measured layout'} · {width}px wide
        </b>
        <output aria-live="polite" data-pass={pass}>
          {distance < 0
            ? px(-distance) + ' below fold'
            : pass
              ? px(distance) + ' above fold'
              : 'Needs review'}
        </output>
      </div>
      <p>
        {first.bottom > first.height
          ? 'The first layout put the bottom of the button ' +
            px(first.bottom - first.height) +
            ' below the screen. '
          : ''}
        {edition.draft
          ? 'Turn off the first layout to see the measured fit.'
          : change}
      </p>
      <dl>
        <div>
          <dt>Title</dt>
          <dd>
            {c.size}px · {c.lines} {c.lines === 1 ? 'line' : 'lines'}
          </dd>
        </div>
        <div>
          <dt>Tracking</dt>
          <dd>{report.tracking.toFixed(3)}em</dd>
        </div>
        <div>
          <dt>Artwork</dt>
          <dd>
            {c.artWidth} × {c.art}px
          </dd>
        </div>
        <div>
          <dt>Button contrast</dt>
          <dd>{report.ratio.toFixed(2)}∶1</dd>
        </div>
      </dl>
      <p className="small-note">
        {attempts} {attempts === 1 ? 'size tested' : 'sizes tested'} in
        Newsreader. {edition.artFirst ? 'Larger type' : 'Larger print'} would
        give a {report.alternative.size}px title and a{' '}
        {report.alternative.artWidth} × {report.alternative.art}px print.
      </p>
    </div>
  );
}
const start: Edition = {
  index: 0,
  artFirst: false,
  long: false,
  guides: false,
  draft: false,
};
export function Collection() {
  const [device, select] = useState(() =>
    window.innerWidth < 650 ? 0 : window.innerWidth < 1050 ? 1 : 2,
  );
  const [edition, set] = useState(start);
  const [reading, record] = useState<Report>();
  const [ready, load] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const available = useWidth(panel);
  const [name, width, height] = devices[device];
  const scale = Math.min(1, (available || width) / width, 765 / height);
  const report =
    reading?.width === width &&
    reading.height === height &&
    Object.entries(edition).every(
      ([k, v]) => reading.edition[k as keyof Edition] === v,
    )
      ? reading
      : undefined;
  useLayoutEffect(() => {
    const update = (e: MessageEvent) => {
      if (
        e.origin !== location.origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      if (e.data?.kind === 'print-select' && flowers[e.data.index])
        set((prev) => ({ ...prev, index: e.data.index }));
      if (e.data?.kind === 'print-reading') record(e.data.result);
    };
    window.addEventListener('message', update);
    return () => window.removeEventListener('message', update);
  }, []);
  useLayoutEffect(() => {
    if (ready)
      frame.current?.contentWindow?.postMessage(
        { kind: 'print-change', edition },
        location.origin,
      );
  }, [ready, edition, device]);
  const change = (patch: Partial<Edition>) => set((v) => ({ ...v, ...patch }));
  const href =
    './prints.html?print=' +
    flowers[edition.index].name +
    (edition.artFirst ? '&art' : '') +
    (edition.long ? '&long' : '') +
    (edition.guides ? '&guides' : '') +
    (edition.draft ? '&draft' : '');
  return (
    <section className="collection-demo p0" id="layout">
      <small className="sup">
        <i /> Night Garden &nbsp; / &nbsp; The print collection
      </small>
      <div className="collection-intro">
        <h2>
          One collection.
          <br />
          <em>Three compositions.</em>
        </h2>
        <p>
          Give the type or the illustration more room. Design Theory measures
          both versions for your agent, down to the last line of text and the
          bottom of the download button.
        </p>
      </div>
      <div className="device-bar">
        <div role="group" aria-label="Preview screen">
          {devices.map(([d], i) => (
            <button
              key={d}
              aria-pressed={i === device}
              onClick={() => select(i)}
            >
              {d}
            </button>
          ))}
        </div>
        <a href={href} target="_blank" rel="noopener">
          Open full size ↗
        </a>
      </div>
      <div className="collection-work">
        <div className="projection" ref={panel}>
          <div
            className="print-crop"
            style={{ width: width * scale, height: height * scale }}
          >
            <iframe
              ref={frame}
              title="Night Garden print collection"
              src="./prints.html"
              width={width}
              height={height}
              style={{ transform: 'scale(' + scale + ')' }}
              onLoad={() => load(true)}
            />
          </div>
          <span>
            {name} &nbsp; {width} × {height}
          </span>
        </div>
        <aside>
          <div className="switches">
            <div className="print-pick" role="group" aria-label="Active print">
              {flowers.map(({ name }, i) => (
                <button
                  key={name}
                  aria-pressed={i === edition.index}
                  onClick={() => change({ index: i })}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="priorities" role="group" aria-label="Art direction">
              {['Larger type', 'Larger print'].map((v, i) => (
                <button
                  key={v}
                  aria-pressed={edition.artFirst === Boolean(i)}
                  onClick={() => change({ artFirst: Boolean(i), draft: false })}
                >
                  {v}
                </button>
              ))}
            </div>
            {(
              [
                ['long', 'Long title'],
                ['guides', 'Show dimensions'],
                ['draft', 'Show first layout'],
              ] as const
            ).map(([k, label]) => (
              <button
                className="print-switch"
                key={k}
                aria-pressed={edition[k]}
                onClick={() => change({ [k]: !edition[k] })}
              >
                {label}
                <i />
              </button>
            ))}
          </div>
          {report ? (
            <Decision report={report} />
          ) : (
            <div className="record">Measuring the print…</div>
          )}
        </aside>
      </div>
      <div className="method">
        <h3>What the agent used</h3>
        <div>
          <strong>Explore the layout</strong>
          <p>
            The agent proposed three compositions. The MCP server tested{' '}
            {prints.result.tested} spacing and type combinations.{' '}
            {prints.result.viable} cleared the initial width checks.
          </p>
        </div>
        <div>
          <strong>Fit the actual words</strong>
          <p>
            The browser fits each title in Newsreader, testing 2px steps from{' '}
            {prints.result.handoff.title}px for type or{' '}
            {Math.round(prints.result.handoff.title * 0.6)}px for art. Tracking
            and line height follow the type scale.
          </p>
        </div>
        <div>
          <strong>Protect the download</strong>
          <p>
            The agent gave the art three times the weight of a gap. The browser
            checks the new button position and tests five points on its surface.
          </p>
        </div>
      </div>
      <details>
        <summary>Inspect the agent’s measurements</summary>
        {report && (
          <div className="trial-data">
            <p>
              Live browser readings for {flowers[edition.index].name} at {width}{' '}
              × {height}. A negative margin puts part of the button below the
              screen.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Layout</th>
                  <th>Art</th>
                  <th>Type</th>
                  <th>Margin</th>
                </tr>
              </thead>
              <tbody>
                {report.trials.map((t, i) => (
                  <tr key={i}>
                    <th>
                      {i === 0
                        ? 'Poster'
                        : t.id === report.trials[i - 1].id
                          ? 'Refit'
                          : t.id}
                    </th>
                    <td>{t.art}</td>
                    <td>{t.size}</td>
                    <td>{px(t.height - t.bottom)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              For the other direction, the browser measured a{' '}
              {report.alternative.size}px title and {report.alternative.art}px
              print height. The bottom margin would be{' '}
              {px(report.alternative.height - report.alternative.bottom)}.
            </p>
            <a
              download="night-garden.json"
              href={
                'data:application/json;charset=utf-8,' +
                encodeURIComponent(
                  JSON.stringify({ build: prints, browser: report }, null, 2),
                )
              }
            >
              Download MCP plan and browser measurements ↓
            </a>
          </div>
        )}
      </details>
      <details>
        <summary>Use the layout calculation in TypeScript</summary>
        <Sample name="layout" />
      </details>
    </section>
  );
}
