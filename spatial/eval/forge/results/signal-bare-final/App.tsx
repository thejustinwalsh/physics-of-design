import React, { useId, useState } from "react";

type Pass = "Floor" | "Studio";

export default function App({ title = "Signal Press" }: { title: string }) {
  const [pass, setPass] = useState<Pass>("Floor");
  const [reservation, setReservation] = useState<{
    pass: Pass;
    saved: boolean;
  } | null>(null);
  const id = useId();
  const price = pass === "Floor" ? 18 : 45;

  function reserve() {
    let saved = false;
    try {
      localStorage.setItem(
        "signal-press-reservation",
        JSON.stringify({ pass, price })
      );
      saved = true;
    } catch {
      // The reservation is still available in the current session.
    }
    setReservation({ pass, saved });
  }

  return (
    <div className="signal">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .signal {
          --paper: #f5f0df;
          --ink: #25281f;
          --red: #f3452c;
          --blue: #2547ca;
          min-height: 100svh;
          padding: 0 clamp(20px, 4.3vw, 72px);
          background: var(--paper);
          color: var(--ink);
          font-family: Geist, Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .signal button { font: inherit; touch-action: manipulation; }
        .signal button:focus-visible {
          outline: 3px solid var(--blue);
          outline-offset: 4px;
        }
        .signal ::selection { background: var(--blue); color: var(--paper); }
        .signal .topbar {
          min-height: 62px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid var(--ink);
        }
        .signal .mono {
          font-family: Mono, monospace;
          font-size: 10px;
          line-height: 1.5;
          letter-spacing: .065em;
          text-transform: uppercase;
        }
        .signal .identity, .signal .top-note {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .signal .brand-star { width: 22px; height: 22px; color: var(--red); flex: none; }
        .signal .dot { width: 7px; height: 7px; background: var(--red); border-radius: 50%; flex: none; }
        .signal .masthead { padding: 24px 0 22px; }
        .signal h1 {
          margin: 4px 0 0;
          padding: 0 .06em .06em 0;
          font-size: clamp(54px, 10vw, 136px);
          font-weight: 850;
          line-height: 1.08;
          letter-spacing: -.075em;
          overflow-wrap: anywhere;
        }
        .signal .masthead-bottom {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          margin-top: 8px;
        }
        .signal .tagline { margin: 0; font-size: 16px; letter-spacing: -.025em; }
        .signal .edition {
          font-family: News, Georgia, serif;
          font-style: italic;
          font-size: 21px;
          white-space: nowrap;
        }
        .signal .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.22fr) minmax(0, .78fr);
          border-block: 1px solid var(--ink);
        }
        .signal .art-column {
          min-width: 0;
          padding: 24px 28px 20px 0;
          border-right: 1px solid var(--ink);
          display: flex;
          flex-direction: column;
          justify-content: center;
          margin: 0;
        }
        .signal .poster {
          background: var(--red);
          width: 100%;
          height: clamp(360px, 34vw, 480px);
          position: relative;
        }
        .signal .poster-art { display: block; width: 100%; height: 100%; }
        .signal .orbit-motion {
          transform-origin: 340px 342px;
          animation: signal-orbit 18s ease-in-out infinite alternate;
        }
        .signal .registration-motion {
          animation: signal-register 6s ease-in-out infinite;
        }
        @keyframes signal-orbit {
          from { transform: rotate(-7deg); }
          to { transform: rotate(12deg); }
        }
        @keyframes signal-register {
          0%, 35%, 100% { transform: translate(0, 0); }
          50%, 75% { transform: translate(4px, -3px); }
        }
        .signal .art-caption {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 5px 12px;
          margin-top: 11px;
          font-size: 9px;
        }
        .signal .muted { color: #656957; }
        .signal .booking { min-width: 0; padding: 24px 0 22px 30px; }
        .signal .booking-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .signal .ticket { width: 26px; height: 26px; flex: none; }
        .signal h2 {
          margin: 10px 0 16px;
          font-size: clamp(30px, 2.9vw, 42px);
          font-weight: 700;
          line-height: 1.07;
          letter-spacing: -.055em;
        }
        .signal .event {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding-bottom: 15px;
          border-bottom: 1px solid #c9c7b8;
        }
        .signal .event p { margin: 0; font-size: 13px; line-height: 1.65; }
        .signal .event strong { font-weight: 700; }
        .signal .event .hours { font-family: Mono, monospace; font-size: 11px; text-align: right; }
        .signal .pass-label { margin: 16px 0 9px; }
        .signal .options { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
        .signal .option {
          min-width: 0;
          min-height: 82px;
          padding: 12px 13px;
          border: 1px solid #b9baa9;
          background: transparent;
          color: var(--ink);
          cursor: pointer;
          text-align: left;
          transition: background .18s ease, color .18s ease, border-color .18s ease;
        }
        .signal .option.active {
          background: var(--ink);
          border-color: var(--ink);
          color: var(--paper);
        }
        .signal .option-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 14px;
          font-weight: 650;
        }
        .signal .radio {
          display: grid;
          place-items: center;
          width: 14px;
          height: 14px;
          flex: none;
          border: 1px solid currentColor;
          border-radius: 50%;
        }
        .signal .active .radio::after {
          content: "";
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .signal .option-price {
          display: block;
          margin-top: 7px;
          font-family: Mono, monospace;
          font-size: 20px;
          letter-spacing: -.06em;
        }
        .signal .detail {
          min-height: 39px;
          margin: 10px 0 13px;
          color: #616550;
          font-size: 12px;
          line-height: 1.6;
        }
        .signal .total {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 10px;
          padding: 10px 0;
          border-top: 1px solid #c9c7b8;
        }
        .signal .total-label { font-size: 13px; }
        .signal .price {
          font-size: 30px;
          font-weight: 700;
          letter-spacing: -.065em;
          white-space: nowrap;
        }
        .signal .price small {
          margin-left: 7px;
          font: 9px Mono, monospace;
          letter-spacing: 0;
        }
        .signal .reserve {
          width: 100%;
          min-height: 56px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 14px 19px;
          border: 1px solid var(--red);
          background: var(--red);
          color: var(--ink);
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, border-color .2s ease;
        }
        .signal .reserve svg { width: 24px; height: 24px; transition: transform .2s ease; }
        .signal .note {
          margin: 9px 0 0;
          font-family: Mono, monospace;
          font-size: 9px;
          line-height: 1.6;
          color: #656957;
          overflow-wrap: anywhere;
        }
        .signal .note.success { color: var(--blue); font-weight: 600; }
        .signal .bottom {
          display: grid;
          grid-template-columns: 1.22fr .78fr;
          gap: 30px;
          padding: 24px 0;
        }
        .signal .statement {
          margin: 0;
          font-size: 27px;
          line-height: 1.22;
          letter-spacing: -.045em;
        }
        .signal .statement em {
          font-family: News, Georgia, serif;
          font-weight: 400;
          color: var(--blue);
        }
        .signal .about { max-width: 360px; margin: 0; font-size: 12px; line-height: 1.8; color: #616550; }
        .signal .footer {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 15px 0 20px;
          border-top: 1px solid #c9c7b8;
          font-size: 9px;
        }
        @media (hover: hover) {
          .signal .option:hover { border-color: var(--ink); }
          .signal .option:not(.active):hover { background: #e9e4d2; }
          .signal .reserve:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
          .signal .reserve:hover svg { transform: translateX(4px); }
        }
        @media (min-width: 1600px) {
          .signal { padding-inline: max(72px, calc((100vw - 1456px) / 2)); }
        }
        @media (max-width: 1000px) {
          .signal .main-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .signal .art-column { padding-right: 21px; }
          .signal .booking { padding-left: 21px; }
          .signal .poster { height: 100%; min-height: 430px; }
          .signal .art-caption span:last-child { display: none; }
          .signal .bottom { grid-template-columns: 1fr 1fr; gap: 22px; }
          .signal h1 { font-size: 11.8vw; }
        }
        @media (max-width: 620px) {
          .signal { padding-inline: 20px; }
          .signal .topbar { min-height: 49px; gap: 7px; }
          .signal .topbar .mono { font-size: 8px; letter-spacing: .035em; }
          .signal .identity { gap: 7px; }
          .signal .top-note { gap: 5px; }
          .signal .brand-star { width: 18px; height: 18px; }
          .signal .dot { width: 6px; height: 6px; }
          .signal .masthead { padding: 19px 0 17px; }
          .signal .masthead > .mono { font-size: 8px; letter-spacing: .035em; }
          .signal h1 { font-size: clamp(50px, 14.1vw, 86px); margin-top: 5px; }
          .signal .masthead-bottom { margin-top: 9px; gap: 9px; }
          .signal .tagline { font-size: 12px; }
          .signal .edition { font-size: 15px; }
          .signal .main-grid { display: flex; flex-direction: column; }
          .signal .booking { order: 0; padding: 17px 0 20px; }
          .signal .booking-top .mono { font-size: 9px; }
          .signal .ticket { width: 23px; height: 23px; }
          .signal h2 { font-size: 31px; margin: 8px 0 12px; }
          .signal .event { padding-bottom: 12px; }
          .signal .event p { font-size: 12px; }
          .signal .pass-label { margin: 12px 0 8px; font-size: 9px; }
          .signal .option { min-height: 76px; padding: 11px 12px; }
          .signal .option-price { font-size: 19px; margin-top: 6px; }
          .signal .detail { margin: 9px 0 10px; min-height: 39px; }
          .signal .total { padding: 8px 0; }
          .signal .price { font-size: 27px; }
          .signal .note { font-size: 9px; }
          .signal .art-column { order: 1; border-right: 0; border-top: 1px solid var(--ink); padding: 20px 0; }
          .signal .poster { height: auto; min-height: 0; aspect-ratio: 680 / 560; }
          .signal .art-caption { font-size: 8px; }
          .signal .bottom { grid-template-columns: 1fr; gap: 14px; padding: 21px 0; }
          .signal .statement { font-size: 26px; }
          .signal .about { max-width: none; }
          .signal .footer { font-size: 8px; }
          .signal .footer span:last-child { text-align: right; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal *, .signal *::before, .signal *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <header>
        <div className="topbar">
          <div className="identity mono">
            <svg className="brand-star" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="m12 0 2.4 7.2L21 3l-4.2 6.6L24 12l-7.2 2.4L21 21l-6.6-4.2L12 24l-2.4-7.2L3 21l4.2-6.6L0 12l7.2-2.4L3 3l6.6 4.2Z"
              />
            </svg>
            <span>Independent print culture</span>
          </div>
          <div className="top-note mono">
            <span className="dot" />
            <span>One day. All ink.</span>
          </div>
        </div>
        <div className="masthead">
          <div className="mono">Oakland's independent risograph print fair</div>
          <h1>{title}</h1>
          <div className="masthead-bottom">
            <p className="tagline">Small presses. Big impressions.</p>
            <span className="edition">Edition No. 04 ↗</span>
          </div>
        </div>
      </header>

      <main>
        <div className="main-grid">
          <figure className="art-column" aria-label="Original fair poster">
            <div className="poster">
              <svg
                className="poster-art"
                viewBox="0 0 680 560"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-labelledby={`${id}-poster-title`}
              >
                <title id={`${id}-poster-title`}>
                  Stay out of register. Cobalt ink bursts through overlapping
                  cream orbits on a fluorescent red print.
                </title>
                <defs>
                  <pattern
                    id={`${id}-grain`}
                    width="7"
                    height="7"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="1" cy="2" r=".7" fill="#fff3d2" opacity=".23" />
                    <circle cx="5" cy="6" r=".5" fill="#25281f" opacity=".14" />
                  </pattern>
                </defs>
                <rect width="680" height="560" fill="#f3452c" />
                <g stroke="#f5f0df" strokeWidth="1" fill="none">
                  <path d="M22 34h44M44 12v44M614 526h44M636 504v44" />
                  <circle cx="636" cy="34" r="11" />
                  <path d="M620 34h32M636 18v32" />
                </g>
                <text
                  x="85"
                  y="38"
                  fill="#f5f0df"
                  fontFamily="Mono, monospace"
                  fontSize="10"
                  letterSpacing="1.5"
                >
                  TWO INKS / INFINITE POSSIBILITIES
                </text>
                <g
                  fill="#f5f0df"
                  fontFamily="Geist, Arial, sans-serif"
                  fontWeight="900"
                  letterSpacing="-6"
                >
                  <text x="27" y="141" fontSize="110">STAY OUT</text>
                  <text x="29" y="228" fontSize="91">OF REGISTER.</text>
                </g>
                <g className="orbit-motion">
                  <path
                    d="m340 151 21 83 57-65-20 84 80-30-57 64 87 11-81 31 72 50-86-10 42 77-72-50 2 87-42-77-39 78-2-87-70 53 39-78-86 14 70-54-81-28 85-14-59-62 82 27-24-83 60 63Z"
                    fill="#2547ca"
                  />
                </g>
                <g
                  className="registration-motion"
                  fill="none"
                  stroke="#8c341f"
                  strokeWidth="21"
                  opacity=".45"
                >
                  <ellipse cx="344" cy="345" rx="210" ry="77" transform="rotate(-35 344 345)" />
                  <ellipse cx="344" cy="345" rx="210" ry="77" transform="rotate(35 344 345)" />
                  <ellipse cx="344" cy="345" rx="185" ry="78" transform="rotate(90 344 345)" />
                </g>
                <g fill="none" stroke="#f5f0df" strokeWidth="14">
                  <ellipse cx="337" cy="339" rx="210" ry="77" transform="rotate(-35 337 339)" />
                  <ellipse cx="337" cy="339" rx="210" ry="77" transform="rotate(35 337 339)" />
                  <ellipse cx="337" cy="339" rx="185" ry="78" transform="rotate(90 337 339)" />
                </g>
                <circle cx="337" cy="339" r="28" fill="#f5f0df" />
                <circle cx="343" cy="339" r="12" fill="#f3452c" />
                <text
                  x="28"
                  y="537"
                  fill="#f5f0df"
                  fontFamily="Mono, monospace"
                  fontSize="9"
                  letterSpacing="1.1"
                >
                  A LITTLE MISALIGNMENT. A LOT OF FEELING.
                </text>
                <rect
                  width="680"
                  height="560"
                  fill={`url(#${id}-grain)`}
                  pointerEvents="none"
                />
              </svg>
            </div>
            <figcaption className="art-caption mono">
              <span>SP—004 / The happy accident</span>
              <span className="muted">Fluoro red + cobalt blue</span>
            </figcaption>
          </figure>

          <section className="booking" aria-labelledby={`${id}-booking`}>
            <div className="booking-top">
              <span className="mono">Your way in</span>
              <svg className="ticket" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                <path
                  d="m4 9 18-5 4 16-18 5-1.5-6a3 3 0 0 0-1.5-6Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path d="m18 6 4 15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
              </svg>
            </div>
            <h2 id={`${id}-booking`}>Meet you<br />at the print table.</h2>

            <div className="event">
              <p><strong>Saturday 14 June</strong><br />Pier 9, Oakland</p>
              <p className="hours">11–18<br />Come curious.</p>
            </div>

            <p className="pass-label mono" id={`${id}-passes`}>01 / Pick your pass</p>
            <div className="options" role="group" aria-labelledby={`${id}-passes`}>
              {(["Floor", "Studio"] as Pass[]).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`option${pass === choice ? " active" : ""}`}
                  aria-label={choice}
                  aria-pressed={pass === choice}
                  aria-describedby={`${id}-detail`}
                  onClick={() => setPass(choice)}
                >
                  <span className="option-top">
                    {choice}
                    <span className="radio" aria-hidden="true" />
                  </span>
                  <span className="option-price">${choice === "Floor" ? 18 : 45}</span>
                </button>
              ))}
            </div>
            <p className="detail" id={`${id}-detail`}>
              {pass === "Floor"
                ? "The whole fair. Browse independent presses, meet the makers, find your next favorite print."
                : "The whole fair, plus a hands-on risograph session. Make a print and take your experiment home."}
            </p>

            <div className="total">
              <span className="total-label">One pass. All yours.</span>
              <output className="price" aria-live="polite" aria-atomic="true" aria-label="Total">
                ${price}<small>USD</small>
              </output>
            </div>
            <button className="reserve" type="button" aria-label="Reserve pass" onClick={reserve}>
              <span>Reserve pass</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            <p
              className={`note${reservation ? " success" : ""}`}
              role="status"
              aria-atomic="true"
            >
              {reservation
                ? `✓ Reserved — ${reservation.pass} pass · $${reservation.pass === "Floor" ? 18 : 45}. ${reservation.saved ? "Saved on this device." : "Held for this session."}`
                : "No payment now. Reserve your spot on this device."}
            </p>
          </section>
        </div>

        <section className="bottom" aria-label="About the fair">
          <p className="statement">
            For the love of paper.<br />
            And the <em>beautiful imperfections.</em>
          </p>
          <p className="about">
            A day for ink-stained hands, fresh editions, and conversations across
            the table. Independent publishers, artists, and print people, all
            under one roof.
          </p>
        </section>
      </main>

      <footer className="footer mono">
        <span>Made of ink, paper &amp; people.</span>
        <span>Oakland, California · Est. 2022</span>
      </footer>
    </div>
  );
}