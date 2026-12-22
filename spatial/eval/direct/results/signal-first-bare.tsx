import React, { useEffect, useState } from "react";

type Pass = "Floor" | "Studio";
type Reservation = { pass: Pass; price: number };

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const price = pass === "Floor" ? 18 : 45;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("signal-press-reservation") || "null");
      if (
        saved &&
        (saved.pass === "Floor" || saved.pass === "Studio") &&
        saved.price === (saved.pass === "Floor" ? 18 : 45)
      ) {
        setReservation(saved);
      }
    } catch {
      // Booking remains available when browser storage is unavailable.
    }
  }, []);

  function reserve() {
    const next = { pass, price };
    setReservation(next);
    try {
      localStorage.setItem("signal-press-reservation", JSON.stringify(next));
    } catch {
      // Keep the reservation visible for the current visit.
    }
  }

  const isReserved = reservation?.pass === pass;

  return (
    <div className="signal-page">
      <style>{`
        :root {
          font-family: Geist, "Arial", sans-serif;
          color: #242b24;
          background: #f3f0e5;
          font-synthesis: none;
          -webkit-font-smoothing: antialiased;
        }
        * { box-sizing: border-box; }
        body { margin: 0; }
        button { font: inherit; }
        button:focus-visible { outline: 3px solid #2449e7; outline-offset: 5px; }
        ::selection { background: #d8ed54; color: #242b24; }
        .signal-page { min-height: 100svh; padding: 0 4.4%; }
        .masthead {
          max-width: 1440px; margin: auto; min-height: 83px;
          display: flex; justify-content: space-between; align-items: center;
          gap: 20px; border-bottom: 1px solid #242b24;
        }
        .identity { display: flex; align-items: center; gap: 12px; }
        .brand-mark { width: 31px; height: 31px; color: #2449e7; flex-shrink: 0; }
        .mono {
          font-family: Mono, "Courier New", monospace;
          font-size: 11px; font-weight: 500; line-height: 1.5;
          letter-spacing: .075em; text-transform: uppercase;
        }
        .masthead-note { text-align: right; }
        main { max-width: 1440px; margin: auto; }
        .title-row {
          display: flex; justify-content: space-between; align-items: flex-end;
          gap: 28px; padding: 30px 0 25px;
        }
        h1 {
          font-size: clamp(64px, 10.4vw, 157px); letter-spacing: -.075em;
          font-weight: 800; line-height: .95; margin: 0 0 5px;
          overflow-wrap: anywhere; min-width: 0;
        }
        .edition { flex: 0 0 138px; padding-bottom: 9px; }
        .edition span { display: block; }
        .edition .edition-number {
          font-size: 49px; line-height: 1; letter-spacing: -.07em;
          font-weight: 700; margin-bottom: 8px;
        }
        .event-line {
          padding: 14px 0; display: flex; justify-content: space-between;
          align-items: center; gap: 20px; border-top: 1px solid #242b24;
          border-bottom: 1px solid #242b24;
          font-size: 14px; font-weight: 550; letter-spacing: -.02em;
        }
        .event-line .open { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
        .status-dot { width: 7px; height: 7px; background: #2449e7; border-radius: 50%; }
        .main-grid {
          display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(310px, 1fr);
          gap: 42px; padding: 32px 0 35px; align-items: stretch;
        }
        .art-column { min-width: 0; display: flex; flex-direction: column; }
        .artwork {
          position: relative; background: #ff694a; margin: 0;
          border: 1px solid #242b24; flex: 1; display: flex; align-items: center;
          min-height: 390px; overflow: hidden;
        }
        .artwork svg { display: block; width: 100%; height: auto; }
        .art-caption {
          display: flex; justify-content: space-between; gap: 14px;
          padding-top: 12px; font-size: 10px;
        }
        .orbit { transform-origin: 457px 225px; animation: ink-turn 65s linear infinite; }
        @keyframes ink-turn { to { transform: rotate(360deg); } }
        .booking { min-width: 0; padding-top: 1px; display: flex; flex-direction: column; }
        .booking-intro { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .step { color: #67695e; }
        h2 { font-size: clamp(30px, 3.2vw, 45px); line-height: 1.08; letter-spacing: -.055em; margin: 13px 0 12px; font-weight: 650; }
        .booking-copy { color: #65675e; font-size: 14px; line-height: 1.6; margin: 0 0 23px; max-width: 350px; }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pass-option {
          min-height: 123px; padding: 15px; color: #242b24;
          border: 1px solid #aaa99c; background: transparent; border-radius: 0;
          cursor: pointer; text-align: left; position: relative;
          transition: background .18s ease, border-color .18s ease, transform .18s ease;
        }
        .pass-option:hover { border-color: #242b24; transform: translateY(-2px); }
        .pass-option[aria-pressed="true"] { background: #d9ec68; border-color: #242b24; }
        .option-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .pass-name { font-size: 18px; font-weight: 650; letter-spacing: -.035em; }
        .radio { width: 16px; height: 16px; border: 1px solid #797c6b; border-radius: 50%; display: grid; place-items: center; }
        .pass-option[aria-pressed="true"] .radio { border-color: #242b24; }
        .pass-option[aria-pressed="true"] .radio::after { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #242b24; }
        .pass-price { display: block; font-size: 28px; font-weight: 600; letter-spacing: -.055em; margin-top: 13px; }
        .pass-description { display: block; font-size: 11px; color: #54594b; margin-top: 3px; }
        .included { min-height: 53px; padding: 14px 0; font-size: 12px; line-height: 1.6; color: #616557; }
        .included span { color: #2449e7; margin-right: 7px; }
        .checkout { margin-top: auto; border-top: 1px solid #bdbdb0; }
        .total { display: flex; justify-content: space-between; align-items: center; padding: 17px 0 16px; }
        .total-label { font-size: 13px; }
        .total-label small { display: block; font-size: 10px; color: #737568; margin-top: 4px; }
        .total-price { font-size: 36px; letter-spacing: -.06em; font-weight: 600; line-height: 1; }
        .total-price small { font-size: 11px; letter-spacing: 0; font-weight: 400; margin-right: 8px; }
        .reserve {
          border: 1px solid #2449e7; background: #2449e7; color: #fff;
          width: 100%; min-height: 58px; padding: 15px 19px;
          display: flex; justify-content: space-between; align-items: center;
          font-size: 16px; font-weight: 550; cursor: pointer;
          transition: background .2s ease;
        }
        .reserve:hover { background: #1837ba; }
        .reserve .arrow { font-size: 25px; line-height: 1; transition: transform .2s ease; }
        .reserve:hover .arrow { transform: translateX(4px); }
        .reservation-note { min-height: 29px; padding-top: 11px; color: #65675e; font-size: 10px; line-height: 1.5; margin: 0; }
        .reservation-note.confirmed { color: #2449e7; font-weight: 600; }
        .bottom-strip {
          display: grid; grid-template-columns: 1.4fr 1fr; gap: 42px;
          border-top: 1px solid #242b24; padding: 23px 0 25px;
        }
        .manifesto { margin: 0; font-size: 24px; letter-spacing: -.04em; line-height: 1.25; max-width: 540px; }
        .manifesto em { font-family: News, Georgia, serif; font-weight: 400; }
        .fair-facts { display: flex; gap: 24px; justify-content: space-between; align-items: center; }
        .fact strong { display: block; font-size: 23px; letter-spacing: -.045em; font-weight: 600; margin-bottom: 5px; }
        .fact .mono { font-size: 9px; color: #65675e; }
        footer { max-width: 1440px; margin: auto; padding: 15px 0 22px; display: flex; justify-content: space-between; gap: 15px; border-top: 1px solid #c7c6ba; color: #76786c; }
        footer .mono { font-size: 9px; }
        @media (min-width: 1600px) { .signal-page { padding: 0 6%; } }
        @media (max-width: 1000px) {
          .main-grid, .bottom-strip { gap: 25px; grid-template-columns: minmax(0, 1.1fr) minmax(300px, 1fr); }
          .artwork { min-height: 410px; }
          .artwork svg { width: 115%; max-width: none; flex-shrink: 0; margin-left: -7.5%; }
          .edition { flex-basis: 104px; }
          .edition .edition-number { font-size: 40px; }
          .fair-facts { gap: 12px; }
          .manifesto { font-size: 21px; }
        }
        @media (max-width: 700px) {
          .signal-page { padding: 0 6%; }
          .masthead { min-height: 69px; gap: 10px; }
          .identity { gap: 8px; }
          .identity .mono { font-size: 9px; }
          .masthead-note { font-size: 9px; max-width: 95px; }
          .brand-mark { width: 25px; height: 25px; }
          .title-row { padding: 27px 0 22px; gap: 10px; }
          h1 { font-size: clamp(56px, 13.4vw, 91px); }
          .edition { display: none; }
          .event-line { font-size: 11px; gap: 8px; line-height: 1.6; }
          .event-line .open { font-size: 9px; gap: 5px; }
          .main-grid { grid-template-columns: minmax(0, 1fr); gap: 28px; padding-top: 25px; padding-bottom: 26px; }
          .booking { grid-row: 1; }
          h2 { font-size: 34px; margin: 10px 0 8px; }
          .booking-copy { margin-bottom: 17px; font-size: 13px; max-width: none; }
          .pass-option { min-height: 114px; }
          .included { min-height: 45px; padding: 11px 0; }
          .total { padding: 15px 0; }
          .artwork { min-height: 0; }
          .artwork svg { width: 100%; margin-left: 0; }
          .art-caption { font-size: 8px; }
          .bottom-strip { grid-template-columns: 1fr; gap: 24px; }
          .manifesto { font-size: 26px; }
          .fair-facts { justify-content: flex-start; gap: 37px; }
          footer .mono { font-size: 8px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <header className="masthead">
        <div className="identity">
          <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M0 4h32v5H0zm0 9h32v5H0zm0 9h32v5H0z" fill="currentColor" />
            <path d="M12 0h8v32h-8z" fill="currentColor" />
          </svg>
          <span className="mono">Independent print fair<br />Oakland, California</span>
        </div>
        <span className="mono masthead-note">Small presses.<br />Big impressions.</span>
      </header>

      <main>
        <div className="title-row">
          <h1>{title}</h1>
          <div className="edition">
            <span className="edition-number">№ 04</span>
            <span className="mono">One day. All ink.</span>
          </div>
        </div>

        <div className="event-line">
          <span>Saturday 14 June · Pier 9, Oakland · 11–18</span>
          <span className="open mono"><span className="status-dot" />Booking open</span>
        </div>

        <div className="main-grid">
          <div className="art-column">
            <figure className="artwork" aria-label="Original print poster: Good on paper. Overlapping cobalt and coral ink, a spinning rosette, and a lime June 14 stamp.">
              <svg viewBox="0 0 680 470" role="img" aria-hidden="true">
                <defs>
                  <pattern id="signal-grain" width="7" height="7" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="2" r=".6" fill="#332a24" opacity=".16" />
                    <circle cx="5" cy="5" r=".45" fill="#fff3d6" opacity=".4" />
                  </pattern>
                </defs>
                <rect width="680" height="470" fill="#ff694a" />
                <text x="25" y="31" fontFamily="Mono, monospace" fontSize="10" letterSpacing="2" fill="#442e30">PRINT IS A CONTACT SPORT.</text>
                <text x="651" y="31" textAnchor="end" fontFamily="Mono, monospace" fontSize="10" fill="#442e30">SP—004</text>

                <g className="orbit" fill="#294be4">
                  {Array.from({ length: 18 }, (_, i) => (
                    <ellipse key={i} cx="457" cy="121" rx="35" ry="91" transform={`rotate(${i * 20} 457 225)`} />
                  ))}
                  <circle cx="457" cy="225" r="95" />
                </g>
                <g fill="none" stroke="#ff694a" strokeWidth="2.5">
                  {[48, 58, 68, 78, 88].map((r) => <circle key={r} cx="457" cy="225" r={r} />)}
                </g>
                <circle cx="457" cy="225" r="32" fill="#d9ec68" />
                <path d="M443 225h28m-14-14v28" stroke="#294be4" strokeWidth="2" />

                <g fontFamily="Geist, Arial, sans-serif" fontWeight="900" fontSize="111" letterSpacing="-9" fill="#f3f0e5">
                  <text x="28" y="151">GOOD</text>
                  <text x="28" y="251">ON</text>
                  <text x="28" y="351">PAPER.</text>
                </g>
                <g fontFamily="Geist, Arial, sans-serif" fontWeight="900" fontSize="111" letterSpacing="-9" fill="#252c7f" opacity=".35" transform="translate(3 2)">
                  <text x="28" y="151">GOOD</text>
                  <text x="28" y="251">ON</text>
                  <text x="28" y="351">PAPER.</text>
                </g>
                <g transform="translate(565 377) rotate(-12)">
                  <circle r="70" fill="#d9ec68" stroke="#242b24" strokeWidth="1" />
                  <circle r="63" fill="none" stroke="#242b24" strokeWidth=".7" strokeDasharray="2 4" />
                  <text y="-31" textAnchor="middle" fontFamily="Mono, monospace" fontSize="9" letterSpacing="2" fill="#242b24">SAVE THE DATE</text>
                  <text y="12" textAnchor="middle" fontFamily="Geist, Arial, sans-serif" fontSize="51" fontWeight="800" letterSpacing="-4" fill="#242b24">14.06</text>
                  <text y="34" textAnchor="middle" fontFamily="Mono, monospace" fontSize="10" letterSpacing="3" fill="#242b24">OAKLAND</text>
                </g>
                <path d="M27 399h365" stroke="#442e30" />
                <text x="28" y="421" fontFamily="Mono, monospace" fontSize="10" letterSpacing="1.4" fill="#442e30">A MEETING OF INK, PAPER & PEOPLE.</text>
                <text x="28" y="442" fontFamily="Mono, monospace" fontSize="9" letterSpacing="1" fill="#442e30">RISOGRAPH / ZINES / EDITIONS / EXPERIMENTS</text>
                <rect width="680" height="470" fill="url(#signal-grain)" style={{ mixBlendMode: "multiply" }} />
                <path d="M10 10h12M16 4v12M658 454h12M664 448v12" stroke="#442e30" strokeWidth="1" />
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
              <span className="mono step">01 / Choose a pass</span>
            </div>
            <h2 id="booking-heading">Come get ink on you.</h2>
            <p className="booking-copy">Meet the makers. Find your next favorite print. Spend a day on the brighter side of paper.</p>

            <div className="pass-options" role="group" aria-label="Choose your pass">
              {(["Floor", "Studio"] as const).map((option) => (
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
                  <span className="pass-price">${option === "Floor" ? "18" : "45"}</span>
                  <span className="pass-description">{option === "Floor" ? "Explore the whole fair" : "The fair + hands-on printing"}</span>
                </button>
              ))}
            </div>

            <div className="included">
              <span aria-hidden="true">↳</span>
              {pass === "Floor"
                ? "All-day entry, every exhibitor, all the good stuff."
                : "Everything in Floor, plus a hands-on print session."}
            </div>

            <div className="checkout">
              <div className="total" aria-live="polite" aria-atomic="true">
                <div className="total-label">1 × {pass} pass<small>One person · All day · All fees included</small></div>
                <div className="total-price"><small>USD</small>${price}</div>
              </div>
              <button className="reserve" type="button" aria-label="Reserve pass" onClick={reserve}>
                <span>Reserve pass</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </button>
              <p className={`reservation-note ${reservation ? "confirmed" : ""}`} role="status" aria-live="polite">
                {reservation
                  ? `✓ Reserved · ${reservation.pass} pass · $${reservation.price}${isReserved ? " · Saved on this device" : " · Choose Reserve pass to update"}`
                  : "No payment now. Your reservation is saved on this device."}
              </p>
            </div>
          </section>
        </div>

        <section className="bottom-strip" aria-label="About the fair">
          <p className="manifesto">For the love of a little<br /><em>beautiful imperfection.</em></p>
          <div className="fair-facts">
            <div className="fact"><strong>35+</strong><span className="mono">Independent makers</span></div>
            <div className="fact"><strong>7 hours</strong><span className="mono">Of printed possibility</span></div>
            <div className="fact"><strong>100%</strong><span className="mono">Off-screen joy</span></div>
          </div>
        </section>
      </main>

      <footer>
        <span className="mono">Made of paper. Made for people.</span>
        <span className="mono">See you at the pier ↗</span>
      </footer>
    </div>
  );
}