import React, { useId, useState } from "react";

type Pass = "Floor" | "Studio";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reservation, setReservation] = useState<Pass | null>(null);
  const id = useId().replace(/:/g, "");
  const price = pass === "Floor" ? 18 : 45;

  function choosePass(choice: Pass) {
    setPass(choice);
    setReservation(null);
  }

  function PosterArt({ compact = false }: { compact?: boolean }) {
    const artId = `${id}-${compact ? "small" : "large"}`;
    const width = compact ? 600 : 1100;
    const cx = compact ? 448 : 820;
    const cy = 150;
    const radius = compact ? 124 : 140;

    return (
      <svg
        className={compact ? "art-mobile" : "art-wide"}
        viewBox={`0 0 ${width} 300`}
        role="img"
        aria-label="Ink in common. A vermilion sun overlaps a teal printing wheel on textured cream paper."
      >
        <defs>
          <pattern id={`${artId}-grain`} width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".65" fill="#2d110b" opacity=".16" />
          </pattern>
          <pattern
            id={`${artId}-lines`}
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-24)"
          >
            <path d="M0 0V7" stroke="#007c90" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width={width} height="300" fill="#f5e6c9" />
        <path d={`M0 263L${width} 64V300H0Z`} fill="#eddbb6" />

        <g
          fill="#2d110b"
          fontFamily="Geist, Arial, sans-serif"
          fontWeight="900"
          letterSpacing={compact ? "-4" : "-7"}
        >
          <text x={compact ? 18 : 25} y="128" fontSize={compact ? 92 : 132}>
            INK IN
          </text>
          <text x={compact ? 15 : 22} y="252" fontSize={compact ? 81 : 132}>
            COMMON
          </text>
        </g>

        <g transform={`translate(${cx} ${cy})`}>
          <g className="ink-wheel">
            <circle r={radius} fill="#f5642d" />
            {Array.from({ length: 24 }, (_, index) => {
              const angle = (index * Math.PI) / 12;
              const end = angle + Math.PI / 25;
              return (
                <path
                  key={index}
                  d={`M0 0L${Math.cos(angle) * radius} ${Math.sin(angle) * radius}A${radius} ${radius} 0 0 1 ${Math.cos(end) * radius} ${Math.sin(end) * radius}Z`}
                  fill="#e84016"
                />
              );
            })}
          </g>
          <circle
            cx="31"
            cy="-19"
            r={radius * 0.76}
            fill="#008b92"
            style={{ mixBlendMode: "multiply" }}
          />
          <circle r={radius * 0.57} fill="#f5e6c9" />
          <circle r={radius * 0.51} fill={`url(#${artId}-lines)`} />
          <circle
            cy="6"
            r={radius * 0.31}
            fill="#e73b0a"
            style={{ mixBlendMode: "multiply" }}
          />
          <circle
            cx="12"
            cy="-4"
            r={radius * 0.23}
            fill="#007c90"
            style={{ mixBlendMode: "multiply" }}
          />
          <circle cx="5" cy="-2" r="8" fill="#f5e6c9" />
        </g>

        {!compact && (
          <g transform="translate(1004 236) rotate(-11)">
            <rect
              x="-58"
              y="-31"
              width="116"
              height="62"
              fill="#fff0cf"
              stroke="#8c6860"
            />
            <text
              textAnchor="middle"
              y="-7"
              fontFamily="Mono, monospace"
              fontSize="10"
              letterSpacing="2"
              fill="#2d110b"
            >
              MADE TO
            </text>
            <text
              textAnchor="middle"
              y="16"
              fontFamily="Geist, Arial, sans-serif"
              fontWeight="880"
              fontSize="23"
              fill="#e03100"
            >
              IMPRINT.
            </text>
          </g>
        )}

        <rect width={width} height="300" fill={`url(#${artId}-grain)`} />
        <g stroke="#8c6860" opacity=".65">
          <path d={`M12 17h18M21 8v18M${width - 30} 17h18M${width - 21} 8v18M12 283h18M21 274v18M${width - 30} 283h18M${width - 21} 274v18`} />
        </g>
      </svg>
    );
  }

  return (
    <div className="signal">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .signal {
          --canvas: #fff3f0;
          --surface: #fffefd;
          --text: #2d110b;
          --muted: #8c6860;
          --border: #9d8a86;
          --action: #e03100;
          --accent: #007c90;
          --ease: linear(0,0.135,0.414,0.699,0.919,1.052,1.108,1.111,1.085,1.051,1.022,1.001,1);
          min-height: 100svh;
          padding: 28px 32px 20px;
          color: var(--text);
          background: var(--canvas);
          font-family: Geist, Arial, sans-serif;
          font-size: 16px;
          line-height: 1.6224;
        }
        .signal ::selection { background: var(--accent); color: white; }
        .signal button {
          min-width: 44px;
          min-height: 44px;
          font: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .signal button:focus-visible {
          outline: 3px solid #009ab1;
          outline-offset: 4px;
        }
        .signal p { margin: 0; }
        .shell { max-width: 1376px; margin: auto; }
        .mono {
          font-family: Mono, "Courier New", monospace;
          font-size: 11px;
          letter-spacing: .075em;
          text-transform: uppercase;
        }
        .masthead {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--text);
        }
        .identity { display: flex; align-items: center; gap: 12px; }
        .registration {
          display: block;
          position: relative;
          flex: 0 0 19px;
          height: 19px;
          margin: 0 3px;
          border: 1px solid var(--action);
          border-radius: 50%;
        }
        .registration::before, .registration::after {
          content: "";
          position: absolute;
          background: var(--action);
        }
        .registration::before { width: 27px; height: 1px; top: 8px; left: -5px; }
        .registration::after { height: 27px; width: 1px; top: -5px; left: 8px; }
        .edition { color: var(--muted); text-align: right; }
        .heading-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
          padding: 29px 0;
        }
        .signal h1 {
          min-width: 0;
          margin: 0;
          font-family: Geist, Arial, sans-serif;
          font-size: 79px;
          font-weight: 880;
          line-height: 1.105;
          letter-spacing: -.0014em;
          overflow-wrap: anywhere;
        }
        .intro { max-width: 280px; flex-shrink: 0; padding-bottom: 5px; }
        .intro em {
          font-family: News, Georgia, serif;
          font-size: 22px;
          line-height: 1.35;
          font-weight: 400;
        }
        .poster { margin: 0; border: 1px solid var(--text); background: #f5e6c9; }
        .poster svg { display: block; width: 100%; height: auto; }
        .poster .art-mobile { display: none; }
        .ink-wheel { animation: print-turn 52s linear infinite; }
        .poster-caption {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 9px 15px;
          color: var(--canvas);
          background: var(--text);
        }
        .event-line {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 16px 0;
          border-bottom: 1px solid var(--text);
        }
        .event-line p { font-weight: 650; }
        .event-line .mono { color: var(--muted); text-align: right; }
        .booking {
          display: grid;
          grid-template-columns: 1fr 1.2fr 1fr;
          gap: 32px;
          align-items: start;
          padding: 26px 0;
          border-bottom: 1px solid var(--text);
        }
        .booking > * { min-width: 0; }
        .step { margin-bottom: 10px; }
        .step-number { color: var(--action); margin-right: 8px; }
        .signal h2 {
          margin: 0 0 10px;
          font-size: 26px;
          font-weight: 750;
          line-height: 1.2;
          letter-spacing: -.04em;
        }
        .booking-intro > p {
          max-width: 34ch;
          color: var(--muted);
          font-size: 14px;
        }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .pass {
          width: 100%;
          color: var(--text);
          background: transparent;
          border: 1px solid var(--border);
          padding: 13px 14px;
          text-align: left;
          transition: background 346ms var(--ease), border-color 346ms var(--ease);
        }
        .pass:hover { background: #ffe5dc; border-color: var(--action); }
        .pass[aria-pressed="true"] {
          background: var(--surface);
          border-color: var(--action);
          box-shadow: inset 0 0 0 1px var(--action);
        }
        .pass-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 18px;
          font-weight: 750;
        }
        .radio {
          display: grid;
          place-items: center;
          flex: 0 0 15px;
          height: 15px;
          border: 1px solid var(--border);
          border-radius: 50%;
        }
        .pass[aria-pressed="true"] .radio { border-color: var(--action); }
        .pass[aria-pressed="true"] .radio::after {
          content: "";
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--action);
        }
        .pass-price {
          display: block;
          margin: 7px 0 3px;
          font-size: 29px;
          line-height: 1.25;
          letter-spacing: -.05em;
        }
        .pass-detail { display: block; color: var(--muted); font-size: 11px; line-height: 1.4; }
        .signal .inclusions { margin-top: 9px; color: var(--muted); font-size: 12px; }
        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 12px;
        }
        .total-row .mono { font-size: 10px; }
        .total-row output { white-space: nowrap; font-size: 32px; font-weight: 750; line-height: 1; letter-spacing: -.05em; }
        .total-row small { margin-left: 4px; font-size: 12px; color: var(--muted); font-weight: 400; letter-spacing: 0; }
        .reserve {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          width: 100%;
          padding: 13px 18px;
          border: 0;
          background: var(--action);
          color: white;
          font-weight: 750 !important;
          transition: background 346ms var(--ease), transform 346ms var(--ease);
        }
        .reserve:hover { background: #b32500; }
        .reserve:active { transform: translateY(2px); }
        .reserve-arrow { font-size: 25px; line-height: 1; transition: transform 346ms var(--ease); }
        .reserve:hover .reserve-arrow { transform: translate(3px, -3px); }
        .signal .reservation-status { min-height: 20px; margin-top: 9px; font-size: 12px; color: var(--muted); }
        .reservation-status.confirmed { color: var(--accent); font-weight: 650; }
        .details {
          display: grid;
          grid-template-columns: 1fr 1.2fr 1fr;
          gap: 32px;
          padding: 24px 0 28px;
        }
        .details .label { color: var(--muted); }
        .details p { margin-top: 8px; font-size: 14px; max-width: 46ch; }
        .closing { font-family: News, Georgia, serif; font-style: italic; font-size: 27px; line-height: 1.25; }
        footer {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px 16px;
          padding-top: 13px;
          border-top: 1px solid var(--border);
          color: var(--muted);
        }
        @keyframes print-turn { to { transform: rotate(360deg); } }
        @media (max-width: 1050px) {
          .signal { padding: 20px 24px; }
          .heading-row { flex-direction: column; align-items: flex-start; gap: 10px; padding: 25px 0; }
          .intro { max-width: 56ch; padding: 0; }
          .booking { grid-template-columns: 1fr 1fr; gap: 16px; }
          .booking-intro { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 24px; }
          .booking-intro > p { max-width: 36ch; }
          .booking-intro .step { margin-bottom: 6px; }
          .booking-intro h2 { margin-bottom: 0; }
          .details { grid-template-columns: 1fr 1fr; gap: 20px; }
          .closing { grid-column: 1 / -1; }
        }
        @media (max-width: 600px) {
          .signal { padding: 16px; }
          .masthead { gap: 10px; padding-bottom: 13px; }
          .masthead .mono, .masthead.mono { font-size: 9px; letter-spacing: .035em; }
          .identity { gap: 8px; }
          .edition { max-width: 82px; }
          .heading-row { padding: 19px 0 17px; gap: 6px; }
          .signal h1 { font-size: 50px; letter-spacing: .0065em; }
          .intro { max-width: 36ch; font-size: 14px; line-height: 1.45; }
          .intro em { font-size: 18px; }
          .poster .art-wide { display: none; }
          .poster .art-mobile { display: block; }
          .poster-caption { padding: 7px 8px; gap: 12px; font-size: 8px; letter-spacing: .02em; line-height: 1.45; }
          .poster-caption span { max-width: 47%; }
          .poster-caption span:last-child { text-align: right; }
          .event-line { padding: 11px 0; }
          .event-line p { font-size: 13px; line-height: 1.5; }
          .event-line > .mono { display: none; }
          .booking { grid-template-columns: 1fr; gap: 12px; padding: 16px 0 19px; }
          .booking-intro { display: block; grid-column: auto; }
          .step { font-size: 10px; }
          .signal h2 { font-size: 24px; }
          .booking-intro > p { margin-top: 5px; font-size: 13px; max-width: 40ch; }
          .pass { padding: 10px 12px; }
          .pass-top { font-size: 17px; }
          .pass-price { margin: 3px 0; font-size: 27px; }
          .pass-detail { font-size: 10px; }
          .signal .inclusions { margin-top: 6px; font-size: 11px; line-height: 1.45; }
          .total-row { margin-bottom: 8px; }
          .total-row output { font-size: 29px; }
          .reserve { min-height: 50px; padding: 11px 15px; }
          .signal .reservation-status { margin-top: 6px; font-size: 11px; line-height: 1.5; }
          .details { grid-template-columns: 1fr; gap: 20px; padding: 21px 0; }
          .closing { grid-column: auto; }
          footer { font-size: 9px !important; }
        }
        @media (max-width: 359px) {
          .signal h1 { font-size: clamp(36px, 13.8vw, 50px); }
          .identity { font-size: 8px; }
          .pass { padding: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after {
            animation: none !important;
            transition: none !important;
          }
        }

 @media (max-width:600px) {
  .heading-row {padding-block:12px 10px}
  .poster-caption {padding-block:3.5px}
  .event-line {padding-block:7.5px}
  .booking {padding-top:9px}
 }
 @media(min-width:800px){
  .shell{display:flex; flex-wrap:wrap; align-items:flex-start;column-gap:16px}
  .shell>header,.shell>.details,.shell>footer{flex:0 0 100%}
  .poster{width:47%;order:2;align-self:stretch;display:flex;flex-direction:column;justify-content:center;position:relative}
  .poster .art-mobile{display:block}
  .poster .art-wide{display:none}
  .poster-caption{position:absolute;inset:auto 0 0}
  .task{order:1;flex:1;min-width:0}
  .task .booking{display:flex;flex-direction:column;align-items:stretch;gap:14px;padding-block:14px}
  .booking-intro{display:block}
  .details,footer{order:3}
  .event-line .mono{display:none}
 }`}</style>

      <main className="shell">
        <header>
          <div className="masthead mono">
            <div className="identity">
              <span className="registration" aria-hidden="true" />
              <span>Independent print fair</span>
            </div>
            <span className="edition">Oakland / Edition 01</span>
          </div>
          <div className="heading-row">
            <h1>{title}</h1>
            <p className="intro">
              A day for ink, paper <em>&amp; the people who make it.</em>
            </p>
          </div>
        </header>

        <figure className="poster">
          <PosterArt />
          <PosterArt compact />
          <figcaption className="poster-caption mono">
            <span>Small presses. Big impressions.</span>
            <span>Two inks / infinite possibilities</span>
          </figcaption>
        </figure>

        <div className="task"><div className="event-line">
          <p>Saturday 14 June · Pier 9, Oakland · 11–18</p>
          <span className="mono">One day. A whole lot of print.</span>
        </div>

        <section className="booking" aria-labelledby={`${id}-booking`}>
          <div className="booking-intro">
            <div>
              <div className="step mono">
                <span className="step-number">01 /</span> Your way in
              </div>
              <h2 id={`${id}-booking`}>Find your people.</h2>
            </div>
            <p>Pick a pass. Come curious. Leave with ink on your fingers.</p>
          </div>

          <div>
            <div className="pass-options" role="group" aria-label="Choose your pass">
              {(["Floor", "Studio"] as const).map((choice) => (
                <button
                  type="button"
                  key={choice}
                  className="pass"
                  aria-label={choice}
                  aria-pressed={pass === choice}
                  onClick={() => choosePass(choice)}
                >
                  <span className="pass-top">
                    {choice}
                    <span className="radio" aria-hidden="true" />
                  </span>
                  <span className="pass-price">${choice === "Floor" ? 18 : 45}</span>
                  <span className="pass-detail">
                    {choice === "Floor" ? "The fair, all day" : "The fair + hands-on printing"}
                  </span>
                </button>
              ))}
            </div>
            <p className="inclusions">
              {pass === "Floor"
                ? "Meet the makers. Browse the tables. Find your next favorite print."
                : "All-day entry, plus a hands-on printing session. Take your own print home."}
            </p>
          </div>

          <div className="checkout">
            <div className="total-row">
              <span className="mono">1 {pass} pass / total</span>
              <output aria-live="polite" aria-label={`Total: ${price} US dollars`}>
                ${price}<small>USD</small>
              </output>
            </div>
            <button
              type="button"
              className="reserve"
              aria-label="Reserve pass"
              onClick={() => setReservation(pass)}
            >
              <span>Reserve pass</span>
              <span className="reserve-arrow" aria-hidden="true">↗</span>
            </button>
            <p
              className={`reservation-status${reservation ? " confirmed" : ""}`}
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {reservation
                ? `✓ Reserved · ${reservation} pass · $${price} · saved for this visit`
                : "Local reservation. No payment required."}
            </p>
          </div>
        </section>

        </div><section className="details" aria-label="About the fair">
          <div>
            <span className="label mono">02 / On the tables</span>
            <p>
              Zines, editions, odd little objects. Discover independent publishers
              and the beautiful things they put on paper.
            </p>
          </div>
          <div>
            <span className="label mono">03 / In the studio</span>
            <p>
              Hear the drum turn. Watch the colors overlap. Studio pass holders
              get to pull up a chair and make something.
            </p>
          </div>
          <div className="closing">
            Good things happen<br />when the ink overlaps.
          </div>
        </section>

        <footer className="mono">
          <span>Independent ink. Shared space.</span>
          <span>Oakland, California · 01</span>
        </footer>
      </main>
    </div>
  );
}