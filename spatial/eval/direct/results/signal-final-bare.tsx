import React, { useEffect, useId, useState } from "react";

type Pass = "Floor" | "Studio";
type Reservation = { pass: Pass; price: number };
const STORAGE_KEY = "signal-press-reservation";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [savedLocally, setSavedLocally] = useState(false);
  const patternId = useId().replace(/:/g, "");
  const price = pass === "Floor" ? 18 : 45;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (
        saved &&
        (saved.pass === "Floor" || saved.pass === "Studio") &&
        saved.price === (saved.pass === "Floor" ? 18 : 45)
      ) {
        setReservation(saved);
        setPass(saved.pass);
        setSavedLocally(true);
      }
    } catch {
      // Reservations still work for this visit without browser storage.
    }
  }, []);

  function reserve() {
    const next: Reservation = { pass, price };
    let stored = false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      stored = true;
    } catch {
      // Keep the confirmation available in memory.
    }
    setSavedLocally(stored);
    setReservation(next);
  }

  const currentReservation = reservation?.pass === pass;

  return (
    <div className="signal">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f3f0e5; }
        .signal {
          --paper: #f3f0e5;
          --ink: #242b24;
          --blue: #2449ed;
          --coral: #ff684b;
          --lime: #dced66;
          color: var(--ink);
          font-family: Geist, Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          padding: 0 clamp(20px, 4.4vw, 76px);
          min-height: 100svh;
        }
        .signal button { font: inherit; border-radius: 0; }
        .signal button:focus-visible {
          outline: 3px solid var(--blue);
          outline-offset: 4px;
        }
        .signal ::selection { background: var(--lime); color: var(--ink); }
        .shell { max-width: 1440px; margin-inline: auto; }
        .mono {
          font-family: Mono, "Courier New", monospace;
          font-size: 10px;
          line-height: 1.5;
          letter-spacing: .09em;
          text-transform: uppercase;
        }
        .masthead {
          min-height: 83px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid var(--ink);
        }
        .identity { display: flex; align-items: center; gap: 12px; }
        .mark { width: 32px; height: 32px; color: var(--blue); flex: none; }
        .masthead-note { text-align: right; }
        .title-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 28px;
          padding: 31px 0 30px;
        }
        .signal h1 {
          font-size: clamp(64px, 10.4vw, 156px);
          font-weight: 800;
          line-height: 1.02;
          letter-spacing: -.075em;
          margin: 0;
          min-width: 0;
          overflow-wrap: anywhere;
        }
        .edition { flex: 0 0 138px; padding-bottom: 8px; }
        .edition strong {
          display: block;
          font-size: 48px;
          line-height: 1;
          letter-spacing: -.065em;
          margin-bottom: 9px;
        }
        .event-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 14px 0;
          border-block: 1px solid var(--ink);
          font-size: 14px;
          font-weight: 550;
          letter-spacing: -.025em;
        }
        .availability { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
        .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--blue); }
        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
          align-items: stretch;
          gap: clamp(24px, 3vw, 44px);
          padding: 30px 0 32px;
        }
        .art-column { min-width: 0; display: flex; flex-direction: column; }
        .poster {
          margin: 0;
          background: var(--coral);
          border: 1px solid var(--ink);
          display: grid;
          place-items: center;
          flex: 1;
          min-height: 0;
          position: relative;
        }
        .poster svg { display: block; width: 100%; height: auto; }
        .art-caption {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding-top: 10px;
          font-size: 9px;
        }
        .art-caption span:last-child { text-align: right; }
        .rosette {
          transform-origin: 457px 225px;
          animation: print-turn 55s linear infinite;
        }
        @keyframes print-turn { to { transform: rotate(360deg); } }
        .booking { min-width: 0; display: flex; flex-direction: column; padding-top: 2px; }
        .booking-intro { display: flex; justify-content: space-between; gap: 12px; }
        .step { color: #64685b; text-align: right; }
        .signal h2 {
          font-size: clamp(29px, 3.15vw, 46px);
          font-weight: 650;
          line-height: 1.12;
          letter-spacing: -.055em;
          margin: 15px 0 12px;
          text-wrap: balance;
        }
        .booking-copy {
          max-width: 365px;
          margin: 0 0 22px;
          font-size: 14px;
          line-height: 1.6;
          color: #62665b;
        }
        .pass-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .pass-option {
          min-width: 0;
          min-height: 126px;
          padding: 16px 15px;
          border: 1px solid #a5a899;
          background: transparent;
          color: var(--ink);
          text-align: left;
          cursor: pointer;
          transition: background .2s ease, border-color .2s ease, transform .2s ease;
        }
        .pass-option[aria-pressed="true"] { background: var(--lime); border-color: var(--ink); }
        .option-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .pass-name { font-size: 18px; font-weight: 650; letter-spacing: -.04em; }
        .radio {
          width: 16px;
          height: 16px;
          flex: none;
          border: 1px solid #818572;
          border-radius: 50%;
          display: grid;
          place-items: center;
        }
        .pass-option[aria-pressed="true"] .radio { border-color: var(--ink); }
        .pass-option[aria-pressed="true"] .radio::after {
          content: "";
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--ink);
        }
        .pass-price { display: block; margin-top: 13px; font-size: 29px; font-weight: 600; letter-spacing: -.055em; }
        .pass-description { display: block; margin-top: 4px; color: #505747; font-size: 11px; line-height: 1.4; }
        .included { color: #606654; font-size: 12px; line-height: 1.5; margin: 13px 0 22px; }
        .included span { color: var(--blue); margin-right: 6px; }
        .checkout { margin-top: auto; border-top: 1px solid #bcbfaf; }
        .total { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 0; }
        .total-label { font-size: 13px; line-height: 1.4; }
        .total-label small { display: block; color: #727769; font-size: 10px; margin-top: 3px; }
        .total-price { white-space: nowrap; font-size: 38px; line-height: 1; font-weight: 650; letter-spacing: -.065em; }
        .total-price small { font-size: 10px; font-weight: 400; letter-spacing: 0; margin-right: 8px; }
        .reserve {
          width: 100%;
          min-height: 58px;
          padding: 15px 19px;
          border: 1px solid var(--blue);
          background: var(--blue);
          color: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          font-size: 16px !important;
          font-weight: 550 !important;
          cursor: pointer;
          transition: background .2s ease;
        }
        .arrow { font-size: 25px; line-height: 1; transition: transform .2s ease; }
        .reservation-note { margin: 10px 0 0; min-height: 28px; font-size: 10px; line-height: 1.5; color: #64695d; }
        .reservation-note.confirmed { color: #2443c2; font-weight: 600; }
        .bottom-strip {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
          gap: clamp(24px, 3vw, 44px);
          padding: 24px 0;
          border-top: 1px solid var(--ink);
        }
        .manifesto { margin: 0; font-size: 24px; line-height: 1.25; letter-spacing: -.045em; }
        .manifesto em { font-family: News, Georgia, serif; font-weight: 400; }
        .fair-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .fact strong { display: block; font-size: 24px; line-height: 1.2; letter-spacing: -.055em; margin-bottom: 7px; }
        .fact .mono { font-size: 9px; color: #666b5f; }
        .footer {
          border-top: 1px solid #c6c7bb;
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 15px 0 22px;
          color: #707666;
        }
        .footer .mono { font-size: 8px; }
        @media (hover: hover) {
          .pass-option:hover { border-color: var(--ink); transform: translateY(-2px); }
          .reserve:hover { background: #1838c5; }
          .reserve:hover .arrow { transform: translate(3px, -3px); }
        }
        @media (min-width: 1100px) {
          .poster { aspect-ratio: 680 / 470; }
        }
        @media (min-width: 701px) and (max-width: 1099px) {
          .main-grid, .bottom-strip { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }
          .poster { min-height: 400px; }
          .edition { flex-basis: 104px; }
          .edition strong { font-size: 40px; }
          .manifesto { font-size: 21px; }
          .pass-option { padding: 15px; }
          .art-caption { font-size: 8px; }
        }
        @media (max-width: 700px) {
          .signal { padding-inline: 22px; }
          .masthead { min-height: 69px; gap: 12px; }
          .mark { width: 25px; height: 25px; }
          .identity { gap: 8px; }
          .identity .mono { font-size: 8px; letter-spacing: .065em; }
          .masthead-note { font-size: 8px; }
          .title-row { padding: 24px 0 25px; }
          .signal h1 { font-size: clamp(43px, 14vw, 88px); letter-spacing: -.07em; line-height: 1.02; }
          .edition { display: none; }
          .event-line { padding: 13px 0; font-size: 10px; gap: 8px; line-height: 1.6; }
          .availability { font-size: 8px; gap: 5px; letter-spacing: .05em; }
          .dot { width: 6px; height: 6px; }
          .main-grid { grid-template-columns: minmax(0, 1fr); padding: 25px 0 27px; gap: 28px; }
          .booking { grid-row: 1; }
          .booking-intro .mono { font-size: 10px; }
          .signal h2 { font-size: clamp(29px, 9.2vw, 42px); margin: 10px 0 8px; text-wrap: initial; }
          .booking-copy { font-size: 13px; margin-bottom: 18px; max-width: 420px; }
          .pass-option { min-height: 122px; padding: 15px; }
          .included { margin: 11px 0 16px; font-size: 11px; }
          .total { padding: 14px 0; }
          .total-price { font-size: 36px; }
          .total-label { font-size: 12px; }
          .total-label small { font-size: 9px; }
          .reservation-note { min-height: 15px; }
          .poster { aspect-ratio: 680 / 470; }
          .art-caption { font-size: 8px; }
          .bottom-strip { grid-template-columns: minmax(0, 1fr); gap: 24px; }
          .manifesto { font-size: 25px; }
          .fair-facts { gap: 14px; }
          .fact strong { font-size: 23px; }
          .fact .mono { font-size: 8px; }
          .footer { gap: 20px; }
          .footer span:last-child { text-align: right; }
        }
        @media (max-width: 350px) {
          .signal { padding-inline: 16px; }
          .event-line { flex-wrap: wrap; }
          .pass-option { padding: 12px; }
          .total { flex-wrap: wrap; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <header className="masthead shell">
        <div className="identity">
          <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
            <path fill="currentColor" d="M0 4h32v5H0zm0 9h32v5H0zm0 9h32v5H0zM12 0h8v32h-8z" />
          </svg>
          <span className="mono">Independent print fair<br />Oakland, California</span>
        </div>
        <span className="masthead-note mono">Small presses.<br />Big impressions.</span>
      </header>

      <main className="shell">
        <div className="title-row">
          <h1>{title}</h1>
          <div className="edition">
            <strong>№ 04</strong>
            <span className="mono">One day. All ink.</span>
          </div>
        </div>

        <div className="event-line">
          <span>Saturday 14 June · Pier 9, Oakland · 11–18</span>
          <span className="availability mono"><span className="dot" />Booking open</span>
        </div>

        <div className="main-grid">
          <div className="art-column">
            <figure className="poster">
              <svg viewBox="0 0 680 470" role="img" aria-label="Good on paper. An original coral and cobalt print with a rotating ink rosette and a lime June 14 stamp.">
                <defs>
                  <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="2" r=".65" fill="#372c34" opacity=".17" />
                    <circle cx="5" cy="5" r=".5" fill="#fff5de" opacity=".4" />
                  </pattern>
                </defs>
                <rect width="680" height="470" fill="#ff684b" />
                <g fontFamily="Mono, monospace" fill="#442f2d">
                  <text x="26" y="31" fontSize="10" letterSpacing="2">PRINT IS A CONTACT SPORT.</text>
                  <text x="651" y="31" textAnchor="end" fontSize="10">SP—004</text>
                </g>
                <g className="rosette" fill="#294be4">
                  {Array.from({ length: 18 }, (_, i) => (
                    <ellipse key={i} cx="457" cy="121" rx="35" ry="91" transform={`rotate(${i * 20} 457 225)`} />
                  ))}
                  <circle cx="457" cy="225" r="100" />
                </g>
                <g stroke="#ff7755" strokeWidth="2.5" fill="none">
                  {[48, 58, 68, 78, 88].map(r => <circle key={r} cx="457" cy="225" r={r} />)}
                </g>
                <circle cx="457" cy="225" r="32" fill="#dced66" />
                <path d="M443 225h28m-14-14v28" stroke="#294be4" strokeWidth="1.5" />

                <g fontFamily="Geist, Arial, sans-serif" fontWeight="900" fontSize="110" letterSpacing="-8">
                  <g fill="#f3f0e5">
                    <text x="27" y="151">GOOD</text>
                    <text x="27" y="251">ON</text>
                    <text x="27" y="351">PAPER.</text>
                  </g>
                  <g fill="#353c92" opacity=".42" transform="translate(3 2)">
                    <text x="27" y="151">GOOD</text>
                    <text x="27" y="251">ON</text>
                    <text x="27" y="351">PAPER.</text>
                  </g>
                </g>

                <g transform="translate(565 377) rotate(-12)">
                  <circle r="70" fill="#dced66" stroke="#242b24" />
                  <circle r="63" fill="none" stroke="#242b24" strokeWidth=".7" strokeDasharray="2 4" />
                  <text y="-31" textAnchor="middle" fontFamily="Mono, monospace" fontSize="9" letterSpacing="2" fill="#242b24">SAVE THE DATE</text>
                  <text y="12" textAnchor="middle" fontFamily="Geist, Arial, sans-serif" fontSize="51" fontWeight="800" letterSpacing="-4" fill="#242b24">14.06</text>
                  <text y="34" textAnchor="middle" fontFamily="Mono, monospace" fontSize="10" letterSpacing="3" fill="#242b24">OAKLAND</text>
                </g>

                <path d="M27 399h365" stroke="#442f2d" />
                <g fill="#442f2d" fontFamily="Mono, monospace">
                  <text x="28" y="421" fontSize="10" letterSpacing="1.4">A MEETING OF INK, PAPER &amp; PEOPLE.</text>
                  <text x="28" y="442" fontSize="9" letterSpacing="1">RISOGRAPH / ZINES / EDITIONS / EXPERIMENTS</text>
                </g>
                <rect width="680" height="470" fill={`url(#${patternId})`} style={{ mixBlendMode: "multiply" }} />
                <path d="M10 10h12M16 4v12M658 454h12M664 448v12" stroke="#442f2d" />
              </svg>
            </figure>
            <div className="art-caption mono">
              <span>Two inks. Infinite possibilities.</span>
              <span>Overprints encouraged ↗</span>
            </div>
          </div>

          <section className="booking" aria-labelledby="booking-heading">
            <div className="booking-intro">
              <span className="mono">Your way in</span>
              <span className="step mono">01 / Choose a pass</span>
            </div>
            <h2 id="booking-heading">Come get ink on you.</h2>
            <p className="booking-copy">Meet the makers. Find your next favorite print. Spend a day on the brighter side of paper.</p>

            <div className="pass-options" role="group" aria-label="Choose your pass">
              {(["Floor", "Studio"] as const).map(option => (
                <button
                  key={option}
                  type="button"
                  className="pass-option"
                  aria-label={option}
                  aria-pressed={pass === option}
                  onClick={() => setPass(option)}
                >
                  <span className="option-top">
                    <span className="pass-name">{option}</span>
                    <span className="radio" aria-hidden="true" />
                  </span>
                  <span className="pass-price">${option === "Floor" ? 18 : 45}</span>
                  <span className="pass-description">
                    {option === "Floor" ? "Explore the whole fair" : "The fair + hands-on printing"}
                  </span>
                </button>
              ))}
            </div>

            <p className="included">
              <span aria-hidden="true">↳</span>
              {pass === "Floor"
                ? "All-day entry, every exhibitor, all the good stuff."
                : "All-day entry, plus a hands-on print session."}
            </p>

            <div className="checkout">
              <div className="total" aria-live="polite" aria-atomic="true">
                <div className="total-label">
                  1 × {pass} pass
                  <small>One person · All day · All fees included</small>
                </div>
                <div className="total-price"><small>USD</small>${price}</div>
              </div>
              <button className="reserve" type="button" aria-label="Reserve pass" onClick={reserve}>
                <span>Reserve pass</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </button>
              <p className={`reservation-note${reservation ? " confirmed" : ""}`} role="status" aria-atomic="true">
                {reservation
                  ? currentReservation
                    ? `✓ Reserved · ${reservation.pass} pass · $${reservation.price} · ${savedLocally ? "Saved on this device" : "Saved for this visit"}`
                    : `Reserved · ${reservation.pass} pass · $${reservation.price}. Reserve again to switch to ${pass}.`
                  : "No payment now. Reserve your pass on this device."}
              </p>
            </div>
          </section>
        </div>

        <section className="bottom-strip" aria-label="About the fair">
          <p className="manifesto">For the love of a little<br /><em>beautiful imperfection.</em></p>
          <div className="fair-facts">
            <div className="fact"><strong>35+</strong><span className="mono">Independent<br />makers</span></div>
            <div className="fact"><strong>7 hours</strong><span className="mono">Of printed<br />possibility</span></div>
            <div className="fact"><strong>100%</strong><span className="mono">Off-screen<br />joy</span></div>
          </div>
        </section>
      </main>

      <footer className="footer shell">
        <span className="mono">Made of paper. Made for people.</span>
        <span className="mono">See you at the pier ↗</span>
      </footer>
    </div>
  );
}