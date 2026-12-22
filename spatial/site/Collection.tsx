import { loadType } from './fonts';
import { memo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plate } from './Plate';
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
      ? 'Moved the title and index beside the artwork to show all three prints.'
      : last.id === 'Spread'
        ? 'Paired the title and index below the wide print.'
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
          ? 'The button started ' +
            px(first.bottom - first.height) +
            ' below the fold. '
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
// Keep the real device viewport but commit its contents and readings through
// one React tree. The frame has no independent app or message queue.
const shell = `<!doctype html><html lang="en"><head>
<link rel="stylesheet" href="./site.css">
<link rel="stylesheet" href="./prints.css">
</head><body><div id="root"></div></body></html>`;

export const Collection = memo(function Collection() {
  const [device, select] = useState(() =>
    window.innerWidth < 650 ? 0 : window.innerWidth < 1050 ? 1 : 2,
  );
  const [edition, set] = useState(start);
  const [report, record] = useState<Report>();
  const [mount, load] = useState<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const available = useWidth(panel);
  const [name, width, height] = devices[device];
  const stage = Math.min(710, Math.max(440, available * 1.45));
  const scale = Math.min(1, available / width, stage / height);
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
        <div
          className="projection"
          ref={panel}
          style={{ minHeight: stage + 'px' }}
        >
          <div
            className="print-crop"
            style={{ width: width * scale, height: height * scale }}
          >
            <iframe
              title="Night Garden print collection"
              srcDoc={shell}
              width={width}
              height={height}
              style={{ transform: 'scale(' + scale + ')' }}
              onLoad={(event) => {
                const doc = event.currentTarget.contentDocument!;
                void loadType(doc).then(() => {
                  const root = doc.getElementById('root');
                  if (doc.defaultView?.frameElement?.isConnected) load(root);
                });
              }}
            />
            {mount &&
              createPortal(
                <Plate
                  edition={edition}
                  viewport={device}
                  onChange={set}
                  onReport={record}
                />,
                mount,
              )}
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
            <div
              className="record"
              aria-busy="true"
              aria-label="Measuring the print"
            >
              <div className="decision-readout">
                <b>&nbsp;</b>
                <span className="pending">&nbsp;</span>
              </div>
              <p />
              <dl>
                {['Title', 'Tracking', 'Artwork', 'Button contrast'].map(
                  (label) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>—</dd>
                    </div>
                  ),
                )}
              </dl>
              <p className="small-note" />
            </div>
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
            <p>A negative margin puts part of the button below the screen.</p>
            <table
              aria-label={
                flowers[edition.index].name +
                ' at ' +
                width +
                ' by ' +
                height +
                ' pixels'
              }
            >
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
                <tr className="other-direction">
                  <th scope="row">
                    {edition.artFirst ? 'Larger type' : 'Larger print'}
                  </th>
                  <td>{report.alternative.art}</td>
                  <td>{report.alternative.size}</td>
                  <td>
                    {px(report.alternative.height - report.alternative.bottom)}
                  </td>
                </tr>
              </tbody>
            </table>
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
});
