import { typeStyles, type Density } from '../src/type';
import { LiveCSS } from './Code';
import { useRef, useState, useMemo, type CSSProperties } from 'react';
import { createTheme, themeCSS, type ThemeOptions } from '../src/theme';
import { describeColor } from '../src/palette';
import { useType, useGrowth } from '../src/react';
import { Input } from '@ui-sdk/react/input';
import { Button } from '@ui-sdk/react/button';
import { Segments, Toggle } from './Controls';
import { Bloom } from './Bloom';
const examples = [
  'Poppy meadow',
  'Midnight citrus',
  'Orchid rain',
  'Moss rose',
];
type Theme = ReturnType<typeof createTheme>;
function download(name: string, body: string) {
  const url = URL.createObjectURL(
    new Blob([body], {
      type: name.endsWith('css') ? 'text/css' : 'application/json',
    }),
  );
  const a = document.createElement('a');
  a.download = name;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function Specimen({
  theme,
  title,
  density,
}: {
  theme: Theme;
  title: string;
  density: Density;
}) {
  const [saved, save] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const fit = useType(ref, title, {
    min: 24,
    max: 86,
    lines: 2,
    rhythm: { density, weight: 450 },
  });
  const tokens = theme.tokens;
  const hue = describeColor(theme.source.seed).oklch.h ?? 0;
  const css = Object.fromEntries(
    Object.entries(tokens).map(([k, v]) => ['--' + k, v]),
  ) as CSSProperties;
  return (
    <article className="catalog" style={css}>
      <div className="row">
        <strong>Field notes</strong>
        <span>Vol. 08</span>
      </div>
      <div className="spread">
        <div className="specimen-art">
          <Bloom value={98} hue={hue} />
        </div>
        <div className="book">
          <div
            className="book-title"
            ref={ref}
            style={
              fit?.rhythm ? typeStyles(fit.rhythm).title : { fontSize: 32 }
            }
          >
            {title}
          </div>
          <span>Botanical studies · 08</span>
          <button aria-pressed={saved} onClick={() => save(!saved)}>
            {saved ? '✓ Saved' : '＋ Save study'}
          </button>
        </div>
      </div>
      <div className="row">
        <output>
          {fit?.size} px · {fit?.lines} {fit?.lines === 1 ? 'line' : 'lines'}
        </output>
        <output>{theme.mode}</output>
      </div>
    </article>
  );
}
export function Studio({
  themeName,
  density,
  apply,
}: {
  themeName: string;
  density: Density;
  apply: (s: string) => void;
}) {
  const [draft, edit] = useState(themeName),
    [error, fail] = useState(''),
    [mode, change] = useState('Light'),
    [high, set] = useState(false);
  const [pairing, pair] = useState('Seed');
  const stage = useRef<HTMLElement>(null);
  useGrowth(stage);
  const options: ThemeOptions = {
    contrast: high ? 7 : 4.5,
    harmony:
      pairing === 'Seed'
        ? undefined
        : pairing === 'Opposite'
          ? 'complementary'
          : 'triadic',
  };
  const themes = useMemo(
    () => [
      createTheme(themeName, options),
      createTheme(themeName, { ...options, mode: 'dark' }),
    ],
    [themeName, high, pairing],
  );
  const t = themes[Number(mode === 'Dark')];
  const before = t.before.filter((c) => !c.pass).length;
  function submit(input: string) {
    try {
      createTheme(input, options);
      apply(input.trim());
      edit(input.trim());
      fail('');
    } catch (e) {
      fail((e as Error).message);
    }
  }
  const css =
    themeCSS(themes[0]) + '\n\n' + themeCSS(themes[1], '[data-theme="dark"]');
  return (
    <section id="studio" ref={stage}>
      <div className="division">
        <span>Color generator</span>
        <div />
        <span>01</span>
      </div>
      <h2>
        One color, <em>two themes.</em>
      </h2>
      <div className="workbench">
        <div className="settings">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <label htmlFor="seed">Phrase or CSS color</label>
            <div className="entry">
              <Input
                aria-label="Phrase or CSS color"
                id="seed"
                required
                aria-invalid={!!error}
                value={draft}
                maxLength={80}
                onValueChange={(v) => {
                  edit(v);
                  fail('');
                }}
              />
              <Button type="submit" aria-label="Generate" className="primary">
                Generate
              </Button>
            </div>
            {error && <p role="alert">{error}</p>}
          </form>
          <div className="presets">
            {examples.map((x) => (
              <button
                key={x}
                onClick={() => submit(x)}
                aria-pressed={themeName === x}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="row wrap">
            Mode
            <Segments
              label="Theme mode"
              options={['Light', 'Dark']}
              value={mode}
              set={change}
            />
          </div>
          <div className="row wrap">
            Harmony
            <Segments
              label="Harmony"
              options={['Seed', 'Opposite', 'Triad']}
              value={pairing}
              set={pair}
            />
          </div>
          <Toggle label="Raise text contrast to 7∶1" value={high} set={set} />
          <small>
            {t.source.method} ·{' '}
            {t.source.words.length ? t.source.words.join(' + ') + ' · ' : ''}
            {t.source.seed}
          </small>
          <p>
            Color words set the palette. Unknown phrases map to a stable hue.
            Enter a hex or OKLCH color for direct control.
          </p>
        </div>
        <div className="live">
          <Specimen density={density} theme={t} title={themeName} />
          <div className="ramp">
            {t.ramp.map((v, i) => (
              <span key={i} title={v} style={{ background: v }} />
            ))}
          </div>
          <div className="legend">
            <span>OKLCH</span>
            <span>{t.ramp[0]}</span>
            <span>{t.ramp[10]}</span>
          </div>
        </div>
      </div>
      <details className="audit">
        <summary>
          <span aria-live="polite">
            {before} initial failures · {t.checks.filter((c) => c.pass).length}{' '}
            of {t.checks.length} pairs pass
          </span>
        </summary>
        <p>
          These measurements cover opaque sRGB pairs. The focus ring has a gap
          around the button. Check focus visibility and the meaning of each
          state in your final layout.
        </p>
        <table>
          <thead>
            <tr>
              <th>Roles</th>
              <th>Before</th>
              <th>After</th>
              <th>Min.</th>
            </tr>
          </thead>
          <tbody>
            {t.checks.map((c, i) => (
              <tr key={i}>
                <td>
                  {c.role} / {c.against}
                </td>
                <td>
                  {!t.before[i].pass ? '× ' : ''}
                  {t.before[i].ratio.toFixed(2)}
                </td>
                <td>
                  {c.pass ? '✓ ' : '× '}
                  {c.ratio.toFixed(2)}
                </td>
                <td>{c.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <LiveCSS css={css} dark={t.mode === 'dark'} />
      <div className="exports">
        <div>
          <strong>Use the result without JavaScript</strong>
          <p>
            Download both modes. Set the page’s data-theme attribute to “dark”
            for dark mode.
          </p>
        </div>
        <button className="primary" onClick={() => download('theme.css', css)}>
          Export CSS ↓
        </button>
        <button
          onClick={() =>
            download('theme.json', JSON.stringify(themes, null, 2))
          }
        >
          Audit JSON ↓
        </button>
      </div>
    </section>
  );
}
