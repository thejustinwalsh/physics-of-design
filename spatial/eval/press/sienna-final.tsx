import React, { useState } from 'react';

type Slot = { id: string; time: string; seats: number };
type Props = { title: string; slots: Slot[] };

export default function App({ title, slots }: Props) {
  const [offset, setOffset] = useState(50);
  const [booking, setBooking] = useState<Slot | null>(null);
  const [reserved, setReserved] = useState<Record<string, number>>({});
  const availableSlots = slots.map(slot => ({ ...slot, seats: Math.max(0, slot.seats - (reserved[slot.id] ?? 0)) }));

  function reserve(slot: Slot) {
    setReserved(current => ({ ...current, [slot.id]: (current[slot.id] ?? 0) + 1 }));
    setBooking(slot);
  }
  const shift = (offset - 50) * 1.10;

  return (
    <div className="press-room">
      <style>{`
        .press-room { --paper:#f5eddb; --ink:#153963; --orange:#f15a33; --rule:#153963; min-height:100vh; box-sizing:border-box; background:var(--paper); color:var(--ink); font-family:Geist,Arial,sans-serif; }
        .press-room *, .press-room *:before, .press-room *:after { box-sizing:border-box; }
        .press-room button,.press-room input { font:inherit; }
        .press-room button:focus-visible,.press-room input:focus-visible { outline:3px dotted var(--ink); outline-offset:4px; }
        .press-room .wrap { max-width:1480px; padding:0 22px 30px; margin:0 auto; }
        .press-room header { display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:1px solid var(--rule); min-height:49px; }
        .press-room .brand { font-size:22px; font-weight:850; letter-spacing:-.045em; line-height:1; white-space:nowrap; }
        .press-room .brand-mark { display:inline-block; width:13px; height:13px; border:3px solid var(--ink); position:relative; margin-right:9px; transform:rotate(45deg); vertical-align:1px; }
        .press-room .brand-mark:after { content:''; display:block; width:11px; height:11px; position:absolute; background:var(--orange); left:3px; top:-6px; mix-blend-mode:multiply; }
        .press-room .issue { font:10px/1.3 Mono,monospace; text-align:right; text-transform:uppercase; letter-spacing:.03em; }
        .press-room .intro { padding:13px 0 11px; }
        .press-room .kicker { font:11px/1.35 Mono,monospace; letter-spacing:.055em; text-transform:uppercase; margin:0 0 6px; }
        .press-room h1 { font-size:clamp(39px,10.4vw,86px); font-weight:800; line-height:.97; letter-spacing:-.05em; margin:0; overflow-wrap:anywhere; }
        .press-room .date { margin:9px 0 0; display:flex; flex-wrap:wrap; gap:3px 13px; align-items:baseline; font-size:14px; font-weight:650; line-height:1.3; }
        .press-room .date .bullet { color:#ae3d22; }
        .press-room .date em { font:italic 17px/1.1 News,Georgia,serif; }
        .press-room .composition { display:flex; flex-direction:column; gap:17px; }
        .press-room .print { min-width:0; }
        .press-room .art { aspect-ratio:760 / 410; width:100%; overflow:hidden; border:1px solid var(--ink); background:#f8ecd3; display:block; }
        .press-room .art svg { width:100%; height:100%; display:block; }
        .press-room .slider { display:flex; justify-content:space-between; align-items:center; min-height:51px; border-bottom:1px solid var(--ink); gap:12px; }
        .press-room .register { display:flex; flex-direction:column; flex-shrink:0; }
        .press-room label { font:800 12px/1.16 Geist,sans-serif; }
        .press-room .register span { font:10px/1.2 Mono,monospace; margin-top:2px; }
        .press-room input[type=range] { width:100%; min-width:44px; height:44px; margin:0; appearance:none; background:transparent; cursor:ew-resize; }
        .press-room input[type=range]::-webkit-slider-runnable-track { height:3px; background:var(--ink); }
        .press-room input[type=range]::-webkit-slider-thumb { appearance:none; width:23px; height:23px; background:var(--orange); border:2px solid var(--ink); border-radius:0; margin-top:-10px; box-shadow:2px 2px 0 var(--ink); }
        .press-room input[type=range]::-moz-range-track { height:3px; background:var(--ink); }
        .press-room input[type=range]::-moz-range-thumb { width:23px; height:23px; background:var(--orange); border:2px solid var(--ink); border-radius:0; }
        .press-room .reading { font:11px/1 Mono,monospace; min-width:31px; text-align:right; }
        .press-room .bookings { min-width:0; }
        .press-room .booking-head { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:9px; }
        .press-room h2 { font-size:29px; line-height:1; letter-spacing:-.045em; margin:0; font-weight:760; }
        .press-room .price { font:italic 24px/1 News,Georgia,serif; flex-shrink:0; }
        .press-room .slot { border-top:1px solid var(--rule); padding:7px 0; display:flex; align-items:center; gap:10px; min-height:65px; }
        .press-room .slots { border-bottom:1px solid var(--rule); }
        .press-room .time { font:750 25px/.98 Geist,sans-serif; letter-spacing:-.035em; min-width:72px; font-variant-numeric:tabular-nums; }
        .press-room .seat { font:11px/1.25 Mono,monospace; flex:1; }
        .press-room .seat i { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--orange); margin-right:5px; }
        .press-room .slot.sold .seat i { background:transparent; border:1px solid currentColor; }
        .press-room button { display:inline-flex; justify-content:center; align-items:center; gap:10px; font-size:13px; font-weight:800; border:1px solid var(--ink); min-width:105px; min-height:44px; background:var(--ink); color:var(--paper); padding:7px 13px; cursor:pointer; text-align:center; transition:background .12s ease,color .12s ease,transform .12s ease; }
        .press-room button:not([disabled]):hover { background:var(--orange); color:#102e50; }
        .press-room button:not([disabled]):active { transform:translate(1px,1px); }
        .press-room button[disabled] { background:transparent; color:var(--ink); cursor:default; border-color:#87918e; font-weight:500; }
        .press-room .note { font:italic 16px/1.3 News,Georgia,serif; margin:15px 0 0; }
        .press-room .confirmation { padding:20px 0; border-block:1px solid var(--ink); }
        .press-room .confirmation strong { font-size:36px; letter-spacing:-.07em; display:block; margin-bottom:3px; }
        .press-room .confirmation p { margin:5px 0 20px; }
        @media(min-width:760px) {
          .press-room .wrap { padding:0 36px 40px; }
          .press-room header { min-height:64px; }
          .press-room .brand { font-size:28px; }
          .press-room .issue { font-size:12px; }
          .press-room .intro { padding:28px 0 22px; }
          .press-room h1 { font-size:clamp(58px,7vw,100px); }
          .press-room .kicker { font-size:12px; margin-bottom:10px; }
          .press-room .date { font-size:17px; margin-top:19px; }
          .press-room .date em { font-size:21px; }
          .press-room .composition { gap:30px; }
          .press-room .bookings { width:100%; }
          .press-room .slider { min-height:59px; }
          .press-room h2 { font-size:36px; }
          .press-room .price { font-size:30px; }
          .press-room .slot { min-height:74px; }
          .press-room .time { font-size:32px; min-width:108px; }
          .press-room .seat { font-size:12px; }
          .press-room button { min-width:133px; font-size:15px; }
        }
        @media(min-width:1050px) {
          .press-room .wrap { padding:0 54px 45px; }
          .press-room .intro { padding:31px 0 25px; }
          .press-room .composition { flex-direction:row; gap:45px; }
          .press-room .print { flex:1.52; }
          .press-room .bookings { flex:1; padding-top:8px; }
          .press-room .slot { min-height:82px; }
          .press-room .booking-head { margin-bottom:20px; }
          .press-room .time { font-size:37px; }
        }
        @media(prefers-reduced-motion:reduce) { .press-room button { transition:none; } }
      `}</style>
      <main className="wrap">
        <header><div className="brand"><i className="brand-mark" aria-hidden="true"/>PRESS ROOM</div><div className="issue">Independent print studio<br/>Workshop / 017</div></header>
        <div className="intro">
          <p className="kicker">A hands-on risograph workshop</p>
          <h1 data-testid="title">{title}</h1>
          <p className="date">Saturday 17 April <span className="bullet">✳</span> <em>Make your first two-ink print.</em></p>
        </div>
        <div className="composition">
          <section className="print" aria-label="Interactive printed illustration">
            <div className="art" data-testid="art">
              <svg viewBox="0 0 760 410" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A bird composed of overlapping orange and blue ink plates">
                <defs>
                  <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#245d9d"/></pattern>
                  <pattern id="dotsOrange" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.8" cy="1.8" r="1.2" fill="#f15a33"/></pattern>
                  <pattern id="inklines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 0V7" stroke="#245d9d" strokeWidth="2"/></pattern>
                  <pattern id="speckle" width="41" height="37" patternUnits="userSpaceOnUse">
                    <rect width="41" height="37" fill="white"/>
                    <g fill="black" opacity=".58">
                      <circle cx="3" cy="7" r=".44"/><circle cx="14" cy="5" r=".29"/><circle cx="33" cy="6" r=".58"/><circle cx="6" cy="23" r=".45"/><circle cx="39" cy="29" r=".67"/><circle cx="23" cy="16" r=".5"/><circle cx="29" cy="25" r=".4"/><circle cx="12" cy="34" r=".58"/><circle cx="2" cy="16" r=".22"/><circle cx="17" cy="24" r=".4"/><circle cx="34" cy="18" r=".36"/><circle cx="21" cy="35" r=".3"/><circle cx="8" cy="1" r=".42"/><circle cx="38" cy="2" r=".34"/><circle cx="25" cy="4" r=".36"/><circle cx="17" cy="12" r=".53"/><circle cx="7" cy="14" r=".32"/>
                    </g>
                  </pattern>
                  <mask id="ink-grain"><rect width="760" height="410" fill="url(#speckle)"/></mask>
                  <filter id="paper-noise"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 .15 0 0 0 0 .13 0 0 0 0 .1 0 0 0 .12 0"/></filter>
                </defs>
                <rect width="760" height="410" fill="#f8ecd3"/>
                <g fill="#f15a33" mask="url(#ink-grain)">
                  <circle cx="430" cy="202" r="174" fill="url(#dotsOrange)"/>
                  <circle cx="430" cy="202" r="141"/>
                  <path d="M76 343 L213 248 180 356 246 301 217 398 161 388Z"/>
                  <path d="M140 315 C164 227 236 159 337 156 C377 155 393 173 397 188 L428 208 393 219 C365 311 281 354 140 315Z"/>
                  <path d="M212 278 L298 34 Q362 92 315 202 Q279 258 212 278Z"/>
                  <path d="M176 286 L174 77 Q249 106 259 213 L236 269Z" fill="url(#dotsOrange)"/>
                  <path d="M76 66l31 8-9-32 14 28 13-27-5 35 29 11-34 3-13 28 1-28-29-1 28-9z"/>
                  <circle cx="632" cy="344" r="13"/>
                  <path d="M651 314h1v60h-1M621 344h60v1h-60" stroke="#f15a33"/>
                </g>
                <g transform={`translate(${shift} 0)`} fill="#245d9d" mask="url(#ink-grain)" style={{mixBlendMode:'multiply'}}>
                  <path d="M640 96 C571 49 485 73 447 147 C396 243 452 327 534 327 C597 327 634 289 645 230 L703 230 646 186 Q658 124 640 96Z"/>
                  <path d="M562 150 Q539 175 500 189 Q403 220 250 181 C281 251 358 296 463 275 Q560 259 562 150Z"/>
                  <path d="M448 226 Q392 297 262 289 Q300 328 383 338 L334 377 Q424 356 478 294Z"/>
                  <path d="M535 312 L652 392 630 311 696 344 649 264Z"/>
                  <path d="M551 144 C599 126 646 155 645 194 L703 208 656 229 L643 216 Q627 245 591 250Z" fill="#f8ecd3"/>
                  <circle cx="608" cy="184" r="12"/>
                  <circle cx="608" cy="184" r="4" fill="#f8ecd3"/>
                  <path d="M552 152 L547 160 M534 168 L527 175 M516 185 L509 191 M496 197 L488 200 M474 207 L465 210" fill="none" stroke="#f8ecd3" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M456 266Q387 300 318 252M474 247Q398 278 344 243M486 227Q410 256 371 234" fill="none" stroke="#f8ecd3" strokeWidth="2"/>
                  <path d="M421 24 C450 38 457 67 443 92 C418 80 405 52 421 24Z M470 12 C490 32 484 65 463 85 C443 64 450 29 470 12Z" fill="url(#inklines)"/>
                  <path d="M103 179l25-27 22 22-24 29z" fill="url(#inklines)"/>
                  <circle cx="680" cy="70" r="24" fill="url(#dots)"/>
                </g>
                <rect width="760" height="410" filter="url(#paper-noise)" opacity=".78" pointerEvents="none"/>
                <g fontFamily="Mono, monospace" fontSize="10" fill="#153963">
                  <text x="24" y="25">FIG. 01</text><text x="24" y="39">IN GOOD REGISTER</text>
                  <text x="736" y="383" textAnchor="end">2 INKS / 1 IMPRESSION</text>
                </g>
                <g stroke="#153963" strokeWidth=".8" fill="none"><path d="M16 8v13m-6-7h12M744 8v13m-6-7h12M16 387v13m-6-7h12M744 387v13m-6-7h12"/></g>
              </svg>
            </div>
            <div className="slider">
              <div className="register"><label htmlFor="offset">Shift blue ink</label><span>Try the overprint</span></div>
              <input id="offset" data-testid="offset" type="range" min="0" max="100" step="1" value={offset} onChange={event => setOffset(Number(event.target.value))}/>
              <output className="reading" htmlFor="offset">{offset}%</output>
            </div>
          </section>
          <section className="bookings" aria-label="Workshop booking">
            <div className="booking-head"><h2>{booking ? 'You’re on the list.' : 'Pick a session.'}</h2><span className="price">$45</span></div>
            {booking ? (
              <div className="confirmation" data-testid="confirmation" role="status"><strong>{booking.time}</strong><p>Saturday 17 April · One seat reserved.<br/>See you at the press!</p><button data-testid="back" autoFocus onClick={() => setBooking(null)}>← Back to times</button></div>
            ) : (
              <div className="slots">
                {availableSlots.map(slot => <div className={`slot${slot.seats === 0 ? ' sold' : ''}`} data-testid={`row-${slot.id}`} key={slot.id}>
                  <span className="time">{slot.time}</span><span className="seat"><i aria-hidden="true"/>{slot.seats} {slot.seats === 1 ? 'seat' : 'seats'} left</span>
                  <button data-testid={`book-${slot.id}`} disabled={slot.seats === 0} aria-label={slot.seats === 0 ? `${slot.time} sold out` : `Book ${slot.time}`} onClick={() => reserve(slot)}>{slot.seats === 0 ? 'Sold out' : <>Book <span aria-hidden="true">↗</span></>}</button>
                </div>)}
              </div>
            )}
            <p className="note">First time at the press? All materials are included.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
