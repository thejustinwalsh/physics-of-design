import React, { useEffect, useRef, useState } from 'react';

type Slot = { id: string; time: string; seats: number };

const css = `
  * { box-sizing: border-box; }
  :root { color: #291e17; background: #f3e9d4; font-family: Geist, sans-serif; }
  body { min-width: 0; }
  button, input { font: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: default; }
  button:focus-visible, input:focus-visible { outline: 3px solid #263f93; outline-offset: 4px; }
  .press {
    --paper: #f3e9d4;
    --ink: #291e17;
    --rust: #bf4329;
    --blue: #263f93;
    max-width: 1440px;
    margin: auto;
    padding: 0 4vw 32px;
  }
  .masthead {
    border-top: 6px solid var(--ink);
    border-bottom: 1px solid var(--ink);
    margin-top: 12px;
    height: 56px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand { font-weight: 860; font-size: 24px; line-height: .9; letter-spacing: -.075em; display: flex; gap: 8px; align-items: center; }
  .brand-mark { width: 31px; height: 19px; display: inline-block; position: relative; overflow: hidden; }
  .brand-mark::before, .brand-mark::after { content:""; width: 20px; height: 19px; border-radius: 50%; position: absolute; }
  .brand-mark::before { background: var(--rust); left: 0; }
  .brand-mark::after { background: var(--blue); right: 0; mix-blend-mode: multiply; }
  .issue { font: 500 10px/1.25 Mono, monospace; text-align: right; text-transform: uppercase; }
  .edition { display: flex; flex-direction: column; gap: 14px; margin-top: 24px; }
  .heading { display: flex; flex-direction: column; gap: 8px; }
  .eyebrow { font: 600 11px/1.35 Mono, monospace; color: var(--rust); text-transform: uppercase; letter-spacing: .07em; }
  h1 { margin: 0; font-size: clamp(39px, 9.8vw, 82px); font-weight: 780; letter-spacing: -.075em; line-height: .95; max-width: 13ch; overflow-wrap: anywhere; }
  .detail { display: flex; gap: 10px; justify-content: space-between; align-items: baseline; font-weight: 550; font-size: 15px; border-bottom: 1px solid var(--ink); padding-bottom: 9px; }
  .detail strong { font-size: 20px; font-weight: 740; }
  .print { min-width: 0; display: flex; flex-direction: column; border: 1px solid var(--ink); }
  .poster { display: block; width: 100%; aspect-ratio: 640/410; background: #eadcc0; }
  .registration { border-top: 1px solid var(--ink); display: flex; align-items: center; gap: 12px; padding: 0 10px; min-height: 52px; }
  .registration label { font: 550 10px/1.2 Mono, monospace; text-transform: uppercase; min-width: 86px; }
  .registration label b { color: var(--blue); font: inherit; display: block; }
  .registration input { min-width: 44px; width: 100%; height: 44px; margin: 0; flex: 1; accent-color: var(--blue); cursor: ew-resize; }
  .offset-readout { min-width: 3ch; font: 600 11px/1 Mono, monospace; font-variant-numeric: tabular-nums; }
  .booking { display: flex; flex-direction: column; min-width: 0; }
  .booking-title { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding-bottom: 9px; border-bottom: 2px solid var(--ink); }
  .booking-title h2 { font: italic 650 25px/1 News, serif; margin: 0; letter-spacing: -.035em; }
  .booking-title small { font: 500 10px/1.3 Mono, monospace; text-align: right; text-transform: uppercase; }
  .slot { display: flex; align-items: center; gap: 10px; min-height: 58px; padding: 5px 0; border-bottom: 1px solid var(--ink); }
  .time { font-size: 25px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; letter-spacing: -.045em; white-space: nowrap; }
  .seats { font: 500 11px/1.3 Mono, monospace; flex: 1; }
  .reserve, .back { background: var(--blue); color: #fff9ec; min-height: 44px; min-width: 44px; border: none; padding: 0 13px; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 14px; font-weight: 700; transition: background-color .15s, color .15s; }
  .reserve:enabled:hover, .back:hover { background: var(--ink); }
  .reserve:disabled { background: transparent; color: #6d6252; border: 1px solid #8f806c; }
  .slot.sold .time { color: #6d6252; }
  .reserve span { font-size: 18px; font-weight: 500; }
  .confirmation { padding: 24px 0; border-bottom: 1px solid var(--ink); }
  .confirmation .stamp { font: 600 11px/1.3 Mono, monospace; color: var(--rust); text-transform: uppercase; }
  .confirmation h3 { font: 780 44px/.95 Geist, sans-serif; letter-spacing: -.055em; margin: 8px 0; }
  .confirmation p { margin: 12px 0 20px; font-size: 15px; line-height: 1.4; }
  .note { font: italic 500 15px/1.3 News, serif; margin: 12px 0 0; }
  @media (min-width: 700px) {
    .press { padding: 0 4.2vw 36px; }
    .masthead { margin-top: 24px; height: 65px; }
    .brand { font-size: 30px; }
    .issue { font-size: 11px; }
    .edition { margin-top: 34px; gap: 24px; }
    h1 { font-size: clamp(52px, 8vw, 110px); max-width: none; }
    .heading { gap: 12px; }
    .eyebrow { font-size: 12px; }
    .detail { font-size: 18px; }
    .detail strong { font-size: 25px; }
    .booking-title h2 { font-size: 33px; }
    .slot { min-height: 62px; }
    .time { font-size: 30px; }
    .seats { font-size: 13px; padding-left: 12px; }
    .reserve { min-width: 124px; }
    .registration { padding: 0 18px; min-height: 58px; }
    .registration label { font-size: 12px; min-width: 100px; }
  }
  @media (min-width: 1000px) {
    .edition { display: flex; flex-flow: column wrap; align-content: space-between; column-gap: 5%; row-gap: 24px; }
    .heading, .booking { width: 38%; }
    .heading { order: 1; }
    .booking { order: 2; }
    .print { width: 57%; order: 3; }
    .edition { display: grid; grid-template-columns: minmax(0, 38fr) minmax(0, 57fr); grid-template-rows: min-content 1fr; align-items: start; }
    .heading, .booking, .print { width: auto; }
    .heading { grid-column: 1; grid-row: 1; }
    .booking { grid-column: 1; grid-row: 2; }
    .print { grid-column: 2; grid-row: 1 / 3; align-self: center; }
    h1 { font-size: clamp(60px, 6.7vw, 102px); }
    .masthead { height: 78px; }
    .edition { margin-top: 48px; }
    .booking-title h2 { font-size: 36px; }
    .slot { min-height: 66px; }
  }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
`;

