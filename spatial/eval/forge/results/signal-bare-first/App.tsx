import React, { useState } from "react";

type Pass = "Floor" | "Studio";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reserved, setReserved] = useState<Pass | null>(null);

  function reserve() {
    setReserved(pass);
    try {
      localStorage.setItem(
        "signal-press-reservation",
        JSON.stringify({ pass, price: pass === "Floor" ? 18 : 45 })
      );
    } catch {
      // The reservation remains available for this session.
    }
  }

  return (
    <div className="fair">
      <style>{`
        @font-face { font-family: fallback; src: local("Arial"); }
        * { box-sizing: border-box; }
        body { margin: 0; }
        button { font: inherit; }
        button:focus-visible { outline: 3px solid #244be4; outline-offset: 5px; }
        ::selection { background: #244be4; color: #fff8e8; }
        .fair {
          --paper: #f5f0df;
          --ink: #24271e;
          --red: #f0442b;
          --blue: #284bc6;
          min-height: 100svh;
          background: var(--paper);
          color: var(--ink);
          font-family: Geist, "Arial", sans-serif;
          padding: 0 4.3%;
        }
        .topbar {
          min-height: 66px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          border-bottom: 1px solid var(--ink);
          font-family: Mono, monospace;
          font-size: 11px;
          letter-spacing: .065em;
          text-transform: uppercase;
        }
        .identity { display: flex; align-items: center; gap: 10px; }
        .little-star { width: 22px; height: 22px; color: var(--red); }
        .top-note { display: flex; align-items: center; gap: 9px; }
        .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--red); }
        .masthead { padding: 27px 0 24px; }
        .eyebrow {
          font-family: Mono, monospace;
          font-size: 11px;
          letter-spacing: .065em;
          text-transform: uppercase;
        }
        .masthead h1 {
          margin: 8px 0 0;
          font-size: clamp(60px, 10.4vw, 160px);
          font-weight: 850;
          letter-spacing: -.078em;
          line-height: .95;
          overflow-wrap: anywhere;
        }
        .masthead-bottom {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 20px;
          margin-top: 21px;
        }
        .tagline { margin: 0; font-size: 17px; letter-spacing: -.025em; }
        .edition { font-family: News, Georgia, serif; font-style: italic; font-size: 21px; }
        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.22fr) minmax(0, .78fr);
          border-top: 1px solid var(--ink);
          border-bottom: 1px solid var(--ink);
        }
        .art-column { min-width: 0; padding: 25px 30px 22px 0; border-right: 1px solid var(--ink); }
        .poster {
          position: relative;
          background: #ef452b;
          aspect-ratio: 1.13;
          isolation: isolate;
        }
        .poster svg { width: 100%; height: 100%; display: block; }
        .poster .turn { transform-origin: 345px 286px; animation: ink-turn 24s ease-in-out infinite alternate; }
        @keyframes ink-turn { from { transform: rotate(-8deg); } to { transform: rotate(13deg); } }
        .art-caption {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
          font-family: Mono, monospace;
          font-size: 10px;
          letter-spacing: .025em;
          text-transform: uppercase;
        }
        .caption-right { color: #6c6d5d; }
        .booking { min-width: 0; padding: 28px 0 27px 34px; display: flex; flex-direction: column; }
        .booking-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
        .ticket-symbol { width: 27px; height: 27px; }
        .booking h2 { margin: 15px 0 12px; font-size: clamp(30px, 3vw, 45px); line-height: 1.04; letter-spacing: -.055em; font-weight: 650; }
        .event-info { display: grid; grid-template-columns: 1fr auto; gap: 10px; padding: 15px 0 19px; border-bottom: 1px solid #c9c7b8; }
        .event-info p { margin: 0; font-size: 14px; line-height: 1.6; }
        .event-info strong { font-weight: 650; }
        .hours { text-align: right; font-family: Mono, monospace; font-size: 12px !important; }
        .pass-label { margin: 21px 0 10px; font-family: Mono, monospace; text-transform: uppercase; font-size: 10px; letter-spacing: .055em; }
        .pass-options { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
        .pass-option {
          min-height: 96px;
          border: 1px solid #b8b9a8;
          background: transparent;
          color: var(--ink);
          cursor: pointer;
          text-align: left;
          padding: 13px;
          transition: background .18s, border-color .18s, transform .18s;
        }
        .pass-option:hover { transform: translateY(-2px); border-color: var(--ink); }
        .pass-option.active { background: var(--ink); color: var(--paper); border-color: var(--ink); }
        .option-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; }
        .radio { width: 14px; height: 14px; border: 1px solid currentColor; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; }
        .active .radio:after { content: ""; width: 6px; height: 6px; background: var(--paper); border-radius: 50%; }
        .option-price { display: block; margin-top: 12px; font-family: Mono, monospace; font-size: 20px; letter-spacing: -.06em; }
        .pass-detail { min-height: 44px; margin: 11px 0 13px; font-size: 12px; line-height: 1.6; color: #666957; }
        .checkout { margin-top: auto; }
        .total { display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid #c9c7b8; padding: 14px 0; }
        .total-label { font-size: 13px; }
        .total-price { font-size: 31px; font-weight: 600; letter-spacing: -.06em; }
        .total-price small { font-family: Mono, monospace; font-weight: 400; font-size: 10px; letter-spacing: 0; margin-left: 7px; }
        .reserve {
          width: 100%; min-height: 58px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 15px; padding: 15px 20px;
          background: var(--red); color: var(--ink);
          border: 1px solid var(--red);
          font-size: 16px; font-weight: 650; cursor: pointer;
          transition: background .2s, color .2s;
        }
        .reserve:hover { background: var(--ink); border-color: var(--ink); color: var(--paper); }
        .reserve svg { width: 24px; height: 24px; transition: transform .2s; }
        .reserve:hover svg { transform: translateX(4px); }
        .reservation-note { margin: 10px 0 0; font-family: Mono, monospace; font-size: 10px; line-height: 1.6; color: #686b5b; }
        .reservation-note.success { color: var(--blue); font-weight: 600; }
        .bottom {
          display: grid; grid-template-columns: 1.22fr .78fr;
          padding: 25px 0 27px; gap: 30px;
        }
        .bottom-statement { font-size: 27px; line-height: 1.18; letter-spacing: -.045em; max-width: 540px; margin: 0; }
        .bottom-statement em { font-family: News, Georgia, serif; color: var(--blue); font-weight: 400; }
        .bottom-copy { margin: 0; font-size: 12px; line-height: 1.8; max-width: 355px; color: #626653; }
        .footer { border-top: 1px solid #c9c7b8; padding: 16px 0 21px; display: flex; justify-content: space-between; gap: 16px; font-family: Mono, monospace; font-size: 9px; text-transform: uppercase; letter-spacing: .04em; }
        @media (min-width: 1500px) { .fair { padding-left: max(4.3%, calc((100% - 1400px) / 2)); padding-right: max(4.3%, calc((100% - 1400px) / 2)); } }
        @media (max-width: 1000px) {
          .main-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .art-column { padding-right: 22px; }
          .booking { padding-left: 22px; }
          .poster { aspect-ratio: .73; }
          .poster svg { object-fit: cover; }
          .bottom { grid-template-columns: 1fr 1fr; gap: 22px; }
          .caption-right { display: none; }
          .masthead h1 { font-size: 12vw; }
        }
        @media (max-width: 620px) {
          .fair { padding: 0 20px; }
          .topbar { min-height: 53px; font-size: 9px; gap: 8px; }
          .top-note { font-size: 8px; gap: 6px; }
          .little-star { width: 18px; height: 18px; }
          .identity { gap: 7px; }
          .masthead { padding: 22px 0 20px; }
          .masthead h1 { font-size: clamp(57px, 14.2vw, 88px); letter-spacing: -.075em; margin-top: 9px; }
          .masthead-bottom { margin-top: 14px; align-items: center; }
          .tagline { font-size: 13px; max-width: 210px; }
          .edition { font-size: 16px; white-space: nowrap; }
          .eyebrow { font-size: 9px; }
          .main-grid { display: flex; flex-direction: column; }
          .booking { order: 0; padding: 21px 0 24px; }
          .booking h2 { font-size: 33px; margin: 10px 0 4px; }
          .event-info { padding: 10px 0 13px; }
          .event-info p { font-size: 13px; }
          .pass-label { margin-top: 15px; }
          .pass-option { min-height: 79px; padding: 11px 13px; }
          .option-price { margin-top: 7px; font-size: 19px; }
          .pass-detail { min-height: 0; margin-bottom: 12px; }
          .total { padding: 10px 0; }
          .total-price { font-size: 27px; }
          .reserve { min-height: 54px; }
          .art-column { order: 1; padding: 20px 0; border-right: 0; border-top: 1px solid var(--ink); }
          .poster { aspect-ratio: 1.04; }
          .caption-right { display: block; }
          .art-caption { font-size: 8px; }
          .bottom { grid-template-columns: 1fr; gap: 15px; padding: 23px 0; }
          .bottom-statement { font-size: 26px; }
          .bottom-copy { max-width: none; }
          .footer { font-size: 8px; line-height: 1.6; }
          .footer span:last-child { text-align: right; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <header>
        <div className="topbar">
          <div className="identity">
            <svg className="little-star" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="m12 0 2.4 7.2L21 3l-4.2 6.6L24 12l-7.2 2.4L21 21l-6.6-4.2L12 24l-2.4-7.2L3 21l4.2-6.6L0 12l7.2-2.4L3 3l6.6 4.2Z" />
            </svg>
            Independent print culture
          </div>
          <div className="top-note"><span className="live-dot" /> One day. All ink.</div>
        </div>
        <div className="masthead">
          <span className="eyebrow">Oakland's independent risograph print fair</span>
          <h1>{title}</h1>
          <div className="masthead-bottom">
            <p className="tagline">Small presses. Big impressions.</p>
            <span className="edition">Edition No. 04 ↗</span>
          </div>
        </div>
      </header>

      <main>
        <div className="main-grid">
          <section className="art-column" aria-label="Original fair poster">
            <div className="poster">
              <svg viewBox="0 0 680 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A vivid red and blue print poster: Stay out of register. Interlocking ink rings burst into a blue star.">
                <defs>
                  <pattern id="signal-grain" width="7" height="7" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="2" r=".65" fill="#f7eed7" opacity=".18" />
                    <circle cx="5" cy="6" r=".5" fill="#222b29" opacity=".15" />
                  </pattern>
                </defs>
                <rect width="680" height="600" fill="#ef452b" />
                <path d="M23 30h45M45 8v44M612 570h45M635 548v44" stroke="#f5f0df" strokeWidth="1" />
                <text x="86" y="35" fill="#f5f0df" fontFamily="Mono, monospace" fontSize="10" letterSpacing="2">TWO INKS / INFINITE POSSIBILITIES</text>
                <text x="29" y="139" fill="#f5f0df" fontFamily="Geist, Arial, sans-serif" fontSize="106" fontWeight="900" letterSpacing="-8">STAY OUT</text>
                <text x="30" y="231" fill="#f5f0df" fontFamily="Geist, Arial, sans-serif" fontSize="106" fontWeight="900" letterSpacing="-8">OF REGISTER.</text>
                <g className="turn">
                  <path d="m345 108 23 97 66-74-24 96 93-35-66 74 100 12-93 36 83 58-100-12 48 89-83-58 2 101-48-89-45 90-2-101-81 61 45-90-99 16 81-62-94-32 99-16-69-72 95 32-28-96 70 72Z" fill="#2446bf" />
                </g>
                <g fill="none" stroke="#f5f0df" strokeWidth="32" style={{ mixBlendMode: "multiply" }}>
                  <ellipse cx="321" cy="355" rx="220" ry="94" transform="rotate(-36 321 355)" />
                  <ellipse cx="321" cy="355" rx="220" ry="94" transform="rotate(36 321 355)" />
                  <ellipse cx="321" cy="355" rx="220" ry="94" transform="rotate(90 321 355)" />
                </g>
                <g fill="none" stroke="#f5f0df" strokeWidth="15">
                  <ellipse cx="311" cy="348" rx="220" ry="94" transform="rotate(-36 311 348)" />
                  <ellipse cx="311" cy="348" rx="220" ry="94" transform="rotate(36 311 348)" />
                  <ellipse cx="311" cy="348" rx="220" ry="94" transform="rotate(90 311 348)" />
                </g>
                <circle cx="311" cy="348" r="28" fill="#f5f0df" />
                <circle cx="318" cy="348" r="12" fill="#ef452b" />
                <text x="34" y="566" fill="#f5f0df" fontFamily="Mono, monospace" fontSize="11" letterSpacing="1">A LITTLE MISALIGNMENT. A LOT OF FEELING.</text>
                <rect width="680" height="600" fill="url(#signal-grain)" pointerEvents="none" />
              </svg>
            </div>
            <div className="art-caption">
              <span>SP—004 / The happy accident</span>
              <span className="caption-right">Fluoro red + cobalt blue</span>
            </div>
          </section>

          <section className="booking" aria-labelledby="booking-heading">
            <div className="booking-top">
              <span className="eyebrow">Your way in</span>
              <svg className="ticket-symbol" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                <path d="m4 9 18-5 4 16-18 5-1.5-6a3 3 0 0 0-1.5-6Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="m18 6 4 15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
              </svg>
            </div>
            <h2 id="booking-heading">Meet you<br />at the print table.</h2>
            <div className="event-info">
              <p><strong>Saturday 14 June</strong><br />Pier 9, Oakland</p>
              <p className="hours">11–18<br />Come curious.</p>
            </div>

            <p className="pass-label" id="pass-label">01 / Pick your pass</p>
            <div className="pass-options" role="group" aria-labelledby="pass-label">
              {(["Floor", "Studio"] as Pass[]).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`pass-option${pass === choice ? " active" : ""}`}
                  aria-label={choice}
                  aria-pressed={pass === choice}
                  onClick={() => setPass(choice)}
                >
                  <span className="option-top">{choice}<span className="radio" aria-hidden="true" /></span>
                  <span className="option-price">${choice === "Floor" ? "18" : "45"}</span>
                </button>
              ))}
            </div>
            <p className="pass-detail">
              {pass === "Floor"
                ? "The whole fair. Browse independent presses, meet the makers, find your next favorite print."
                : "The whole fair, plus a hands-on risograph session. Make a print and take your experiment home."}
            </p>

            <div className="checkout">
              <div className="total">
                <span className="total-label">One pass. All yours.</span>
                <output className="total-price" aria-live="polite" aria-label="Total">
                  ${pass === "Floor" ? "18" : "45"}<small>USD</small>
                </output>
              </div>
              <button className="reserve" type="button" aria-label="Reserve pass" onClick={reserve}>
                <span>Reserve pass</span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
              <p className={`reservation-note${reserved ? " success" : ""}`} role="status">
                {reserved
                  ? `✓ Reserved — ${reserved} pass · $${reserved === "Floor" ? "18" : "45"}. Saved on this device.`
                  : "No payment now. Your reservation stays on this device."}
              </p>
            </div>
          </section>
        </div>

        <section className="bottom" aria-label="About the fair">
          <p className="bottom-statement">For the love of paper.<br />And the <em>beautiful imperfections.</em></p>
          <p className="bottom-copy">A day for ink-stained hands, fresh editions, and conversations across the table. Independent publishers, artists, and print people, all under one roof.</p>
        </section>
      </main>

      <footer className="footer">
        <span>Made of ink, paper & people.</span>
        <span>Oakland, California · Est. 2022</span>
      </footer>
    </div>
  );
}