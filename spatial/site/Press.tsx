import { useRef, useState, useMemo } from 'react';
import { Bloom } from './Bloom';
import { Segments, Range } from './Controls';
import { useType, useGrowth, useWidth } from '../src/react';
import {
  typeRhythm,
  typeStyles,
  type Density,
  typographyCSS,
} from '../src/type';

import { describeColor } from '../src/palette';

export function Press({
  density,
  set,
}: {
  density: Density;
  set: (d: Density) => void;
}) {
  const [bloom, open] = useState(86);
  const [edition, choose] = useState(0);
  const [title, edit] = useState('Night Garden');
  const editions = [
    ['Ember', '#32132a', '#ff7040'],
    ['Iris', '#131941', '#b8a1ff'],
    ['Citrus', '#12332a', '#ffd43b'],
  ];
  const [theme, paper, pigment] = editions[edition];
  const hue = describeColor(pigment).oklch.h ?? 30;
  const ref = useRef<HTMLHeadingElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  useGrowth(frame);
  const width = useWidth(frame);
  const rhythm = useMemo(
    () => ({ density, weight: 430, body: 16, measureCh: 38 }),
    [density],
  );
  const fit = useType(ref, title, {
    min: 26,
    max: Math.max(44, Math.min(112, Math.round(width * 0.2))),
    lines: 2,
    step: 2,
    rhythm,
  });
  const type = fit?.rhythm ?? typeRhythm(48, rhythm);
  const style = typeStyles(type);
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
  return (
    <section className="intro press">
      <div className="copy">
        <small className="sup">
          <i /> Design tools for coding agents
        </small>
        <h1>
          Give your agent
          <br />
          an <em>eye for type.</em>
        </h1>
        <p>
          Design Theory turns your brief into type, color and layout rules your
          coding agent can apply, test and reuse.
        </p>
        <div className="press-links">
          <a className="primary" href="./guide.html">
            Set up your agent <span>↗</span>
          </a>
          <a className="plain" href="#examples">
            See the apps ↓
          </a>
        </div>
        <div className="art-direction">
          <label htmlFor="cover-title">Edit the cover</label>
          <input
            id="cover-title"
            value={title}
            maxLength={72}
            onChange={(e) => edit(e.target.value)}
          />
          <div className="press-choice">
            <strong>Text spacing</strong>
            <Segments
              label="Text spacing"
              options={['Tight', 'Balanced', 'Spacious']}
              value={density[0].toUpperCase() + density.slice(1)}
              set={(v) => set(v.toLowerCase() as Density)}
            />
          </div>
          <div className="press-choice">
            <strong>Palette</strong>
            <div className="inks">
              {editions.map(([name, base, ink], i) => (
                <button
                  key={name}
                  aria-pressed={edition === i}
                  onClick={() => choose(i)}
                >
                  <i
                    style={{
                      background:
                        'linear-gradient(120deg,' +
                        base +
                        ' 50%,' +
                        ink +
                        ' 50%)',
                    }}
                  />
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="press-out" ref={frame}>
        <article
          className="cover"
          aria-label="Live book cover"
          style={
            {
              backgroundColor: paper,
              '--paper': paper,
              '--pigment': pigment,
            } as React.CSSProperties
          }
        >
          <div className="cover-art" aria-hidden="true">
            <div className="orbits" />
            <div className="hero-flower">
              <Bloom hue={hue} value={bloom} />
            </div>
          </div>
          <div className="imprint">
            <span>
              FLORA <i>✳</i> PRESS
            </span>
            <span>NO. 08 &nbsp; / &nbsp; {theme.toUpperCase()}</span>
          </div>
          <div className="cover-type" style={style.group}>
            <h2 ref={ref} style={style.title}>
              {title}
            </h2>
            <p style={style.body}>
              A field guide to flowers that wait for the last light of day.
            </p>
          </div>
          <div className="hero-controls">
            <Range label="Bloom" value={bloom} set={open} />
          </div>
        </article>
        <div className="press-readout">
          <output aria-live="polite">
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
          <button disabled={!fit} onClick={download}>
            Export type CSS ↓
          </button>
        </div>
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
      </div>
    </section>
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
        Try the <em>finished apps.</em>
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
        See how the plain React version handles a smaller screen ↗
      </a>
    </section>
  );
}