const portrait = 'M34 341 L34 277 C13 240 6 195 11 136 C15 64 55 20 121 20 C180 20 222 53 224 111 C225 132 227 149 247 173 L256 186 Q261 199 244 202 L226 204 Q235 218 221 226 Q237 235 219 247 C225 270 209 282 181 281 L174 340 Z';

function makePlate(color: string, reverse: boolean) {
  const plate = document.createElement('canvas');
  plate.width = 640;
  plate.height = 410;
  const ctx = plate.getContext('2d')!;
  ctx.save();
  if (reverse) {
    ctx.translate(490, 21);
    ctx.scale(-1, 1);
  } else ctx.translate(127, 35);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(portrait));
  ctx.globalCompositeOperation = 'destination-out';
  // Carve hair, eye and ear channels into the plate to simulate a hand-cut image.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D('M16 142 Q55 102 127 116 Q179 115 217 87 M23 123 Q72 80 144 98 Q184 99 209 72 M31 102 Q79 60 163 81 Q187 81 199 59 M43 79 Q86 48 151 63 Q176 63 184 45 M60 57 Q102 35 152 47'));
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D('M162 159 Q181 147 203 159 L211 155 M225 225 Q212 228 206 224 M105 172 C80 148 57 168 65 191 C70 210 85 216 90 232 M82 183 Q101 182 91 200 M173 286 Q116 277 103 239'));
  ctx.beginPath();
  ctx.ellipse(189, 158, 5.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Registration target and dotted geometric ornament.
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(191, 309, 14, 0, Math.PI * 2);
  ctx.moveTo(172, 309);
  ctx.lineTo(210, 309);
  ctx.moveTo(191, 290);
  ctx.lineTo(191, 328);
  ctx.stroke();
  ctx.restore();
  // Ink dropout texture is stable on each plate and travels with it.
  let seed = reverse ? 419 : 812;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 24000; i++) {
    const x = random() * 640, y = random() * 410;
    ctx.globalAlpha = .15 + random() * .65;
    ctx.fillRect(x, y, .3 + random() * 2, .3 + random() * 1.6);
  }
  return plate;
}

