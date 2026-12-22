import React, { useId, useState } from "react";

type Slot = { id: string; time: string; seats: number };
type Props = { title: string; slots: Slot[] };

function Print({ offset }: { offset: number }) {
  const grain = useId();
  const dots = useId();
  const delta = (offset - 50) * 1.25;
  return (
    <svg className="print" data-testid="art" viewBox="0 0 580 365" role="img" aria-label="Two-color print of an eye and a solar disc in shifting registration">
      <defs>
        <filter id={grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch" result="noise" />
          <feColorMatrix in="noise" type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".34" />
          </feComponentTransfer>
        </filter>
        <pattern id={dots} x="0" y="0" width="5.2" height="5.2" patternUnits="userSpaceOnUse">
          <circle cx="1.7" cy="1.7" r="1.35" fill="#203ec1"/>
        </pattern>
      </defs>
      <rect width="580" height="365" fill="#efdfb8"/>
      <g stroke="#173baf" strokeWidth="1" fill="none">
        {[[22,22],[558,22],[22,343],[558,343]].map(([x,y],i) =>
          <path key={i} d={`M${x - 9} ${y}h18m-9 -9v18`}/>
        )}
        <rect x="22" y="22" width="536" height="321" strokeDasharray="1 4"/>
      </g>
      <g fill="#203ec1">
        <path d="M49 207C90 125 191 62 287 64C390 66 482 121 531 207C468 285 386 310 287 308C187 308 105 267 49 207Z"/>
        <path fill="#efdfb8" d="M82 205C138 148 208 117 290 117C371 117 451 149 498 205C440 256 369 281 290 281C211 281 134 257 82 205Z"/>
        <path d="M91 202Q173 128 290 125Q417 125 489 202Q426 160 290 160Q160 160 91 202Z"/>
        <circle cx="290" cy="201" r="84" fill={`url(#${dots})`}/>
        <circle cx="290" cy="201" r="57"/>
        <circle cx="269" cy="175" r="18" fill="#efdfb8"/>
        <circle cx="307" cy="231" r="7" fill="#efdfb8"/>
        {Array.from({ length: 13 }, (_, i) => {
          const x = 86 + i * 34;
          const y = 124 - 54 * Math.sin(i / 12 * Math.PI);
          const skew = (x - 290) * .20;
          return <path key={i} d={`M${x - 5} ${y + 16}L${x + skew - 8} ${y - 24}L${x + skew + 5} ${y - 28}L${x + 6} ${y + 14}Z`}/>
        })}
        <path d="M71 251Q174 334 290 328Q414 328 508 251" stroke="#203ec1" strokeWidth="8" fill="none"/>
        <path d="M99 283Q174 334 253 340M481 283Q414 334 327 340" stroke="#203ec1" strokeWidth="2.6" fill="none"/>
      </g>
      <g style={{ mixBlendMode: "multiply" }} transform={`translate(${delta} 0)`} fill="#f25b30">
        <path d="M249 50a128 128 0 1 1 0 256a128 128 0 0 1 0-256Zm0 24a104 104 0 1 0 0 208a104 104 0 0 0 0-208Z" fillRule="evenodd"/>
        <circle cx="249" cy="178" r="94"/>
        <path d="M155 168h189v8H155zm0 17h189v5H155zm8 15h172v4H163zm8 14h157v3H171z" fill="#efdfb8"/>
        <path d="M249 28l9 17-9 13-9-13Zm0 274 9 14-9 17-9-17ZM100 178l18-9 13 9-13 9Zm279 0 14-9 17 9-17 9ZM145 75l19 5-4 18-18-5Zm208 204 19 5-4 18-18-5Zm0-204 19-5-4 18-18 5ZM145 279l19-5-4 18-18 5Z"/>
      </g>
      <g fill="#173baf" fontFamily="Mono, monospace" fontSize="10" fontWeight="700" letterSpacing="1.2">
        <text x="35" y="41">FIG. 01 / THE OVERPRINT</text>
        <text x="545" y="333" textAnchor="end">02 INKS • 01 IMAGE</text>
      </g>
      <rect width="580" height="365" filter={`url(#${grain})`} style={{ mixBlendMode: "multiply" }} opacity=".53" pointerEvents="none"/>
    </svg>
  );
}

export default function App({ title, slots }: Props) {
  const [offset, setOffset] = useState(50);
  const [selected, setSelected] = useState<Slot | null>(null);
  return (
    <div className="press">
      <style>{`
      * { box-sizing: border-box }
      .press {
        --ink: #173baf; --paper: #f6eed8; --rust: #95351f;
        background:#f6eed8; color:var(--ink); min-height:100svh;
        font-family:Geist, sans-serif; padding:0 clamp(16px,4.3vw,64px) 30px;
      }
      .masthead { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid var(--ink); gap:16px; min-height:58px }
      .wordmark { font-size:21px; font-weight:900; letter-spacing:-.065em; line-height:.86; transform:rotate(-3deg); padding:10px 0; }
      .edition, .eyebrow, .plate-label, .meta, .index, .row-note { font-family:Mono, monospace; }
      .edition { text-align:right; font-size:11px; letter-spacing:-.04em; line-height:1.2; }
      .content { max-width:1440px; margin:auto; }
      .hero { display:flex; gap:16px; align-items:flex-end; justify-content:space-between; margin:20px 0 17px; }
      .eyebrow { font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:.025em; margin:0 0 6px; }
      h1 { font-size:clamp(40px,6.7vw,104px); line-height:.99; letter-spacing:-.06em; margin:0; font-weight:810; max-width:23ch; overflow-wrap:anywhere; }
      .meta { display:flex; flex-direction:column; gap:6px; text-align:right; white-space:nowrap; line-height:1.3; font-size:14px; padding-bottom:5px; }
      .meta strong { font-size:24px; }
      .grid { display:flex; gap:clamp(23px,4vw,72px); min-width:0; }
      .poster { flex:1 1 62%; min-width:0; }
      .print { display:block; width:100%; height:auto; border:2px solid var(--ink); background:#efdfb8; }
      .plate-controls { display:flex; align-items:center; justify-content:space-between; gap:15px; padding:8px 0; border-bottom:1px solid var(--ink); }
      .plate-label { font-size:11px; font-weight:650; line-height:1.3; flex-shrink:0; }
      .registration { display:flex; align-items:center; gap:10px; flex:1; max-width:330px; min-width:0; }
      input[type=range] { appearance:none; -webkit-appearance:none; flex:1 1 0; width:0; min-width:44px; height:44px; margin:0; cursor:ew-resize; background:transparent; touch-action:pan-y; }
      input[type=range]::-webkit-slider-runnable-track { height:9px; background:#e2d4ad; border:1px solid var(--ink); }
      input[type=range]::-webkit-slider-thumb { appearance:none; width:20px; height:28px; margin-top:-10px; background:#f25b30; border:2px solid var(--ink); border-radius:0; box-shadow:2px 2px 0 var(--ink); }
      input[type=range]::-moz-range-track { height:9px; background:#e2d4ad; border:1px solid var(--ink); }
      input[type=range]::-moz-range-thumb { width:18px; height:26px; background:#f25b30; border:2px solid var(--ink); border-radius:0; }
      .registration output { flex:0 0 36px; width:36px; min-width:0; text-align:right; font:600 12px Mono, monospace; font-variant-numeric:tabular-nums; }
      .booking { flex:1 1 38%; min-width:0; }
      .booking-header { display:flex; justify-content:space-between; align-items:baseline; gap:10px; border-bottom:3px solid var(--ink); padding:0 0 10px; }
      h2 { font:italic 650 clamp(30px,3.8vw,52px)/1 News, serif; margin:0; letter-spacing:-.055em; }
      .index { color:var(--rust); font-size:11px; white-space:nowrap; font-weight:650; }
      .slot { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:13px 0; border-bottom:1px solid var(--ink); min-height:76px; }
      .slot-time { font-size:clamp(28px,3vw,43px); font-weight:720; line-height:1; letter-spacing:-.04em; font-variant-numeric:tabular-nums; }
      .row-note { display:block; font-size:12px; margin-top:5px; line-height:1.2; }
      .sold .slot-time, .sold .row-note { color:#6b6047; }
      button { appearance:none; border:1px solid var(--ink); color:var(--paper); background:var(--ink); min-height:44px; min-width:128px; padding:8px 12px; font:650 13px/1.2 Geist,sans-serif; cursor:pointer; transition:box-shadow 120ms ease; }
      button:disabled { background:transparent; color:#6b6047; border-color:#6b6047; cursor:default; }
      button:not(:disabled):hover { box-shadow:3px 3px 0 #f25b30; }
      button:focus-visible, input:focus-visible { outline:3px solid var(--rust); outline-offset:3px; }
      .afterword { font:italic 500 19px/1.27 News,serif; margin:16px 0 0; }
      .confirmation { border-bottom:1px solid var(--ink); padding:20px 0; }
      .confirmation p { font-size:20px; line-height:1.3; }
      .confirmation button { margin:10px 0; }
      @media(max-width:767px) {
        .press { padding:0 17px 22px; }
        .masthead { min-height:47px; }
        .wordmark { font-size:19px; }
        .hero { margin:14px 0 12px; flex-wrap:wrap; align-items:flex-start; gap:7px; }
        h1 { font-size:clamp(37px,10.2vw,66px); max-width:none; }
        .meta { flex-direction:row; align-items:center; text-align:left; justify-content:space-between; width:100%; padding:0; font-size:12px; border-top:1px solid var(--ink); padding-top:7px; }
        .meta strong { font-size:15px; }
        .grid { gap:19px; flex-direction:column; }
        .plate-controls { padding:4px 0; }
        .booking-header { padding-bottom:8px; }
        .slot { padding:8px 0; min-height:63px; }
        button { min-width:112px; }
      }
      @media (min-width:768px) and (max-width:1100px) and (orientation:portrait) and (min-height:940px) {
        .content { max-width:660px; }
        .hero { flex-wrap:wrap; gap:10px; margin:16px 0 14px; }
        h1 { font-size:clamp(43px,6vw,66px); max-width:none; }
        .meta { width:100%; flex-direction:row; justify-content:space-between; align-items:center; padding:8px 0 0; border-top:1px solid var(--ink); }
        .meta strong { font-size:17px; }
        .grid { flex-direction:column; gap:19px; }
        .plate-controls { padding:5px 0; }
        .slot { padding:8px 0; min-height:64px; }
      }
      @media (min-width:768px) and (max-width:1050px) and (max-height:939px) {
        .grid { gap:25px; }
        .hero { align-items:flex-start; }
        .meta { align-self:flex-end; }
        .slot { padding:10px 0; min-height:72px; }
      }
      @media (max-width:767px) and (max-height:720px) {
        .print { width:clamp(198px,calc(100% - (740px - 100svh) * 1.6),100%); margin-inline:auto; }
      }
      @media (max-width:767px) and (max-height:635px) {
        .print { width:100%; }
        .booking { order:-1; }
      }
      @media(prefers-reduced-motion:reduce) { button { transition:none; } }
      `}</style>
      <header className="masthead content">
        <div className="wordmark">PRESS<br/> ROOM<span aria-hidden="true">✳</span></div>
        <div className="edition">INDEPENDENT RISOGRAPH STUDIO<br/>WORKSHOP / EDITION 01</div>
      </header>
      <main className="content">
        <section className="hero">
          <div>
            <p className="eyebrow">Hands-on printmaking / beginner workshop</p>
            <h1 data-testid="title">{title}</h1>
          </div>
          <div className="meta"><span>Saturday 17 April</span><strong>$45</strong></div>
        </section>
        <div className="grid">
          <section className="poster" aria-label="Interactive print">
            <Print offset={offset}/>
            <div className="plate-controls">
              <label className="plate-label" htmlFor="plate-offset">↔ SHIFT THE<br/>VERMILION PLATE</label>
              <div className="registration">
                <input id="plate-offset" data-testid="offset" aria-label="Shift vermilion ink plate" type="range" min="0" max="100" step="1" value={offset} onChange={event => setOffset(Number(event.target.value))}/>
                <output htmlFor="plate-offset">{offset}%</output>
              </div>
            </div>
          </section>
          <section className="booking" aria-label="Workshop bookings">
            <div className="booking-header">
              <h2>{selected ? "You're in." : "Make a print."}</h2>
              <span className="index">{selected ? "BOOKED" : "SELECT A TIME"}</span>
            </div>
            {selected ? (
              <div className="confirmation" data-testid="confirmation" role="status">
                <p>Your seat is reserved for <strong>{selected.time}</strong> on Saturday 17 April.</p>
                <button data-testid="back" onClick={() => setSelected(null)}>Back to times</button>
              </div>
            ) : (
              <div>
                {slots.map(slot => (
                  <div className={`slot${slot.seats <= 0 ? " sold" : ""}`} data-testid={`row-${slot.id}`} key={slot.id}>
                    <div><div className="slot-time">{slot.time}</div><span className="row-note">{slot.seats} {slot.seats === 1 ? "seat" : "seats"} left</span></div>
                    <button data-testid={`book-${slot.id}`} disabled={slot.seats <= 0} onClick={() => setSelected(slot)}>{slot.seats <= 0 ? "Sold out" : "Reserve →"}</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <p className="afterword">Two inks, one image. Each layer leaves an impression.</p>
      </main>
    </div>
  );
}
