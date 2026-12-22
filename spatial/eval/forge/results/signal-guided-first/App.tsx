import React, { useId, useState } from "react";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<"Floor" | "Studio">("Floor");
  const [reservation, setReservation] = useState<"Floor" | "Studio" | null>(null);
  const id = useId().replace(/:/g, "");
  const price = pass === "Floor" ? 18 : 45;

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
          background: var(--canvas);
          color: var(--text);
          font-family: Geist, Arial, sans-serif;
          font-size: 16px;
          line-height: 1.6224;
          padding: 24px 32px;
        }
        .signal button { font: inherit; cursor: pointer; min-height: 44px; min-width: 44px; }
        .signal button:focus-visible { outline: 3px solid #009ab1; outline-offset: 5px; }
        .signal ::selection { background: #007c90; color: white; }
        .shell { max-width: 1376px; margin: 0 auto; }
        .mono { font-family: Mono, "Courier New", monospace; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
        .masthead { display: flex; justify-content: space-between; gap: 16px; align-items: center; padding-bottom: 16px; border-bottom: 1px solid var(--text); }
        .identity { display: flex; align-items: center; gap: 10px; }
        .registration { width: 19px; height: 19px; position: relative; border: 1px solid var(--action); border-radius: 50%; }
        .registration::before, .registration::after { content: ""; position: absolute; background: var(--action); }
        .registration::before { width: 27px; height: 1px; top: 8px; left: -5px; }
        .registration::after { width: 1px; height: 27px; top: -5px; left: 8px; }
        .edition { color: var(--muted); }
        .heading-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; padding: 26px 0 24px; }
        h1 { font-family: Geist, Arial, sans-serif; font-size: 79px; font-weight: 880; line-height: 1.105; letter-spacing: -.0014em; margin: 0; overflow-wrap: anywhere; }
        .intro { max-width: 280px; margin: 0 0 5px; font-size: 17px; line-height: 1.4; }
        .intro em { font-family: News, Georgia, serif; font-size: 22px; font-weight: 400; }
        .poster { position: relative; background: #f4e6cc; border: 1px solid var(--text); overflow: hidden; }
        .poster svg { display: block; width: 100%; height: auto; }
        .poster-art { transform-origin: 76% 50%; animation: settle 1000ms var(--ease) both; }
        .poster .orbit { transform-origin: 970px 206px; animation: orbit 44s linear infinite; }
        .poster-caption { display: flex; justify-content: space-between; gap: 16px; background: var(--text); color: var(--canvas); padding: 9px 16px; }
        .event-line { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 17px 0; border-bottom: 1px solid var(--text); }
        .event-line p { margin: 0; font-weight: 600; }
        .event-line .mono { color: var(--muted); text-align: right; }
        .booking { display: grid; grid-template-columns: 1fr 1.2fr 1fr; gap: 32px; padding: 26px 0 28px; border-bottom: 1px solid var(--text); align-items: start; }
        .step { display: flex; align-items: center; gap: 9px; margin-bottom: 10px; }
        .step-number { color: var(--action); }
        h2 { font-size: 26px; letter-spacing: -.04em; line-height: 1.2; margin: 0 0 10px; font-weight: 700; }
        .booking-intro p { max-width: 32ch; margin: 0; color: var(--muted); font-size: 14px; }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .pass { color: var(--text); background: transparent; border: 1px solid var(--border); padding: 13px 14px; text-align: left; transition: background 346ms var(--ease), border-color 346ms var(--ease); }
        .pass:hover { border-color: var(--action); background: #ffe5dc; }
        .pass[aria-pressed="true"] { background: var(--surface); border: 2px solid var(--action); padding: 12px 13px; }
        .pass-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; }
        .radio { width: 15px; height: 15px; border: 1px solid var(--border); border-radius: 50%; display: inline-grid; place-items: center; flex-shrink: 0; }
        .pass[aria-pressed="true"] .radio { border-color: var(--action); }
        .pass[aria-pressed="true"] .radio::after { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--action); }
        .pass-price { display: block; font-size: 29px; letter-spacing: -.05em; line-height: 1.3; margin: 10px 0 3px; }
        .pass-detail { display: block; font-size: 11px; color: var(--muted); line-height: 1.4; }
        .inclusions { font-size: 12px; color: var(--muted); margin: 10px 0 0; min-height: 39px; }
        .total-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
        .total-row output { font-size: 32px; line-height: 1; letter-spacing: -.05em; font-weight: 650; }
        .total-row small { color: var(--muted); font-size: 12px; font-weight: 400; letter-spacing: 0; margin-left: 4px; }
        .reserve { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px; border: 0; background: var(--action); color: white; padding: 14px 18px; font-weight: 650 !important; transition: background 346ms var(--ease), transform 346ms var(--ease); }
        .reserve:hover { background: #b32500; }
        .reserve:active { transform: translateY(2px); }
        .reserve-arrow { font-size: 24px; line-height: 1; transition: transform 346ms var(--ease); }
        .reserve:hover .reserve-arrow { transform: translateX(4px); }
        .reservation-status { margin: 10px 0 0; font-size: 12px; color: var(--muted); min-height: 20px; }
        .reservation-status.confirmed { color: var(--accent); font-weight: 600; }
        .details { display: grid; grid-template-columns: 1fr 1.2fr 1fr; gap: 32px; padding: 24px 0 32px; }
        .details p { font-size: 14px; margin: 7px 0 0; max-width: 40ch; }
        .details .label { color: var(--muted); }
        .closing { font-family: News, Georgia, serif; font-style: italic; font-size: 27px; line-height: 1.2; }
        footer { display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid var(--border); padding-top: 13px; color: var(--muted); }
        @keyframes orbit { to { transform: rotate(360deg); } }
        @keyframes settle { from { opacity: 0; transform: translateY(14px) rotate(-2deg); } to { opacity: 1; transform: translateY(0) rotate(0); } }
        @media (min-width: 1440px) {
          .signal { padding-top: 28px; }
          .heading-row { padding-top: 30px; padding-bottom: 28px; }
        }
        @media (max-width: 1000px) {
          .signal { padding: 20px 24px; }
          .heading-row { align-items: flex-start; flex-direction: column; gap: 10px; }
          .intro { max-width: none; font-size: 16px; }
          .booking { grid-template-columns: 1fr 1fr; gap: 16px; }
          .booking-intro { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
          .booking-intro p { max-width: 35ch; }
          .booking-intro .step { margin-bottom: 6px; }
          .booking-intro h2 { margin: 0; }
          .details { grid-template-columns: 1fr 1fr; gap: 16px; }
          .closing { grid-column: 1 / -1; }
        }
        @media (max-width: 560px) {
          .signal { padding: 16px; }
          .masthead { align-items: flex-start; }
          .masthead .mono { font-size: 9px; letter-spacing: .04em; }
          .edition { max-width: 80px; text-align: right; }
          .heading-row { padding: 22px 0 18px; gap: 8px; }
          h1 { font-size: 50px; line-height: 1.105; letter-spacing: .0065em; }
          .intro { max-width: 28ch; font-size: 14px; }
          .intro em { font-size: 18px; }
          .poster svg { height: 205px; width: 100%; }
          .poster-caption { font-size: 8px; padding: 8px 9px; letter-spacing: .035em; gap: 8px; }
          .event-line { align-items: flex-start; gap: 6px; padding: 13px 0; flex-direction: column; }
          .event-line p { font-size: 14px; }
          .event-line .mono { font-size: 10px; text-align: left; }
          .booking { grid-template-columns: 1fr; padding: 20px 0; gap: 16px; }
          .booking-intro { display: block; }
          .booking-intro h2 { font-size: 24px; }
          .booking-intro p { margin-top: 7px; max-width: 36ch; }
          .pass { padding: 10px 12px; }
          .pass[aria-pressed="true"] { padding: 9px 11px; }
          .pass-price { margin-top: 4px; }
          .inclusions { min-height: 0; }
          .total-row { margin-bottom: 10px; }
          .details { grid-template-columns: 1fr; padding: 22px 0; gap: 20px; }
          .closing { grid-column: auto; }
          footer { font-size: 9px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <main className="shell">
        <header>
          <div className="masthead mono">
            <div className="identity">
              <span className="registration" aria-hidden="true" />
              Independent print fair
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

        <section className="poster" aria-label="Fair poster">
          <svg
            viewBox="0 0 1374 380"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Ink in common. An original orange and teal overprinted sun with radiating paper strips."
          >
            <defs>
              <pattern id={`${id}-dots`} width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r=".7" fill="#2d110b" opacity=".16" />
              </pattern>
              <pattern id={`${id}-lines`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
                <path d="M0 0V8" stroke="#007c90" strokeWidth="3" />
              </pattern>
            </defs>
            <rect width="1374" height="380" fill="#f5e6c9" />
            <path d="M0 340L1374 85V380H0Z" fill="#ecdbb6" />
            <g fill="#2d110b" fontFamily="Geist, Arial, sans-serif" fontWeight="900" letterSpacing="-8">
              <text x="34" y="158" fontSize="157">INK IN</text>
              <text x="29" y="307" fontSize="157">COMMON</text>
            </g>
            <g className="poster-art">
              <g className="orbit" style={{ mixBlendMode: "multiply" }}>
                {Array.from({ length: 20 }, (_, index) => (
                  <rect
                    key={index}
                    x="948"
                    y="-25"
                    width="44"
                    height="462"
                    rx="2"
                    fill={index % 2 === 0 ? "#ed4b20" : "#f46e37"}
                    transform={`rotate(${index * 9} 970 206)`}
                  />
                ))}
              </g>
              <circle cx="1030" cy="177" r="150" fill="#0091a0" style={{ mixBlendMode: "multiply" }} />
              <circle cx="970" cy="206" r="126" fill="#f5e6c9" />
              <circle cx="988" cy="196" r="111" fill={`url(#${id}-lines)`} />
              <circle cx="970" cy="206" r="67" fill="#e83c0a" style={{ mixBlendMode: "multiply" }} />
              <circle cx="990" cy="193" r="48" fill="#007c90" style={{ mixBlendMode: "multiply" }} />
              <circle cx="976" cy="201" r="13" fill="#f5e6c9" />
              <g transform="translate(1192 291) rotate(-12)">
                <rect x="-64" y="-40" width="128" height="80" fill="#f8eece" stroke="#2d110b" />
                <text textAnchor="middle" y="-7" fill="#2d110b" fontFamily="Mono, monospace" fontSize="12" letterSpacing="2">MADE TO</text>
                <text textAnchor="middle" y="19" fill="#e03100" fontFamily="Geist, Arial, sans-serif" fontSize="25" fontWeight="800">IMPRINT.</text>
              </g>
            </g>
            <rect width="1374" height="380" fill={`url(#${id}-dots)`} pointerEvents="none" />
            <g stroke="#2d110b" strokeWidth="1" opacity=".6">
              <path d="M16 20h24M28 8v24M1334 20h24M1346 8v24M16 360h24M28 348v24M1334 360h24M1346 348v24" />
            </g>
          </svg>
          <div className="poster-caption mono">
            <span>Small presses. Big impressions.</span>
            <span>Two inks / infinite possibilities</span>
          </div>
        </section>

        <div className="event-line">
          <p>Saturday 14 June · Pier 9, Oakland · 11–18</p>
          <span className="mono">One day. A whole lot of print.</span>
        </div>

        <section className="booking" aria-labelledby={`${id}-booking`}>
          <div className="booking-intro">
            <div>
              <div className="step mono"><span className="step-number">01 /</span> Your way in</div>
              <h2 id={`${id}-booking`}>Find your people.</h2>
            </div>
            <p>Pick a pass. Come curious. Leave with ink on your fingers.</p>
          </div>

          <div>
            <div className="pass-options" role="group" aria-label="Choose your pass">
              {(["Floor", "Studio"] as const).map((choice) => (
                <button
                  key={choice}
                  className="pass"
                  aria-label={choice}
                  aria-pressed={pass === choice}
                  onClick={() => setPass(choice)}
                >
                  <span className="pass-top">{choice}<span className="radio" aria-hidden="true" /></span>
                  <span className="pass-price">${choice === "Floor" ? 18 : 45}</span>
                  <span className="pass-detail">{choice === "Floor" ? "The fair, all day" : "The fair + hands-on printing"}</span>
                </button>
              ))}
            </div>
            <p className="inclusions">
              {pass === "Floor"
                ? "Meet independent makers, browse the tables, find your next favorite print."
                : "Everything in Floor, plus a hands-on risograph session. Make a print to take home."}
            </p>
          </div>

          <div className="checkout">
            <div className="total-row">
              <span className="mono">1 {pass.toLowerCase()} pass / total</span>
              <output aria-live="polite" aria-label="Total">${price}<small>USD</small></output>
            </div>
            <button className="reserve" aria-label="Reserve pass" onClick={() => setReservation(pass)}>
              <span>Reserve pass</span>
              <span className="reserve-arrow" aria-hidden="true">↗</span>
            </button>
            <p className={`reservation-status ${reservation ? "confirmed" : ""}`} role="status">
              {reservation
                ? `✓ Reserved · ${reservation} pass · $${reservation === "Floor" ? 18 : 45} · saved for this visit`
                : "Local reservation. No payment required."}
            </p>
          </div>
        </section>

        <section className="details" aria-label="About the fair">
          <div>
            <span className="label mono">02 / On the tables</span>
            <p>Zines, editions, odd little objects. Discover independent publishers and the beautiful things they put on paper.</p>
          </div>
          <div>
            <span className="label mono">03 / In the studio</span>
            <p>Hear the drum turn. Watch the colors overlap. Studio pass holders get to pull up a chair and make something.</p>
          </div>
          <div className="closing">Good things happen<br />when the ink overlaps.</div>
        </section>

        <footer className="mono">
          <span>Signal Press · Oakland, CA</span>
          <span>Stay a little off-register ↗</span>
        </footer>
      </main>
    </div>
  );
}