function Artwork({ value }: { value: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plates = useRef<HTMLCanvasElement[] | null>(null);
  useEffect(() => {
    if (!plates.current) plates.current = [makePlate('#c4462a', false), makePlate('#324ba4', true)];
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.clearRect(0, 0, 640, 410);
    ctx.fillStyle = '#e9dbbf';
    ctx.fillRect(0, 0, 640, 410);
    // Fine paper grain beneath both impressions.
    let seed = 972;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = 'rgba(88,61,28,.13)';
    for (let i = 0; i < 9000; i++) ctx.fillRect(random()*640, random()*410, .5, .7);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(plates.current[0], 0, 0);
    ctx.drawImage(plates.current[1], (value - 50) * 1.25, (value - 50) * -.34);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#9c4029';
    ctx.font = 'bold 11px Mono, monospace';
    ctx.fillText('I / VERMILION', 19, 28);
    ctx.fillStyle = '#324ba4';
    ctx.textAlign = 'right';
    ctx.fillText('II / ULTRAMARINE', 621, 28);
    ctx.font = 'italic 20px News, serif';
    ctx.fillText('Two ways of seeing.', 621, 386);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#9c4029';
    ctx.lineWidth = 1.5;
    for (const [x,y] of [[19,390],[621,48]]) {
      ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x+5,y); ctx.moveTo(x,y-5); ctx.lineTo(x,y+5); ctx.stroke();
    }
  }, [value]);
  return <canvas className="poster" ref={canvasRef} width={640} height={410} data-testid="art" aria-label="Two overlapping textured portraits printed in vermilion and ultramarine" role="img" />;
}

export default function App({ title, slots }: { title: string; slots: Slot[] }) {
  const [offset, setOffset] = useState(50);
  const [booking, setBooking] = useState<Slot | null>(null);
  return (
    <main className="press">
      <style>{css}</style>
      <header className="masthead">
        <div className="brand"><span className="brand-mark" aria-hidden="true"/>PRESS ROOM</div>
        <span className="issue">Independent risograph studio<br/>Workshop / 01</span>
      </header>
      <div className="edition">
        <section className="heading">
          <span className="eyebrow">Hands-on printmaking workshop</span>
          <h1 data-testid="title">{title}</h1>
          <div className="detail"><span>Saturday 17 April</span><strong>$45</strong></div>
        </section>
        <section className="print" aria-label="Interactive two-ink print">
          <Artwork value={offset} />
          <div className="registration">
            <label htmlFor="plate-offset">Move plate <b>II / Blue ink</b></label>
            <input id="plate-offset" data-testid="offset" type="range" min="0" max="100" step="1" value={offset} onChange={event => setOffset(Number(event.target.value))} />
            <output className="offset-readout" htmlFor="plate-offset">{String(offset).padStart(3,'0')}</output>
          </div>
        </section>
        <section className="booking" aria-label="Workshop times">
          <div className="booking-title"><h2>Find your place.</h2><small>All levels welcome</small></div>
          {booking ? (
            <div data-testid="confirmation" className="confirmation" aria-live="polite">
              <span className="stamp">Seat reserved</span>
              <h3>{booking.time} / You're in.</h3>
              <p>Saturday 17 April · Double exposure risograph workshop</p>
              <button className="back" data-testid="back" onClick={() => setBooking(null)}>← Back to times</button>
            </div>
          ) : slots.map(slot => (
            <div key={slot.id} className={`slot ${slot.seats === 0 ? 'sold' : ''}`} data-testid={`row-${slot.id}`}>
              <span className="time">{slot.time}</span>
              <span className="seats">{slot.seats} {slot.seats === 1 ? 'seat' : 'seats'} left</span>
              <button className="reserve" data-testid={`book-${slot.id}`} disabled={slot.seats === 0} onClick={() => setBooking(slot)}>{slot.seats === 0 ? 'Sold out' : <>Reserve <span aria-hidden="true">↗</span></>}</button>
            </div>
          ))}
          <p className="note">Come as you are. Leave with a print of your own.</p>
        </section>
      </div>
    </main>
  );
}
