import React, { useEffect, useId, useState } from "react";

type Pass = "Floor" | "Studio";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reserved, setReserved] = useState<Pass | null>(null);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const patternId = useId().replace(/:/g, "");
  const price = pass === "Floor" ? 18 : 45;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("signal-press-reservation");
      if (saved === "Floor" || saved === "Studio") {
        setPass(saved);
        setReserved(saved);
      }
    } catch {
      setStorageAvailable(false);
    }
  }, []);

  function choose(next: Pass) {
    setPass(next);
    setReserved(null);
  }

  function reserve() {
    try {
      localStorage.setItem("signal-press-reservation", pass);
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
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
          background: var(--paper);
          color: var(--ink);
          font-family: "Geist", "Geist Variable", sans-serif;
          -webkit-font-smoothing: antialiased;
          padding: 0 clamp(20px, 4vw, 64px);
          overflow-wrap: anywhere;
        }
        .signal button { font: inherit; cursor: pointer; }
        .signal button:focus-visible {
          outline: 3px solid #2549ed;
          outline-offset: 5px;
        }
        .signal ::selection { background: #2549ed; color: white; }
        .shell { max-width: 1360px; margin: 0 auto; }
        .masthead {
          min-height: 90px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 2px solid var(--ink);
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-mark {
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          background: var(--ink);
          color: var(--paper);
          font-size: 19px;
          font-weight: 850;
          letter-spacing: -2px;
          transform: rotate(-5deg);
        }
        .mono {
          font-family: "Mono", "Geist Mono", monospace;
          font-size: 11px;
          line-height: 1.5;
          letter-spacing: .07em;
          text-transform: uppercase;
        }
        .brand-copy { font-weight: 650; }
        .masthead-note { display: flex; align-items: center; gap: 10px; text-align: right; }
        .live-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ink); flex-shrink: 0; }
        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.6fr) minmax(320px, 1fr);
          grid-template-areas: "heading ticket" "art ticket";
          column-gap: clamp(28px, 5vw, 80px);
          padding: 34px 0 40px;
          align-items: start;
        }
        .heading { grid-area: heading; min-width: 0; }
        .eyebrow { display: flex; align-items: center; gap: 12px; margin: 0 0 20px; }
        .eyebrow::before { content: ""; width: 28px; height: 2px; background: currentColor; }
        .signal h1 {
          font-size: clamp(74px, 10.8vw, 156px);
          line-height: .82;
          font-weight: 900;
          letter-spacing: -.085em;
          margin: 0 0 18px -5px;
          max-width: 9ch;
          text-wrap: balance;
          overflow-wrap: anywhere;
        }
        .subtitle {
          margin: 0;
          font-family: "News", "Newsreader", Georgia, serif;
          font-style: italic;
          font-size: clamp(26px, 3vw, 41px);
          line-height: 1.1;
          letter-spacing: -.035em;
        }
        .poster {
          grid-area: art;
          min-width: 0;
          position: relative;
          margin-top: 16px;
        }
        .poster svg { width: 100%; height: auto; display: block; overflow: hidden; }
        .ink-orbits { transform-origin: 330px 225px; animation: ink-turn 16s ease-in-out infinite alternate; }
        .registration { animation: register 6s ease-in-out infinite alternate; }
        .poster-caption {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 0 0 12px;
          border-bottom: 1px solid var(--ink);
        }
        .ticket {
          grid-area: ticket;
          margin-top: 10px;
          min-width: 0;
        }
        .ticket-topline {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }
        .edition { border: 1px solid currentColor; padding: 3px 8px; border-radius: 50%; }
        .ticket-paper {
          position: relative;
          background: var(--cream);
          border: 2px solid var(--ink);
          box-shadow: 7px 7px 0 var(--ink);
        }
        .ticket-content { padding: clamp(22px, 2.5vw, 35px); }
        .event-date {
          font-size: clamp(30px, 3vw, 43px);
          letter-spacing: -.065em;
          line-height: 1;
          margin: 0 0 13px;
          font-weight: 850;
        }
        .event-location { margin: 0; font-size: 15px; line-height: 1.6; }
        .event-location span { display: block; }
        .ticket-rule { height: 1px; background: var(--ink); margin: 25px 0; }
        .pass-label { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pass-button {
          min-width: 0;
          min-height: 88px;
          border: 1.5px solid var(--ink);
          background: transparent;
          color: var(--ink);
          padding: 13px 15px;
          text-align: left;
          transition: background .18s, color .18s, transform .18s;
        }
        .pass-button:hover { transform: translateY(-2px); }
        .pass-button[aria-pressed="true"] { background: var(--ink); color: var(--cream); }
        .pass-name { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 17px; font-weight: 700; }
        .radio { width: 13px; height: 13px; border: 1px solid currentColor; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; }
        .pass-button[aria-pressed="true"] .radio::after { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--paper); }
        .pass-price { display: block; margin-top: 6px; font-size: 22px; letter-spacing: -.04em; }
        .pass-details { font-size: 13px; line-height: 1.55; min-height: 61px; margin: 15px 0 0; }
        .pass-details strong { font-weight: 750; }
        .checkout {
          border-top: 1.5px dashed var(--ink);
          padding: 23px clamp(22px, 2.5vw, 35px) 25px;
          position: relative;
        }
        .total-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
        .total-label { font-size: 14px; }
        .total-label small { display: block; margin-top: 4px; font-size: 11px; opacity: .7; }
        .total-price { font-size: 43px; font-weight: 800; letter-spacing: -.07em; line-height: 1; }
        .reserve {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          width: 100%;
          min-height: 58px;
          padding: 15px 18px;
          border: 2px solid var(--ink);
          background: var(--paper);
          color: var(--ink);
          font-size: 17px !important;
          font-weight: 750 !important;
          transition: box-shadow .18s, transform .18s;
        }
        .reserve:hover { transform: translate(-2px, -2px); box-shadow: 3px 3px 0 var(--ink); }
        .reserve:active { transform: translate(0); box-shadow: none; }
        .reserve-arrow { font-size: 25px; line-height: 1; }
        .reservation-status { min-height: 32px; padding-top: 12px; font-size: 11px; line-height: 1.5; }
        .reservation-status.success { font-weight: 700; }
        .ticket-footnote { margin: 20px 8px 0 0; font-size: 12px; line-height: 1.6; max-width: 33ch; }
        .footer {
          border-top: 2px solid var(--ink);
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 30px;
          padding: 25px 0 28px;
        }
        .footer-statement { font-size: clamp(24px, 2.5vw, 35px); line-height: 1.03; font-weight: 800; letter-spacing: -.055em; margin: 0; }
        .footer p:not(.footer-statement) { margin: 0; font-size: 13px; line-height: 1.6; }
        .footer .mono { display: block; margin-bottom: 7px; font-size: 10px; }
        @keyframes ink-turn { from { transform: rotate(-5deg); } to { transform: rotate(7deg); } }
        @keyframes register { from { transform: translate(0, 0); } to { transform: translate(3px, -3px); } }
        @media (min-width: 1500px) { .main-grid { padding-top: 44px; } }
        @media (max-width: 1000px) and (min-width: 701px) {
          .main-grid { grid-template-columns: minmax(0, 1fr) minmax(300px, .9fr); column-gap: 25px; }
          .signal h1 { font-size: clamp(70px, 10.6vw, 106px); }
          .ticket-content { padding: 22px; }
          .checkout { padding: 22px; }
          .poster { margin-top: 35px; }
          .poster-caption { font-size: 9px; }
        }
        @media (max-width: 700px) {
          .masthead { min-height: 73px; gap: 12px; }
          .brand-copy { font-size: 9px; }
          .masthead-note { max-width: 110px; font-size: 9px; gap: 7px; }
          .main-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "heading" "ticket" "art"; padding-top: 25px; gap: 25px; }
          .eyebrow { font-size: 10px; margin-bottom: 18px; }
          .signal h1 { font-size: clamp(76px, 19vw, 130px); max-width: 10ch; margin-left: -3px; }
          .subtitle { font-size: 29px; }
          .ticket { margin-top: 0; }
          .ticket-topline { margin-bottom: 10px; font-size: 10px; }
          .ticket-content { padding: 23px; }
          .event-date { font-size: 35px; }
          .event-location span { display: inline; }
          .event-location span + span::before { content: " · "; }
          .ticket-rule { margin: 20px 0; }
          .pass-details { min-height: 41px; }
          .checkout { padding: 20px 23px; }
          .ticket-footnote { max-width: none; margin-top: 17px; }
          .poster { margin-top: 0; }
          .poster-caption { font-size: 9px; }
          .footer { grid-template-columns: 1fr 1fr; gap: 23px 20px; }
          .footer-statement { grid-column: 1 / -1; font-size: 32px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="shell">
        <header className="masthead">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">sp.</span>
            <span className="brand-copy mono">Independent print.<br />Shared in person.</span>
          </div>
          <div className="masthead-note mono">
            <span className="live-dot" aria-hidden="true" />
            One day. All impressions.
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

                <div className="ticket-rule" />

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
                        {choice}<span className="radio" aria-hidden="true" />
                      </span>
                      <span className="pass-price">${choice === "Floor" ? 18 : 45}</span>
                    </button>
                  ))}
                </div>

                <p className="pass-details">
                  {pass === "Floor" ? (
                    <><strong>The whole fair, all day.</strong> Meet the makers, browse the tables, find your next favorite print.</>
                  ) : (
                    <><strong>Get your hands inky.</strong> Everything in Floor, plus a hands-on risograph session and a print to keep.</>
                  )}
                </p>
              </div>

              <div className="checkout">
                <div className="total-row" aria-live="polite" aria-atomic="true">
                  <span className="total-label">
                    Your total
                    <small>1 × {pass} pass · USD</small>
                  </span>
                  <span className="total-price">${price}<span style={{ fontSize: 23 }}>.00</span></span>
                </div>
                <button type="button" className="reserve" aria-label="Reserve pass" onClick={reserve}>
                  <span>Reserve pass</span>
                  <span className="reserve-arrow" aria-hidden="true">{reserved === pass ? "✓" : "↗"}</span>
                </button>
                <div
                  className={`reservation-status ${reserved ? "success" : ""}`}
                  role="status"
                  aria-live="polite"
                >
                  {reserved
                    ? `Reserved — ${reserved} pass. ${storageAvailable ? "Saved on this device." : "Saved for this visit."}`
                    : "A local reservation. No payment collected."}
                </div>
              </div>
            </div>
            <p className="ticket-footnote">Bring your curiosity. We’ll bring the paper.<br />Your next favorite thing is probably on a table here.</p>
          </aside>

          <div className="poster">
            <svg viewBox="0 0 660 450" role="img" aria-label="An original risograph ink bloom: fluorescent coral and cobalt ribbons overlap around the words Make an impression.">
              <defs>
                <pattern id={patternId} width="5" height="5" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r=".65" fill="#202218" opacity=".2" />
                </pattern>
              </defs>

              <g fill="none" stroke="#202218" strokeWidth="1" opacity=".4">
                <path d="M28 45h22m-11-11v22M610 45h22m-11-11v22M28 400h22m-11-11v22M610 400h22m-11-11v22" />
                <path d="M39 75v295M621 75v295" strokeDasharray="1 9" />
              </g>

              <g className="ink-orbits" fill="none" strokeWidth="51">
                <ellipse cx="330" cy="225" rx="221" ry="100" stroke="#ff594c" transform="rotate(-36 330 225)" />
                <g className="registration" style={{ mixBlendMode: "multiply" }}>
                  <ellipse cx="330" cy="225" rx="221" ry="100" stroke="#3754ed" transform="rotate(36 330 225)" />
                  <ellipse cx="330" cy="225" rx="185" ry="101" stroke="#ff594c" transform="rotate(90 330 225)" />
                </g>
                <ellipse cx="330" cy="225" rx="221" ry="100" stroke={`url(#${patternId})`} transform="rotate(-36 330 225)" strokeWidth="52" />
                <ellipse cx="330" cy="225" rx="221" ry="100" stroke={`url(#${patternId})`} transform="rotate(36 330 225)" strokeWidth="52" />
              </g>

              <g transform="translate(330 225) rotate(-9)">
                <rect x="-91" y="-50" width="182" height="100" fill="#202218" />
                <text textAnchor="middle" fill="#fffdf0" fontFamily="Geist, sans-serif" fontWeight="850" fontSize="25" letterSpacing="-1">
                  <tspan x="0" y="-13">MAKE AN</tspan>
                  <tspan x="0" y="16">IMPRESSION.</tspan>
                </text>
                <path d="M-60 33h120" stroke="#f4f03b" strokeWidth="3" />
              </g>

              <g fill="#202218" fontFamily="Mono, monospace" fontSize="10" letterSpacing="1">
                <text x="64" y="40">TWO INKS.</text>
                <text x="596" y="414" textAnchor="end">INFINITE POSSIBILITIES.</text>
                <text transform="translate(20 270) rotate(-90)" fontSize="8">SP / EXPERIMENT 006</text>
              </g>
              <g transform="translate(567 56) rotate(12)" fill="#202218">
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
          <p className="footer-statement">Small presses.<br />Big impressions.</p>
          <div>
            <span className="mono">On the tables</span>
            <p>Prints, zines, books & beautiful oddities.<br />Straight from the people who make them.</p>
          </div>
          <div>
            <span className="mono">Off the clock</span>
            <p>Meet your next collaborator.<br />Stay for the happy accidents.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}