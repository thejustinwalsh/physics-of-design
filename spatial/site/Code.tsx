import { useEffect, useRef, useState } from 'react';
import type samples from './samples.json';
export type SampleName = keyof typeof samples;
type Run = string[];
type Snippet = { label: string; parts: Run[] };
declare const __SAMPLES__: Record<SampleName, Snippet>;
function Block({
  label,
  parts,
  dark = false,
  live = false,
}: { dark?: boolean; live?: boolean } & Snippet) {
  const ref = useRef<HTMLElement>(null);
  const text = parts.map((p) => p[1]).join('');
  const [copied, save] = useState('');
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => save(''), 1900);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      save(text);
    } catch {
      const selection = window.getSelection();
      if (ref.current && selection) {
        selection.removeAllRanges();
        selection.selectAllChildren(ref.current);
      }
    }
  }
  return (
    <div
      className="folio"
      data-tone={dark ? 'forest' : 'paper'}
      data-live={live || undefined}
    >
      <div className="bar">
        <span>{label}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={'Copy ' + label + ' code'}
        >
          <span aria-live="polite">
            {copied === text ? 'Copied ✓' : 'Copy code'}
          </span>
        </button>
      </div>
      <pre>
        <code ref={ref}>
          {parts.map(([role, content], i) => (
            <span key={i} className={'tk-' + role}>
              {content}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
export function Sample({ name }: { name: SampleName }) {
  return <Block {...__SAMPLES__[name]} dark={name === 'install'} />;
}
function Generated({ css, dark }: { css: string; dark: boolean }) {
  const [ready, set] = useState<{ css: string; parts: Run[] }>();
  useEffect(() => {
    let current = true;
    import('./live-css')
      .then((m) => m.highlight(css))
      .then((parts) => {
        if (current) set({ css, parts });
      })
      .catch(() => {
        if (current) set(undefined);
      });
    return () => {
      current = false;
    };
  }, [css]);
  return (
    <Block
      label="theme.css"
      dark={dark}
      live
      parts={ready?.css === css ? ready.parts : [['foreground', css]]}
    />
  );
}
export function LiveCSS({ css, dark }: { css: string; dark: boolean }) {
  const [open, toggle] = useState(false);
  return (
    <details
      className="live-code"
      onToggle={(e) => toggle(e.currentTarget.open)}
    >
      <summary>View generated CSS</summary>
      {open && <Generated css={css} dark={dark} />}
    </details>
  );
}
