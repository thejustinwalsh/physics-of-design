import React, { useEffect, useId, useState } from "react";

type Pass = "Floor" | "Studio";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reserved, setReserved] = useState<Pass | null>(null);
  const [persistent, setPersistent] = useState(true);
  const textureId = `ink-${useId().replace(/:/g, "")}`;
  const price = pass === "Floor" ? 18 : 45;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("signal-press-reservation");
      if (saved === "Floor" || saved === "Studio") {
        setPass(saved);
        setReserved(saved);
      }
    } catch {
      setPersistent(false);
    }
  }, []);

  function choose(choice: Pass) {
    setPass(choice);
    setReserved(null);
  }

  function reserve() {
    try {
      localStorage.setItem("signal-press-reservation", pass);
      setPersistent(true);
    } catch {
      setPersistent(false);
    }
    setReserved(pass);
  }

  return (
    <div className="signal">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .signal {
          --paper: #f4f03b;
          --ink: #202218;
          --cream: #fffdf0;
          min-height: 100svh;
          padding: 0 clamp(20px, 4vw, 64px);
          background: var(--paper);
          color: var(--ink);
          font-family: "Geist", "Geist Variable", sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .signal ::selection { background: #344acb; color: var(--cream); }
        .signal button { font: inherit; cursor: pointer; }
        .signal button:focus-visible {
          outline: 3px solid #344acb;
          outline-offset: 4px;
        }
        .signal-shell { max-width: 1360px; margin-inline: auto; }
        .mono {
          font-family: "Mono", monospace;
          font-size: 10px;
          line-height: 1.5;
          letter-spacing: .075em;
          text-transform: uppercase;
        }
        .masthead {
          min-height: 90px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          border-bottom: 2px solid var(--ink);
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-mark {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          background: var(--ink);
          color: var(--paper);
          font-size: 19px;
          font-weight: 900;
          letter-spacing: -2px;
          transform: rotate(-5deg);
          flex: 0 0 auto;
        }
        .brand-copy { font-weight: 650; }
        .masthead-note { display: flex; align-items: center; gap: 10px; }
        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--ink);
          flex: 0 0 auto;
        }
        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.6fr) minmax(320px, 1fr);
          grid-template-rows: min-content 1fr;
          grid-template-areas: "heading ticket" "poster ticket";
          align-items: start;
          column-gap: clamp(28px, 5vw, 80px);
          padding: 34px 0 38px;
        }
        .heading { grid-area: heading; min-width: 0; }
        .eyebrow {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 0 15px;
        }
        .eyebrow::before {
          content: "";
          width: 28px;
          height: 2px;
          background: currentColor;
          flex: 0 0 auto;
        }
        .signal h1 {
          max-width: 8ch;
          margin: 0 0 12px -4px;
          font-size: clamp(80px, 10.5vw, 151px);
          font-weight: 900;
          line-height: .98;
          letter-spacing: -.075em;
          overflow-wrap: anywhere;
          text-wrap: balance;
        }
        .subtitle {
          margin: 0;
          font-family: "News", "News Variable", Georgia, serif;
          font-style: italic;
          font-size: clamp(27px, 2.9vw, 42px);
          line-height: 1.1;
          letter-spacing: -.04em;
        }
        .poster { grid-area: poster; min-width: 0; margin-top: 25px; }
        .poster svg { display: block; width: 100%; height: auto; }
        .ink-turn {
          transform-origin: 330px 225px;
          animation: ink-turn 18s ease-in-out infinite alternate;
        }
        .ink-register { animation: ink-register 7s ease-in-out infinite alternate; }
        .poster-caption {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 5px 0 12px;
          border-bottom: 1px solid var(--ink);
          font-size: 9px;
        }
        .ticket { grid-area: ticket; min-width: 0; margin-top: 10px; }
        .ticket-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .edition {
          border: 1px solid currentColor;
          border-radius: 50%;
          padding: 3px 9px;
          white-space: nowrap;
          transform: rotate(-4deg);
        }
        .ticket-paper {
          border: 2px solid var(--ink);
          background: var(--cream);
          box-shadow: 6px 6px 0 var(--ink);
        }
        .ticket-content { padding: clamp(22px, 2.4vw, 35px); }
        .event-date {
          margin: 0 0 12px;
          font-size: clamp(30px, 2.9vw, 42px);
          line-height: 1.08;
          letter-spacing: -.06em;
          font-weight: 850;
        }
        .event-location { margin: 0; font-size: 14px; line-height: 1.6; }
        .event-location span { display: block; }
        .ticket-rule { height: 1px; margin: 25px 0; background: var(--ink); }
        .pass-label {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 11px;
        }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pass-button {
          min-width: 0;
          min-height: 88px;
          border: 1px solid var(--ink);
          padding: 13px 15px;
          background: transparent;
          color: var(--ink);
          text-align: left;
          transition: background .18s, color .18s, transform .18s;
        }
        .pass-button:hover { transform: translateY(-2px); }
        .pass-button[aria-pressed="true"] { background: var(--ink); color: var(--cream); }
        .pass-name {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 17px;
          font-weight: 750;
        }
        .radio {
          display: grid;
          place-items: center;
          width: 13px;
          height: 13px;
          border: 1px solid currentColor;
          border-radius: 50%;
          flex: 0 0 auto;
        }
        .pass-button[aria-pressed="true"] .radio::after {
          content: "";
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--paper);
        }
        .pass-price {
          display: block;
          margin-top: 5px;
          font-size: 23px;
          line-height: 1.15;
          letter-spacing: -.045em;
        }
        .pass-details {
          min-height: 42px;
          margin: 15px 0 0;
          font-size: 13px;
          line-height: 1.55;
        }
        .pass-details strong { font-weight: 750; }
        .checkout {
          border-top: 1px dashed var(--ink);
          padding: 22px clamp(22px, 2.4vw, 35px) 20px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 19px;
        }
        .total-label { font-size: 14px; }
        .total-label small {
          display: block;
          margin-top: 4px;
          color: #626354;
          font-size: 11px;
        }
        .total-price {
          white-space: nowrap;
          font-size: 43px;
          line-height: 1;
          font-weight: 850;
          letter-spacing: -.07em;
          font-variant-numeric: tabular-nums;
        }
        .total-price small { font-size: 22px; }
        .reserve {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          width: 100%;
          min-height: 59px;
          border: 2px solid var(--ink);
          padding: 13px 17px;
          background: var(--paper);
          color: var(--ink);
          font-size: 18px !important;
          font-weight: 750 !important;
          text-align: left;
          transition: transform .18s, box-shadow .18s;
        }
        .reserve:hover { transform: translate(-2px, -2px); box-shadow: 3px 3px 0 var(--ink); }
        .reserve:active { transform: translate(0); box-shadow: none; }
        .reserve-arrow { font-size: 26px; line-height: 1; }
        .reservation-status {
          min-height: 30px;
          padding-top: 10px;
          font-size: 11px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }
        .reservation-status.success { font-weight: 700; }
        .ticket-footnote { margin: 20px 0 0; max-width: 36ch; font-size: 12px; line-height: 1.6; }
        .footer {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 30px;
          border-top: 2px solid var(--ink);
          padding: 25px 0 30px;
        }
        .footer-statement {
          margin: 0;
          font-size: clamp(24px, 2.4vw, 35px);
          line-height: 1.04;
          font-weight: 850;
          letter-spacing: -.055em;
        }
        .footer .mono { display: block; margin-bottom: 7px; }
        .footer-copy { margin: 0; font-size: 13px; line-height: 1.6; }
        @keyframes ink-turn {
          from { transform: rotate(-3deg); }
          to { transform: rotate(5deg); }
        }
        @keyframes ink-register {
          from { transform: translate(-2px, 1px); }
          to { transform: translate(3px, -2px); }
        }
        @media (min-width: 701px) and (max-width: 1000px) {
          .main-grid {
            grid-template-columns: minmax(0, 1fr) minmax(300px, .9fr);
            column-gap: 25px;
          }
          .signal h1 { font-size: clamp(72px, 10.6vw, 106px); }
          .ticket-content, .checkout { padding: 22px; }
          .poster { margin-top: 36px; }
          .poster-caption { font-size: 8px; gap: 10px; }
          .pass-button { padding-inline: 14px; }
        }
        @media (max-width: 700px) {
          .masthead { min-height: 64px; gap: 12px; }
          .brand { gap: 10px; }
          .brand-mark { width: 35px; height: 35px; font-size: 18px; }
          .brand-copy { font-size: 8px; }
          .masthead-note { max-width: 103px; gap: 7px; font-size: 8px; }
          .main-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto;
            grid-template-areas: "heading" "ticket" "poster";
            gap: 18px;
            padding-top: 20px;
            padding-bottom: 25px;
          }
          .eyebrow { margin-bottom: 12px; font-size: 9px; gap: 10px; }
          .eyebrow::before { width: 25px; }
          .signal h1 {
            max-width: 8ch;
            margin: 0 0 8px -2px;
            font-size: clamp(68px, 18.9vw, 112px);
            line-height: .98;
            letter-spacing: -.065em;
          }
          .subtitle { font-size: clamp(26px, 7.2vw, 36px); }
          .ticket { margin-top: 0; }
          .ticket-topline { margin-bottom: 8px; font-size: 9px; }
          .edition { padding: 1px 8px; }
          .ticket-paper { box-shadow: 5px 5px 0 var(--ink); }
          .ticket-content { padding: 16px; }
          .event-date { margin-bottom: 7px; font-size: clamp(30px, 8.3vw, 40px); }
          .event-location { font-size: 13px; line-height: 1.45; }
          .ticket-rule { margin: 12px 0; }
          .pass-label { margin-bottom: 8px; font-size: 9px; }
          .pass-button { min-height: 72px; padding: 10px 13px; }
          .pass-name { font-size: 16px; }
          .pass-price { font-size: 21px; margin-top: 4px; }
          .pass-details { min-height: 37px; margin-top: 11px; font-size: 12px; line-height: 1.5; }
          .checkout { padding: 14px 16px 12px; }
          .total-row { margin-bottom: 12px; }
          .total-label { font-size: 13px; }
          .total-label small { font-size: 10px; margin-top: 3px; }
          .total-price { font-size: 38px; }
          .total-price small { font-size: 19px; }
          .reserve { min-height: 54px; padding: 11px 14px; font-size: 17px !important; }
          .reservation-status { min-height: 26px; padding-top: 8px; font-size: 10px; }
          .ticket-footnote { margin-top: 15px; max-width: none; font-size: 11px; }
          .poster { margin-top: 6px; }
          .poster-caption { font-size: 8px; gap: 10px; }
          .footer { grid-template-columns: 1fr 1fr; gap: 20px 18px; padding-top: 21px; }
          .footer-statement { grid-column: 1 / -1; font-size: 30px; }
          .footer-copy { font-size: 12px; }
          .footer .mono { font-size: 9px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="signal-shell">
        <header className="masthead">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">sp.</span>
            <span className="brand-copy mono">
              Independent print.<br />Shared in person.
            </span>
          </div>
          <div className="masthead-note mono">
            <span className="live-dot" aria-hidden="true" />
            <span>One day. All impressions.</span>
          </div>
        </header>

        <main className="main-grid">
          <div className="heading">
            <p className="eyebrow mono">Oakland’s independent print fair</p>
            <h1>{title}</h1>
            <p className="subtitle">Good ink. Great company.</p>
          </div>

          <aside className="ticket" aria-label="Book your fair pass">
            <div className="ticket-topline mono">
              <span>Your way into the ink</span>
              <span className="edition">No. 006</span>
            </div>

            <div className="ticket-paper">
              <div className="ticket-content">
                <h2 className="event-date">Saturday 14 June</h2>
                <p className="event-location">
                  <span>Pier 9, Oakland</span>
                  <span>11–18 · Come curious, leave inspired.</span>
                </p>

                <div className="ticket-rule" aria-hidden="true" />

                <div className="pass-label mono">
                  <span>01 / Choose your pass</span>
                  <span>One person</span>
                </div>

                <div className="pass-options" role="group" aria-label="Pass type">
                  {(["Floor", "Studio"] as Pass[]).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className="pass-button"
                      aria-label={choice}
                      aria-pressed={pass === choice}
                      onClick={() => choose(choice)}
                    >
                      <span className="pass-name">
                        {choice}
                        <span className="radio" aria-hidden="true" />
                      </span>
                      <span className="pass-price">
                        ${choice === "Floor" ? 18 : 45}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="pass-details">
                  {pass === "Floor" ? (
                    <>
                      <strong>The whole fair, all day.</strong> Meet the makers.
                      Find your next favorite print.
                    </>
                  ) : (
                    <>
                      <strong>Make something of your own.</strong> Floor entry,
                      a riso session & a print to keep.
                    </>
                  )}
                </p>
              </div>

              <div className="checkout">
                <div className="total-row" aria-live="polite" aria-atomic="true">
                  <span className="total-label">
                    Your total
                    <small>1 × {pass} pass · USD</small>
                  </span>
                  <span className="total-price">
                    ${price}<small>.00</small>
                  </span>
                </div>

                <button
                  type="button"
                  className="reserve"
                  aria-label="Reserve pass"
                  onClick={reserve}
                >
                  <span>Reserve pass</span>
                  <span className="reserve-arrow" aria-hidden="true">
                    {reserved === pass ? "✓" : "↗"}
                  </span>
                </button>

                <div
                  className={`reservation-status${reserved ? " success" : ""}`}
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {reserved
                    ? `Reserved — ${reserved} pass. ${
                        persistent
                          ? "Saved on this device."
                          : "Saved for this visit."
                      }`
                    : "A local reservation. No payment collected."}
                </div>
              </div>
            </div>

            <p className="ticket-footnote">
              Bring your curiosity. We’ll bring the paper.<br />
              Your next favorite thing is probably on a table here.
            </p>
          </aside>

          <div className="poster">
            <svg
              viewBox="0 0 660 450"
              role="img"
              aria-label="An original risograph poster: three looping ink ribbons overlap in coral, orange and deep blue around a tilted Make an impression stamp."
            >
              <defs>
                <pattern
                  id={textureId}
                  width="5"
                  height="5"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1" cy="1" r=".7" fill="#202218" opacity=".23" />
                </pattern>
              </defs>

              <g fill="none" stroke="#202218" strokeWidth=".8" opacity=".5">
                <path d="M28 45h22m-11-11v22M610 45h22m-11-11v22M28 400h22m-11-11v22M610 400h22m-11-11v22" />
                <path d="M39 75v295M621 75v295" strokeDasharray="1 9" />
              </g>

              <g className="ink-turn">
                <g
                  fill="none"
                  strokeWidth="49"
                  style={{ isolation: "isolate" }}
                >
                  <ellipse
                    cx="330"
                    cy="225"
                    rx="218"
                    ry="98"
                    stroke="#3855db"
                    transform="rotate(37 330 225)"
                    style={{ mixBlendMode: "multiply" }}
                  />
                  <g className="ink-register">
                    <ellipse
                      cx="330"
                      cy="225"
                      rx="218"
                      ry="98"
                      stroke="#ff5a64"
                      transform="rotate(-37 330 225)"
                      style={{ mixBlendMode: "multiply" }}
                    />
                    <ellipse
                      cx="330"
                      cy="225"
                      rx="179"
                      ry="99"
                      stroke="#ff601b"
                      transform="rotate(90 330 225)"
                      style={{ mixBlendMode: "multiply" }}
                    />
                  </g>
                  <g stroke={`url(#${textureId})`} strokeWidth="50">
                    <ellipse
                      cx="330"
                      cy="225"
                      rx="218"
                      ry="98"
                      transform="rotate(37 330 225)"
                    />
                    <ellipse
                      cx="330"
                      cy="225"
                      rx="218"
                      ry="98"
                      transform="rotate(-37 330 225)"
                    />
                    <ellipse
                      cx="330"
                      cy="225"
                      rx="179"
                      ry="99"
                      transform="rotate(90 330 225)"
                    />
                  </g>
                </g>
              </g>

              <g transform="translate(330 225) rotate(-9)">
                <rect x="-96" y="-52" width="192" height="104" fill="#202218" />
                <text
                  textAnchor="middle"
                  fill="#fffdf0"
                  fontFamily="Geist, Geist Variable, sans-serif"
                  fontSize="25"
                  fontWeight="900"
                  letterSpacing="-1"
                >
                  <tspan x="0" y="-12">MAKE AN</tspan>
                  <tspan x="0" y="17">IMPRESSION.</tspan>
                </text>
                <path d="M-62 34H62" stroke="#f4f03b" strokeWidth="3" />
              </g>

              <g
                fill="#202218"
                fontFamily="Mono, monospace"
                fontSize="9"
                letterSpacing="1"
              >
                <text x="65" y="40">TWO INKS.</text>
                <text x="596" y="416" textAnchor="end">
                  INFINITE POSSIBILITIES.
                </text>
                <text transform="translate(20 275) rotate(-90)" fontSize="8">
                  SP / EXPERIMENT 006
                </text>
              </g>

              <g transform="translate(566 57) rotate(12)" fill="#202218">
                <path d="M0-22 5-7 19-16 10-2 25 2 9 7 17 21 3 12-3 27-7 11-22 18-12 4-27-2-11-6-18-21-4-12Z" />
              </g>
            </svg>

            <div className="poster-caption mono">
              <span>Made to be held, not scrolled.</span>
              <span>Riso / Zines / Art / Objects</span>
            </div>
          </div>
        </main>

        <footer className="footer">
          <p className="footer-statement">
            Small presses.<br />Big impressions.
          </p>
          <div>
            <span className="mono">On the tables</span>
            <p className="footer-copy">
              Prints, zines, books & beautiful oddities.
              Straight from the people who make them.
            </p>
          </div>
          <div>
            <span className="mono">Off the clock</span>
            <p className="footer-copy">
              Meet your next collaborator.<br />
              Stay for the happy accidents.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}