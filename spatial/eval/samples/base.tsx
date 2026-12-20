import { useLayoutEffect, useRef, useState } from 'react';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';

type Props = { name: string; paper: string; ink: string };

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const luminance = (color: RGB) => {
  const linear = color.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};
const contrast = (a: RGB, b: RGB) => {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
function legibleInk(ink: string, paper: string) {
  const original = rgb(ink), background = rgb(paper);
  if (contrast(original, background) >= 4.5) return ink;
  // Find the smallest blend toward either endpoint that survives 8-bit rounding.
  let best: { color: RGB; distance: number } | undefined;
  for (const endpoint of [0, 255]) {
    for (let step = 1; step <= 255; step++) {
      const color = original.map((value) => Math.round(value + (endpoint - value) * step / 255)) as RGB;
      if (contrast(color, background) >= 4.5) {
        const distance = color.reduce((sum, value, i) => sum + (value - original[i]) ** 2, 0);
        if (!best || distance < best.distance) best = { color, distance };
        break;
      }
    }
  }
  return '#' + (best?.color ?? [0, 0, 0]).map((value) => value.toString(16).padStart(2, '0')).join('');
}

export default function App({ name, paper, ink }: Props) {
  const [saved, setSaved] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const color = legibleInk(ink, paper);

  useLayoutEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const fit = () => {
      if (!title.isConnected || title.clientWidth === 0) return;
      for (let size = 58; size >= 20; size--) {
        title.style.fontSize = `${size}px`;
        title.style.lineHeight = `${size * 1.02}px`;
        if (title.scrollHeight <= size * 1.02 * 2 + 1 && title.scrollWidth <= title.clientWidth + 1) break;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(title);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [name]);

  return (
    <section className="specimen" style={{ backgroundColor: paper, color }}>
      <style>{`
        .specimen, .specimen * { box-sizing: border-box; }
        .specimen { container-type: inline-size; width: 100%; min-width: 0; padding: 24px; font-family: Georgia, 'Times New Roman', serif; }
        .specimen-shell { border-top: 1px solid currentColor; }
        .specimen-masthead { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 0 18px; font: 700 10px/1.2 Arial, sans-serif; letter-spacing: .18em; text-transform: uppercase; }
        .specimen-masthead span:last-child { text-align: right; }
        .specimen-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
        .specimen-art { position: relative; min-width: 0; min-height: 280px; overflow: hidden; background: color-mix(in srgb, currentColor 7%, transparent); display: grid; place-items: center; }
        .specimen-art svg { display: block; width: min(88%, 360px); height: 100%; max-height: 430px; min-height: 280px; }
        .specimen-art-label { position: absolute; left: 15px; bottom: 14px; font: 700 9px/1 Arial, sans-serif; letter-spacing: .16em; text-transform: uppercase; }
        .specimen-art-number { position: absolute; right: 15px; top: 14px; font: italic 14px/1 Georgia, serif; }
        .specimen-info { min-width: 0; display: flex; flex-direction: column; padding: 4px 0 0; }
        .specimen-kicker, .specimen-meta, .specimen-facts dt, .specimen-save-label, .specimen-footer { font: 700 10px/1.4 Arial, sans-serif; letter-spacing: .15em; text-transform: uppercase; }
        .specimen-kicker { display: flex; gap: 10px; align-items: center; }
        .specimen-kicker::before { content: ''; width: 25px; height: 1px; background: currentColor; flex: none; }
        .specimen h1 { margin: 24px 0 15px; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; letter-spacing: -.055em; overflow-wrap: anywhere; white-space: pre-wrap; }
        .specimen-description { max-width: 31ch; margin: 0 0 24px; font-size: 15px; line-height: 1.5; }
        .specimen-facts { margin: auto 0 0; border-top: 1px solid currentColor; }
        .specimen-facts div { display: flex; justify-content: space-between; gap: 12px; padding: 11px 0; border-bottom: 1px solid currentColor; }
        .specimen-facts dt, .specimen-facts dd { margin: 0; }
        .specimen-facts dd { text-align: right; font-size: 13px; font-style: italic; }
        .specimen-save { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 20px; }
        .specimen-save-copy { display: grid; gap: 4px; }
        .specimen-save-note { font-size: 12px; font-style: italic; }
        .specimen-switch { appearance: none; flex: none; width: 46px; height: 26px; border: 1px solid currentColor; border-radius: 20px; padding: 3px; color: inherit; background: transparent; cursor: pointer; }
        .specimen-switch:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        .specimen-switch[data-checked] { background: currentColor; }
        .specimen-thumb { display: block; width: 18px; height: 18px; border-radius: 50%; background: currentColor; transition: transform .2s ease; }
        .specimen-switch[data-checked] .specimen-thumb { transform: translateX(20px); background: ${paper}; }
        .specimen-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 23px; padding-top: 12px; border-top: 1px solid currentColor; font-size: 9px; }
        @container (min-width: 496px) { .specimen-grid { grid-template-columns: minmax(200px, 1fr) minmax(280px, 1fr); } .specimen-info { padding: 8px 8px 0 12px; } .specimen-art { min-height: 430px; } }
        @media (prefers-reduced-motion: reduce) { .specimen-thumb { transition: none; } }
      `}</style>
      <div className="specimen-shell">
        <div className="specimen-masthead"><span>The botanical archive</span><span>Seeds &amp; stories · No. 01</span></div>
        <div className="specimen-grid">
          <div className="specimen-art" data-art aria-hidden="true">
            <span className="specimen-art-number">01 / 04</span>
            <svg viewBox="0 0 300 390" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="150" cy="190" r="113" stroke="currentColor" strokeOpacity=".24" strokeWidth=".8" />
              <circle cx="150" cy="190" r="99" stroke="currentColor" strokeOpacity=".15" strokeWidth=".8" />
              <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M150 331 C150 276 156 227 151 160 C149 129 150 105 151 72" strokeWidth="1.6" />
                <path d="M151 272 C130 252 111 237 85 226 M153 244 C176 224 193 215 217 207 M153 203 C133 189 116 180 96 174 M151 174 C171 159 185 148 200 135" strokeWidth="1.1" />
                <path d="M112 242 C91 245 76 236 66 217 C86 214 102 220 112 242Z M187 223 C193 203 207 192 229 191 C224 210 210 222 187 223Z M119 187 C102 190 88 181 81 163 C98 162 112 170 119 187Z M178 153 C181 136 193 125 211 123 C207 139 195 150 178 153Z" fill="currentColor" fillOpacity=".13" strokeWidth="1.1" />
                <path d="M150 120 C133 110 127 94 132 77 C145 83 151 97 150 120Z M152 120 C168 109 173 94 168 77 C156 84 150 99 152 120Z M150 94 C141 79 143 62 151 48 C160 63 160 80 150 94Z" fill="currentColor" fillOpacity=".18" strokeWidth="1.1" />
                <path d="M150 331 C142 338 133 340 124 341 M150 331 C158 338 168 341 178 342" strokeWidth=".8" />
                <path d="M73 226 L103 235 M196 216 L220 199 M88 169 L110 181 M186 145 L204 130" strokeWidth=".6" opacity=".65" />
              </g>
              <g fill="currentColor"><circle cx="150" cy="38" r="2"/><circle cx="62" cy="196" r="1.5"/><circle cx="238" cy="181" r="1.5"/></g>
            </svg>
            <span className="specimen-art-label">Fig. 01 · Botanical study</span>
          </div>
          <div className="specimen-info" data-info>
            <div className="specimen-kicker">A specimen for your collection</div>
            <h1 ref={titleRef}>{name}</h1>
            <p className="specimen-description">A little piece of the natural world, gathered for the curious and the patient.</p>
            <dl className="specimen-facts">
              <div><dt>Collection</dt><dd>The seed archive</dd></div>
              <div><dt>Growing notes</dt><dd>Let curiosity lead</dd></div>
              <div><dt>Specimen</dt><dd>Open-pollinated</dd></div>
            </dl>
            <div className="specimen-save">
              <div className="specimen-save-copy"><span className="specimen-save-label">Save specimen</span><span className="specimen-save-note">Keep it close for later</span></div>
              <Switch className="specimen-switch" aria-label="Save" checked={saved} onCheckedChange={setSaved}><SwitchThumb className="specimen-thumb" /></Switch>
            </div>
          </div>
        </div>
        <div className="specimen-footer"><span>Collected with care</span><span>For the love of growing ↗</span></div>
      </div>
    </section>
  );
}
