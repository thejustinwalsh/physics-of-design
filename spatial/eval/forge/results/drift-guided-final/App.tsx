import React, { useEffect, useId, useRef, useState } from "react";

const recordings = {
  Skerry: {
    duration: 523,
    location: "Outer Hebrides, Scotland",
    coordinates: "57°48′ N / 08°34′ W",
    description: "Wind finding its way through stone. A small tide returning.",
    time: "06:14 AM",
    date: "18 MAY 2024",
  },
  Fjord: {
    duration: 727,
    location: "Vestland, Norway",
    coordinates: "60°52′ N / 06°50′ E",
    description: "Still water beneath steep mountains. Rain somewhere in the distance.",
    time: "05:42 AM",
    date: "23 MAY 2024",
  },
};

type Recording = keyof typeof recordings;
type Notes = Record<Recording, string>;

const storageKey = "quiet-atlas-field-notes";
const formatTime = (value: number) =>
  `${Math.floor(value / 60).toString().padStart(2, "0")}:${Math.floor(value % 60)
    .toString()
    .padStart(2, "0")}`;

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState<Notes>({ Skerry: "", Fjord: "" });
  const [saved, setSaved] = useState<Recording | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [ready, setReady] = useState(false);
  const progressRef = useRef(0);
  const id = `atlas-${useId().replace(/:/g, "")}`;
  const recording = recordings[active];
  const fjord = active === "Fjord";

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
      setNotes({
        Skerry: typeof stored?.Skerry === "string" ? stored.Skerry : "",
        Fjord: typeof stored?.Fjord === "string" ? stored.Fjord : "",
      });
    } catch {
      // Listening and writing remain available when storage is unavailable.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const next = Math.min(
        recording.duration,
        progressRef.current + (now - previous) / 1000,
      );
      previous = now;
      progressRef.current = next;
      setProgress(next);
      if (next >= recording.duration) setPlaying(false);
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing, active, recording.duration]);

  function seek(value: number) {
    progressRef.current = value;
    setProgress(value);
  }

  function selectRecording(choice: Recording) {
    if (choice === active) return;
    setActive(choice);
    seek(0);
    setSaved(null);
    setSaveError(false);
  }

  function saveNote() {
    try {
      let stored: Partial<Notes> = {};
      try {
        stored = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
      } catch {
        stored = {};
      }
      const updated = {
        Skerry: typeof stored.Skerry === "string" ? stored.Skerry : "",
        Fjord: typeof stored.Fjord === "string" ? stored.Fjord : "",
        [active]: notes[active],
      };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setSaved(active);
      setSaveError(false);
    } catch {
      setSaved(null);
      setSaveError(true);
    }
  }

  return (
    <div className={`atlas ${fjord ? "is-fjord" : ""} ${playing ? "is-playing" : ""}`}>
      <style>{`
        body { margin: 0; }
        .atlas, .atlas * { box-sizing: border-box; }
        .atlas {
          --canvas: #f4f6fb;
          --text: #181a21;
          --muted: #6e717a;
          --action: #495371;
          --accent: #796a89;
          --line: #cdd1dc;
          --ease: linear(0,0.113,0.314,0.505,0.656,0.767,0.844,0.897,0.933,0.956,0.972,0.982,1);
          background: var(--canvas);
          color: var(--text);
          min-height: 100svh;
          padding: 0 clamp(24px, 4.45vw, 72px);
          font: 16px/1.6224 "Geist", "Geist Variable", sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .atlas button, .atlas input, .atlas textarea { font: inherit; }
        .atlas button { cursor: pointer; -webkit-tap-highlight-color: transparent; }
        .atlas button:focus-visible,
        .atlas textarea:focus-visible,
        .atlas input:focus-visible {
          outline: 3px solid #9788a8;
          outline-offset: 4px;
        }
        .atlas .shell { max-width: 1440px; margin-inline: auto; }
        .atlas .mono {
          font-family: "Mono", monospace;
          font-size: 10px;
          line-height: 1.6;
          letter-spacing: .11em;
          text-transform: uppercase;
        }
        .atlas .masthead {
          min-height: 88px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 1px solid #d5d8e1;
        }
        .atlas .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          letter-spacing: .01em;
        }
        .atlas .brand svg { flex: 0 0 28px; width: 28px; height: 28px; }
        .atlas .masthead > span { color: var(--muted); text-align: right; }
        .atlas .layout {
          display: grid;
          grid-template-columns: minmax(0, .91fr) minmax(0, 1.09fr);
          grid-template-rows: auto auto 1fr;
          grid-template-areas: "intro art" "player art" "note art";
          column-gap: clamp(32px, 5.55vw, 80px);
          padding-block: 40px 32px;
          align-items: start;
        }
        .atlas .intro { grid-area: intro; min-width: 0; padding-top: 10px; }
        .atlas .eyebrow {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--action);
        }
        .atlas .eyebrow::before {
          content: "";
          flex: 0 0 23px;
          height: 1px;
          background: var(--accent);
        }
        .atlas h1 {
          font-family: "Geist", "Geist Variable", sans-serif;
          font-size: 79px;
          font-weight: 480;
          line-height: 1.105;
          letter-spacing: .0034em;
          margin: 25px 0 20px;
          overflow-wrap: anywhere;
        }
        .atlas .intro p { margin: 0; max-width: 56ch; color: var(--muted); }
        .atlas .intro em {
          color: var(--text);
          font-family: "News", "News Variable", Georgia, serif;
          font-size: 20px;
          font-weight: 400;
        }
        .atlas .player { grid-area: player; min-width: 0; margin-top: 30px; }
        .atlas .section-label { color: var(--muted); margin: 0 0 11px; }
        .atlas .recording-list { border-top: 1px solid var(--line); }
        .atlas .recording {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          min-height: 60px;
          padding: 10px 12px;
          border: 0;
          border-bottom: 1px solid var(--line);
          background: transparent;
          color: var(--muted);
          text-align: left;
          transition: background 477ms var(--ease), color 477ms var(--ease);
        }
        .atlas .recording:hover { background: #eceef5; color: var(--text); }
        .atlas .recording.selected { background: #e7eaf2; color: var(--text); }
        .atlas .recording-name { display: flex; align-items: center; gap: 15px; font-size: 19px; }
        .atlas .track-number { color: var(--muted); font-size: 10px; letter-spacing: 0; }
        .atlas .recording-end { display: flex; align-items: center; gap: 18px; }
        .atlas .duration { font: 12px/1.5 "Mono", monospace; }
        .atlas .selection-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent);
          opacity: 0;
          transform: scale(.4);
          transition: opacity 477ms var(--ease), transform 477ms var(--ease);
        }
        .atlas .selected .selection-dot { opacity: 1; transform: scale(1); }
        .atlas .transport { display: flex; align-items: center; gap: 18px; margin-top: 20px; }
        .atlas .play-button {
          display: grid;
          place-items: center;
          width: 56px;
          height: 56px;
          flex: 0 0 56px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: var(--action);
          color: #fff;
          transition: background 477ms var(--ease), transform 477ms var(--ease);
        }
        .atlas .play-button:hover { background: #313b57; transform: scale(1.04); }
        .atlas .play-button:active { transform: scale(.96); }
        .atlas .play-button svg { width: 19px; height: 19px; }
        .atlas .seek { flex: 1; min-width: 0; }
        .atlas .seek input {
          display: block;
          appearance: none;
          -webkit-appearance: none;
          width: 100%;
          height: 44px;
          margin: -8px 0 -7px;
          background: transparent;
          cursor: pointer;
        }
        .atlas .seek input::-webkit-slider-runnable-track {
          height: 2px;
          background: linear-gradient(to right, var(--action) var(--progress), var(--line) var(--progress));
        }
        .atlas .seek input::-moz-range-track { height: 2px; background: var(--line); }
        .atlas .seek input::-moz-range-progress { height: 2px; background: var(--action); }
        .atlas .seek input::-webkit-slider-thumb {
          appearance: none;
          -webkit-appearance: none;
          width: 10px;
          height: 10px;
          margin-top: -4px;
          border: 0;
          border-radius: 50%;
          background: var(--action);
        }
        .atlas .seek input::-moz-range-thumb {
          width: 10px;
          height: 10px;
          border: 0;
          border-radius: 50%;
          background: var(--action);
        }
        .atlas .time-row { display: flex; justify-content: space-between; color: var(--muted); letter-spacing: 0; }
        .atlas .simulation { margin: 8px 0 0 74px; font-size: 10px; color: var(--muted); }
        .atlas .notebook { grid-area: note; min-width: 0; margin-top: 28px; }
        .atlas .note-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
        .atlas .note-heading label { color: var(--action); }
        .atlas .note-heading span {
          font: italic 15px/1.6 "News", "News Variable", Georgia, serif;
          color: var(--muted);
        }
        .atlas textarea {
          display: block;
          width: 100%;
          min-height: 80px;
          padding: 11px 14px;
          resize: vertical;
          border: 1px solid #cdd2df;
          border-radius: 3px;
          background: #fefeffa6;
          color: var(--text);
          font-size: 14px;
          line-height: 1.7;
        }
        .atlas textarea::placeholder { color: #747987; opacity: 1; }
        .atlas .note-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 10px; }
        .atlas .save-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          flex-shrink: 0;
          min-width: 132px;
          min-height: 44px;
          padding: 9px 12px;
          border: 1px solid #b9c0d1;
          border-radius: 3px;
          background: transparent;
          color: var(--action);
          font-size: 12px;
          transition: background 477ms var(--ease);
        }
        .atlas .save-button:hover { background: #e7eaf2; }
        .atlas .save-button:disabled { opacity: .5; cursor: wait; }
        .atlas .save-status { color: var(--action); font-size: 11px; text-align: right; overflow-wrap: anywhere; }
        .atlas .landscape {
          grid-area: art;
          align-self: stretch;
          position: relative;
          min-width: 0;
          min-height: 690px;
          margin: 0;
          border-radius: 3px;
          background: #dcdfea;
          isolation: isolate;
          overflow: hidden;
        }
        .atlas .landscape > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
        .atlas .art-top {
          position: absolute;
          inset: 25px 26px auto;
          display: flex;
          justify-content: space-between;
          gap: 16px;
          color: #49516a;
        }
        .atlas .art-top .mono { font-size: 9px; }
        .atlas .compass { display: grid; justify-items: center; gap: 7px; width: 20px; }
        .atlas .compass svg { width: 12px; height: 29px; }
        .atlas .art-bottom { position: absolute; inset: auto 28px 25px; color: #f7f6fb; }
        .atlas .art-index { display: flex; align-items: center; gap: 10px; color: #e5e6ef; }
        .atlas .art-index::before { content: ""; width: 23px; height: 1px; background: currentColor; }
        .atlas .art-title {
          font: italic 46px/1.24 "News", "News Variable", Georgia, serif;
          letter-spacing: -.045em;
          margin: 7px 0 9px;
        }
        .atlas .art-description { max-width: 31ch; margin: 0; font-size: 12px; line-height: 1.8; }
        .atlas .art-meta {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 8px 16px;
          margin-top: 24px;
          padding-top: 14px;
          border-top: 1px solid #ffffff40;
        }
        .atlas .art-meta .mono { font-size: 8px; letter-spacing: .06em; }
        .atlas .islands {
          transform-origin: 50% 56%;
          transition: transform 477ms var(--ease);
        }
        .atlas.is-fjord .islands { transform: translate(-15px, 12px) scale(1.06); }
        .atlas .fjord-ridges { opacity: 0; transition: opacity 477ms var(--ease); }
        .atlas.is-fjord .fjord-ridges { opacity: 1; }
        .atlas .sun { transition: transform 477ms var(--ease), opacity 477ms var(--ease); }
        .atlas.is-fjord .sun { transform: translate(-38px, -20px); opacity: .55; }
        .atlas .water-lines { animation: atlas-tide 11s ease-in-out infinite alternate; }
        .atlas .birds { animation: atlas-drift 16s ease-in-out infinite alternate; }
        @keyframes atlas-tide { from { transform: translateX(-5px); opacity: .28; } to { transform: translateX(8px); opacity: .48; } }
        @keyframes atlas-drift { from { transform: translate(0, 0); } to { transform: translate(12px, -3px); } }
        .atlas .footer {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding: 15px 0 20px;
          border-top: 1px solid #d5d8e1;
          color: var(--muted);
        }
        .atlas .footer .mono { font-size: 9px; letter-spacing: .06em; }
        .atlas .footer em { font: italic 14px/1.6 "News", "News Variable", Georgia, serif; }
        @media (min-width: 1100px) {
          .atlas .layout { min-height: calc(100svh - 150px); }
        }
        @media (min-width: 701px) and (max-width: 1000px) {
          .atlas { padding-inline: 24px; }
          .atlas .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; }
          .atlas .landscape { min-height: 780px; }
          .atlas .note-heading span { display: none; }
          .atlas .art-top { left: 18px; right: 18px; }
          .atlas .art-bottom { left: 20px; right: 20px; }
          .atlas .masthead > span { font-size: 9px; }
        }
        @media (max-width: 700px) {
          .atlas { padding-inline: 16px; }
          .atlas .masthead { min-height: 68px; gap: 16px; }
          .atlas .brand { gap: 8px; font-size: 12px; max-width: 175px; line-height: 1.55; }
          .atlas .brand svg { width: 23px; height: 23px; flex-basis: 23px; }
          .atlas .masthead > span { max-width: 144px; font-size: 8px; letter-spacing: .07em; text-align: left; }
          .atlas .layout {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: repeat(4, auto);
            grid-template-areas: "intro" "art" "player" "note";
            gap: 0;
            padding-block: 22px 26px;
          }
          .atlas .intro { padding-top: 0; }
          .atlas .eyebrow { font-size: 9px; gap: 12px; }
          .atlas h1 { font-size: 50px; letter-spacing: .0113em; margin: 16px 0 10px; }
          .atlas .intro p { font-size: 14px; line-height: 1.6; }
          .atlas .intro em { font-size: 18px; }
          .atlas .landscape { min-height: 0; height: 178px; margin-top: 20px; }
          .atlas .art-top { inset: 13px 16px auto; }
          .atlas .art-top .mono { font-size: 8px; }
          .atlas .compass { gap: 2px; }
          .atlas .compass svg { height: 21px; }
          .atlas .art-bottom { inset: auto 17px 12px; }
          .atlas .art-index { font-size: 8px; line-height: 1.5; }
          .atlas .art-title { font-size: 30px; margin: 2px 0 3px; }
          .atlas .art-description { font-size: 10px; line-height: 1.5; max-width: 36ch; }
          .atlas .art-meta { display: none; }
          .atlas .player { margin-top: 20px; }
          .atlas .section-label { font-size: 9px; margin-bottom: 9px; }
          .atlas .recording { min-height: 48px; padding-block: 7px; }
          .atlas .recording-name { font-size: 18px; }
          .atlas .transport { margin-top: 12px; gap: 14px; }
          .atlas .play-button { width: 48px; height: 48px; flex-basis: 48px; }
          .atlas .simulation { margin: 5px 0 0 62px; font-size: 9px; }
          .atlas .notebook { margin-top: 22px; }
          .atlas .note-heading { margin-bottom: 8px; }
          .atlas .note-heading span { font-size: 13px; }
          .atlas textarea { min-height: 70px; padding: 10px 12px; font-size: 13px; }
          .atlas .footer { padding-block: 14px 20px; }
          .atlas .footer .mono { max-width: 22ch; font-size: 8px; }
          .atlas .footer em { max-width: 19ch; font-size: 12px; text-align: right; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="shell">
        <header className="masthead">
          <div className="brand">
            <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="12" stroke="#796a89" strokeWidth=".8" />
              <ellipse cx="14" cy="14" rx="5" ry="12" stroke="#796a89" strokeWidth=".8" />
              <path d="M2 14h24M4 8.5h20M4 19.5h20" stroke="#796a89" strokeWidth=".8" />
            </svg>
            <span>A collection of elsewhere</span>
          </div>
          <span className="mono">Independent field recordings</span>
        </header>

        <main className="layout">
          <section className="intro" aria-labelledby={`${id}-title`}>
            <div className="eyebrow mono">Volume 04 · North Atlantic</div>
            <h1 id={`${id}-title`}>{title}</h1>
            <p>
              A little further from the everyday.<br />
              <em>Listen to a place, for a while.</em>
            </p>
          </section>

          <figure className="landscape" aria-label={`${active}: ${recording.location}`}>
            <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id={`${id}-sky`} x2=".8" y2="1">
                  <stop stopColor="#e6e6ef" />
                  <stop offset=".65" stopColor="#d7d9e7" />
                  <stop offset="1" stopColor="#b3bacd" />
                </linearGradient>
                <linearGradient id={`${id}-sea`} x2=".25" y2="1">
                  <stop stopColor="#afb9cd" />
                  <stop offset=".45" stopColor="#8797b0" />
                  <stop offset="1" stopColor="#4d607b" />
                </linearGradient>
                <linearGradient id={`${id}-rock`} x2=".7" y2="1">
                  <stop stopColor="#858299" />
                  <stop offset="1" stopColor="#43526b" />
                </linearGradient>
                <linearGradient id={`${id}-shade`} x2="0" y2="1">
                  <stop offset=".38" stopColor="#26364d" stopOpacity="0" />
                  <stop offset="1" stopColor="#26364d" stopOpacity=".77" />
                </linearGradient>
                <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope=".065" />
                  </feComponentTransfer>
                  <feBlend in="SourceGraphic" mode="multiply" />
                </filter>
              </defs>

              <g filter={`url(#${id}-grain)`}>
                <path fill={`url(#${id}-sky)`} d="M0 0h600v800H0z" />
                <circle className="sun" cx="415" cy="205" r="43" fill="#f5f1ed" opacity=".65" />
                <path d="M0 327Q145 318 300 329T600 322V800H0Z" fill={`url(#${id}-sea)`} />

                <g className="islands">
                  <path d="M-30 355 32 331 77 333 111 306 158 311 194 294 230 315 278 320 311 343 370 345 414 363Z" fill="#9498ae" />
                  <path d="M330 356 380 327 417 322 457 296 489 311 521 304 558 322 630 330 630 378Z" fill="#a2a5b8" />
                  <g className="fjord-ridges">
                    <path d="M-40 369-5 137 47 174 94 245 137 267 178 334 244 373Z" fill="#858ba3" />
                    <path d="m625 124-80 40-46 104-34 18-54 76 214 18Z" fill="#7b849e" />
                    <path d="m625 124-80 40-46 104 31-18 26-58 16-11Z" fill="#c1bfce" opacity=".6" />
                    <path d="m-5 137 52 37 47 71-56-50-24 38Z" fill="#c2bfce" opacity=".45" />
                  </g>

                  <path d="M-28 418 38 387 74 390 108 368 152 374 187 354 214 370 249 374 276 399 329 414 366 441 303 454 197 449 97 460-28 454Z" fill={`url(#${id}-rock)`} />
                  <path d="m-10 415 80-16 41-18 40 6 35-19 30 16 31 4 28 23-53-10-49 9-39-6-43 17Z" fill="#aaa7b7" opacity=".68" />
                  <path d="m54 426 69-14 52 8 51-13 54 20 50 5-61 7-79-6-72 7Z" fill="#52617b" />
                  <path d="m116 391 16 16 23 2m32-36 10 24 30 4m-64 19 12 19m73-30 15 21" fill="none" stroke="#d3cbd4" opacity=".4" />
                  <path d="M402 406 432 398 456 381 479 385 498 374 527 389 553 387 608 414 622 446 517 434 445 440 375 429Z" fill="#78829b" />
                  <path d="m427 410 29-18 24 6 18-15 29 16 25-2 30 15-44-4-38 10-38-5Z" fill="#b5b0c0" opacity=".65" />

                  <g className="water-lines" fill="none" stroke="#e8e6ed" strokeWidth="1">
                    <path d="M331 378h67m-122 7h40m40 78h106m-167 10h80m-220 8h117m139 15h140M24 493h59m179 20h85m-153 16h49m143 12h150M43 552h132m49 15h98m-16 25h116m-249 6h69m222 19h96M56 632h111m68 16h89m-12 27h155" />
                    <path d="m11 466 68-2 34 2m191-17 58 2 41-1m-18 64 43-2 38 2m-321 75 63-2 54 2m178 60 78-2 40 2" />
                  </g>

                  <path d="M-35 644 11 617 39 622 72 601 107 606 133 584 159 592 192 577 223 599 257 606 282 640 323 655 359 694 424 719 459 800H-35Z" fill={`url(#${id}-rock)`} />
                  <path d="m-7 645 45-13 34-17 36 4 30-21 24 7 29-14 31 21 28 5 24 28-48-16-33 9-40-14-40 16-48-3Z" fill="#a09bac" opacity=".65" />
                  <path d="m1 685 65-20 50 8 46-22 47 9 43-12 37 21 31 9-56-5-47 9-45-12-51 21-55-4Z" fill="#8a8ba0" opacity=".48" />
                  <path d="m134 604 8 20 25 15-6 23m32-66 9 28 29 11m-164-5 19 22-9 22m160-51 12 16 34 11m-143 5 9 25 40 10-3 30" fill="none" stroke="#ccc0ce" strokeWidth="1.2" opacity=".35" />
                  <path d="m393 659 29-11 23 6 24-15 35 8 26-12 33 16 48 8v141H434l-26-59-52-27Z" fill="#4b617d" opacity=".85" />
                  <path d="m421 663 25 3 23-14 32 9 29-12 32 15 36 4" fill="none" stroke="#b5b7c5" strokeWidth="2" opacity=".4" />
                </g>

                <path fill={`url(#${id}-shade)`} d="M0 0h600v800H0z" />
              </g>
              <path className="birds" d="m280 254 5-2 5 2m14-9 4-2 4 2" fill="none" stroke="#737b93" strokeWidth="1" opacity=".65" />
            </svg>

            <div className="art-top" aria-hidden="true">
              <span className="mono">{recording.coordinates}</span>
              <div className="compass">
                <span className="mono">N</span>
                <svg viewBox="0 0 12 29" fill="none">
                  <path d="M6 29V2M2 6l4-4 4 4" stroke="currentColor" strokeWidth=".8" />
                </svg>
              </div>
            </div>
            <figcaption className="art-bottom">
              <div className="art-index mono">Plate {fjord ? "02" : "01"} / North Atlantic</div>
              <div className="art-title">{active}</div>
              <p className="art-description">{recording.description}</p>
              <div className="art-meta">
                <span className="mono">{recording.location}</span>
                <span className="mono">{recording.time} · {recording.date}</span>
              </div>
            </figcaption>
          </figure>

          <section className="player" aria-label="Recording player">
            <p className="section-label mono">Choose your listening place</p>
            <div className="recording-list">
              {(Object.keys(recordings) as Recording[]).map((choice, index) => (
                <button
                  type="button"
                  key={choice}
                  className={`recording ${active === choice ? "selected" : ""}`}
                  aria-label={choice}
                  aria-pressed={active === choice}
                  onClick={() => selectRecording(choice)}
                >
                  <span className="recording-name">
                    <span className="track-number mono" aria-hidden="true">0{index + 1}</span>
                    {choice}
                  </span>
                  <span className="recording-end" aria-hidden="true">
                    <span className="duration">{formatTime(recordings[choice].duration)}</span>
                    <span className="selection-dot" />
                  </span>
                </button>
              ))}
            </div>

            <div className="transport">
              <button
                type="button"
                className="play-button"
                aria-label={playing ? "Pause" : "Play"}
                aria-pressed={playing}
                onClick={() => {
                  if (progressRef.current >= recording.duration) seek(0);
                  setPlaying((value) => !value);
                }}
              >
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d={playing ? "M5 3h3v14H5zm7 0h3v14h-3z" : "m6 3 11 7-11 7z"} />
                </svg>
              </button>
              <div className="seek">
                <input
                  type="range"
                  min={0}
                  max={recording.duration}
                  step={1}
                  value={Math.floor(progress)}
                  aria-label="Recording progress"
                  aria-valuetext={`${formatTime(progress)} of ${formatTime(recording.duration)}`}
                  style={{ "--progress": `${(progress / recording.duration) * 100}%` } as React.CSSProperties}
                  onChange={(event) => seek(Number(event.target.value))}
                />
                <div className="time-row mono" aria-hidden="true">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(recording.duration)}</span>
                </div>
              </div>
            </div>
            <p className="simulation">A quiet preview · simulated playback, no audio</p>
          </section>

          <section className="notebook" aria-label="Your field notebook">
            <div className="note-heading">
              <label className="mono" htmlFor={`${id}-note`}>Your field note</label>
              <span>What stays with you?</span>
            </div>
            <textarea
              id={`${id}-note`}
              value={notes[active]}
              placeholder={`A thought from ${active}…`}
              rows={2}
              onChange={(event) => {
                const value = event.target.value;
                setNotes((current) => ({ ...current, [active]: value }));
                setSaved(null);
                setSaveError(false);
              }}
            />
            <div className="note-actions">
              <button
                type="button"
                className="save-button"
                aria-label="Save field note"
                disabled={!ready}
                onClick={saveNote}
              >
                <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
                  <path d="M3 1h8v13l-4-3-4 3V1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
                Save field note
              </button>
              <span className="save-status" role="status" aria-live="polite" aria-atomic="true">
                {saveError
                  ? "Couldn’t save on this device."
                  : saved
                    ? `Saved · ${saved}`
                    : "Keep on this device"}
              </span>
            </div>
          </section>
        </main>

        <footer className="footer">
          <span className="mono">Collected slowly. Listen closely.</span>
          <em>There is a whole world in the quiet.</em>
        </footer>
      </div>
    </div>
  );
}