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
type SavedNotes = Partial<Record<Recording, string>>;

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<SavedNotes>({});
  const [savedChoice, setSavedChoice] = useState<Recording | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const id = useId().replace(/:/g, "");
  const recording = recordings[active];
  const fjord = active === "Fjord";

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("quiet-atlas-field-notes") || "{}");
      const valid: SavedNotes = {};
      for (const key of ["Skerry", "Fjord"] as Recording[]) {
        if (typeof stored?.[key] === "string") valid[key] = stored[key];
      }
      setNotes(valid);
      setNote(valid.Skerry || "");
    } catch {
      // A fresh notebook is usable even when previous storage is unavailable.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(value + 0.25, recording.duration));
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing, recording.duration]);

  useEffect(() => {
    if (progress >= recording.duration) setPlaying(false);
  }, [progress, recording.duration]);

  function selectRecording(choice: Recording) {
    if (choice === active) return;
    setActive(choice);
    setProgress(0);
    setNote(notes[choice] || "");
    setSavedChoice(null);
    setSaveError(false);
  }

  function saveNote() {
    const updated = { ...notes, [active]: note };
    try {
      localStorage.setItem("quiet-atlas-field-notes", JSON.stringify(updated));
      setNotes(updated);
      setSavedChoice(active);
      setSaveError(false);
    } catch {
      setSavedChoice(null);
      setSaveError(true);
    }
  }

  return (
    <div className="atlas">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button, textarea, input { font: inherit; }
        button { -webkit-tap-highlight-color: transparent; }
        .atlas {
          --canvas: #f4f6fb;
          --surface: #fefeff;
          --text: #181a21;
          --muted: #6e717a;
          --border: #8a8c91;
          --action: #495371;
          --accent: #796a89;
          --ease: linear(0,0.113,0.314,0.505,0.656,0.767,0.844,0.897,0.933,0.956,0.972,0.982,1);
          min-height: 100svh;
          background: var(--canvas);
          color: var(--text);
          font-family: "Geist", "Geist Variable", sans-serif;
          font-size: 16px;
          line-height: 1.6224;
          padding: 0 48px;
          overflow-wrap: break-word;
        }
        .shell { max-width: 1440px; margin: 0 auto; }
        .masthead {
          min-height: 99px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #d5d8e1;
        }
        .brand { display: flex; align-items: center; gap: 12px; font-size: 13px; letter-spacing: .02em; }
        .brand svg { width: 28px; height: 28px; }
        .mono { font-family: "Mono", "Geist Mono", monospace; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
        .masthead > .mono { color: var(--muted); }
        .layout {
          display: grid;
          grid-template-columns: minmax(0, .91fr) minmax(0, 1.09fr);
          grid-template-rows: auto auto 1fr;
          grid-template-areas: "intro art" "player art" "note art";
          gap: 0 64px;
          padding: 40px 0;
        }
        .intro { grid-area: intro; padding: 13px 0 0; }
        .eyebrow { display: flex; align-items: center; gap: 12px; color: var(--action); }
        .eyebrow::before { content: ""; width: 23px; height: 1px; background: var(--accent); }
        h1 {
          font-size: 79px;
          line-height: 1.105;
          letter-spacing: .0034em;
          font-weight: 480;
          margin: 25px 0 19px;
          max-width: 100%;
          overflow-wrap: anywhere;
        }
        .intro p { max-width: 35ch; color: var(--muted); margin: 0; }
        .intro em { font-family: "News", "News Variable", Georgia, serif; font-weight: 400; color: var(--text); font-size: 20px; }
        .player { grid-area: player; margin-top: 32px; min-width: 0; }
        .section-label { color: var(--muted); margin: 0 0 12px; }
        .recording-list { border-top: 1px solid #c9cdd8; }
        .recording {
          border: 0;
          border-bottom: 1px solid #c9cdd8;
          width: 100%;
          min-height: 65px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 0 12px;
          background: transparent;
          color: var(--muted);
          cursor: pointer;
          text-align: left;
          transition: background 477ms var(--ease), color 477ms var(--ease);
        }
        .recording:hover { background: #e9ecf4; color: var(--text); }
        .recording.selected { background: #e7eaf2; color: var(--text); }
        .recording-name { display: flex; align-items: center; gap: 15px; font-size: 19px; }
        .track-number { font-size: 10px; color: var(--muted); letter-spacing: .02em; }
        .recording-end { display: flex; align-items: center; gap: 18px; }
        .duration { font-family: "Mono", "Geist Mono", monospace; font-size: 12px; letter-spacing: .02em; }
        .selection-dot { width: 7px; height: 7px; border-radius: 50%; background: transparent; }
        .selected .selection-dot { background: var(--accent); }
        .transport { display: flex; align-items: center; gap: 18px; margin-top: 24px; }
        .play-button {
          display: grid; place-items: center;
          width: 56px; height: 56px; flex: 0 0 56px;
          border-radius: 50%; border: 0; background: var(--action); color: white;
          cursor: pointer; transition: background 477ms var(--ease), transform 477ms var(--ease);
        }
        .play-button:hover { background: #313b57; transform: scale(1.045); }
        .play-button svg { width: 19px; height: 19px; }
        .seek { flex: 1; min-width: 0; }
        .seek input {
          display: block; width: 100%; height: 44px; margin: -10px 0 -6px;
          appearance: none; -webkit-appearance: none; background: transparent; cursor: pointer;
        }
        .seek input::-webkit-slider-runnable-track {
          height: 2px;
          background: linear-gradient(to right, var(--action) var(--progress), #cdd1dc var(--progress));
        }
        .seek input::-moz-range-track { height: 2px; background: #cdd1dc; }
        .seek input::-moz-range-progress { height: 2px; background: var(--action); }
        .seek input::-webkit-slider-thumb {
          appearance: none; -webkit-appearance: none;
          width: 10px; height: 10px; border: 0; border-radius: 50%; background: var(--action); margin-top: -4px;
        }
        .seek input::-moz-range-thumb { width: 10px; height: 10px; border: 0; border-radius: 50%; background: var(--action); }
        .time-row { display: flex; justify-content: space-between; color: var(--muted); font-size: 10px; letter-spacing: .02em; }
        .simulation { margin: 11px 0 0 74px; color: var(--muted); font-size: 10px; letter-spacing: .03em; }
        .notebook { grid-area: note; margin-top: 31px; min-width: 0; }
        .note-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 10px; }
        .note-heading label { color: var(--action); }
        .note-heading span { font-family: "News", "News Variable", Georgia, serif; font-size: 15px; font-style: italic; color: var(--muted); }
        .notebook textarea {
          width: 100%; min-height: 81px; resize: vertical;
          display: block; border: 1px solid #d0d4df; border-radius: 3px;
          background: #fefeff80; padding: 12px 14px; color: var(--text);
          font-size: 14px; line-height: 1.7;
        }
        .notebook textarea::placeholder { color: #777b87; }
        .note-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; }
        .save-button {
          display: flex; gap: 9px; align-items: center; justify-content: center;
          min-height: 44px; padding: 9px 13px; border: 1px solid #b9becd; border-radius: 3px;
          background: transparent; color: var(--action); cursor: pointer;
          font-size: 12px; transition: background 477ms var(--ease);
        }
        .save-button:hover { background: #e7eaf2; }
        .save-button:disabled { opacity: .5; cursor: wait; }
        .save-status { color: var(--action); font-size: 11px; text-align: right; }
        button:focus-visible, textarea:focus-visible, input:focus-visible {
          outline: 3px solid #9788a8; outline-offset: 4px;
        }
        .landscape {
          grid-area: art; position: relative; min-width: 0; min-height: 740px;
          background: #e2e4ef; overflow: hidden; border-radius: 3px;
          isolation: isolate;
        }
        .landscape > svg { position: absolute; width: 100%; height: 100%; inset: 0; }
        .art-top {
          position: absolute; z-index: 2; top: 25px; left: 26px; right: 26px;
          display: flex; align-items: flex-start; justify-content: space-between; gap: 15px;
          color: #50576d;
        }
        .art-top .mono { font-size: 9px; letter-spacing: .09em; }
        .compass { width: 24px; display: grid; justify-items: center; gap: 7px; }
        .compass span { font-size: 9px; }
        .compass i { display: block; width: 1px; height: 27px; background: #74798d; position: relative; }
        .compass i::before { content: ""; width: 5px; height: 5px; border-top: 1px solid #74798d; border-left: 1px solid #74798d; position: absolute; top: 0; left: -2px; transform: rotate(45deg); }
        .art-bottom { position: absolute; z-index: 2; bottom: 27px; left: 28px; right: 28px; color: #f5f6fa; }
        .art-index { display: flex; align-items: center; gap: 10px; opacity: .75; }
        .art-index::before { content: ""; width: 24px; height: 1px; background: currentColor; }
        .art-title { font-family: "News", "News Variable", Georgia, serif; font-style: italic; font-size: 45px; line-height: 1.15; margin: 12px 0 8px; font-weight: 400; }
        .art-description { max-width: 29ch; font-size: 12px; line-height: 1.8; opacity: .84; margin: 0; }
        .art-meta { border-top: 1px solid #ffffff38; margin-top: 24px; padding-top: 15px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
        .art-meta .mono { font-size: 8px; letter-spacing: .08em; }
        .scene-shift { transform-origin: 50% 55%; transition: transform 477ms var(--ease); }
        .is-fjord .scene-shift { transform: translate(-22px, 10px) scale(1.08); }
        .fjord-ridge { opacity: 0; transition: opacity 477ms var(--ease); }
        .is-fjord .fjord-ridge { opacity: 1; }
        .water-lines { animation: tide 12s ease-in-out infinite alternate; animation-play-state: paused; }
        .is-playing .water-lines { animation-play-state: running; }
        @keyframes tide { from { transform: translateX(-4px); } to { transform: translateX(9px); } }
        .footer { display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid #d5d8e1; padding: 19px 0 24px; color: var(--muted); }
        .footer .mono { font-size: 9px; letter-spacing: .06em; }
        .footer em { font-family: "News", "News Variable", Georgia, serif; font-size: 14px; }
        @media (min-width: 1440px) {
          .atlas { padding: 0 64px; }
          .layout { gap: 0 80px; padding: 40px 0; }
          .intro { padding-top: 27px; }
          .landscape { min-height: 780px; }
        }
        @media (max-width: 1000px) and (min-width: 701px) {
          .atlas { padding: 0 24px; }
          .layout { gap: 0 24px; grid-template-columns: minmax(0,1fr) minmax(0,1fr); }
          h1 { font-size: 79px; }
          .art-top { left: 18px; right: 18px; }
          .art-bottom { left: 20px; right: 20px; }
          .note-heading span { display: none; }
          .landscape { min-height: 830px; }
        }
        @media (max-width: 700px) {
          .atlas { padding: 0 16px; }
          .masthead { min-height: 75px; }
          .brand { font-size: 12px; gap: 8px; }
          .brand svg { width: 24px; height: 24px; }
          .masthead > .mono { font-size: 8px; letter-spacing: .07em; }
          .layout { grid-template-columns: minmax(0,1fr); grid-template-rows: auto auto auto auto; grid-template-areas: "intro" "art" "player" "note"; gap: 0; padding: 27px 0 30px; }
          .intro { padding: 0; }
          .eyebrow { font-size: 9px; }
          h1 { font-size: 50px; letter-spacing: .0113em; margin: 18px 0 12px; }
          .intro p { font-size: 14px; max-width: 38ch; }
          .intro em { font-size: 18px; }
          .landscape { min-height: 0; height: 260px; margin-top: 24px; }
          .landscape > svg { height: 155%; top: -25%; }
          .art-top { top: 15px; left: 17px; right: 17px; }
          .art-top .mono { font-size: 8px; }
          .compass { gap: 3px; }
          .compass i { height: 18px; }
          .art-bottom { left: 18px; right: 18px; bottom: 16px; }
          .art-index { font-size: 8px; }
          .art-title { font-size: 31px; margin: 5px 0; }
          .art-description { max-width: 31ch; font-size: 10px; line-height: 1.6; }
          .art-meta { display: none; }
          .player { margin-top: 25px; }
          .recording { min-height: 59px; }
          .notebook { margin-top: 27px; }
          .footer { align-items: center; }
          .footer .mono { max-width: 22ch; font-size: 8px; }
          .footer em { font-size: 12px; text-align: right; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after { animation: none !important; transition: none !important; }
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

          <figure className={`landscape ${fjord ? "is-fjord" : ""} ${playing ? "is-playing" : ""}`} style={{ marginLeft: 0, marginRight: 0, marginBottom: 0 }} aria-label={`Illustrated North Atlantic landscape: ${recording.location}`}>
            <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label={fjord ? "Tall violet mountains open onto a quiet silver fjord." : "Layered rock islands rise from a pale, rippling Atlantic sea."}>
              <defs>
                <linearGradient id={`${id}-sky`} x1="0" y1="0" x2=".8" y2="1">
                  <stop stopColor="#e4e6f0" />
                  <stop offset=".53" stopColor="#dddde9" />
                  <stop offset="1" stopColor="#b8b9cd" />
                </linearGradient>
                <linearGradient id={`${id}-sea`} x1="0" y1="0" x2=".3" y2="1">
                  <stop stopColor="#b9c0d2" />
                  <stop offset=".45" stopColor="#909db5" />
                  <stop offset="1" stopColor="#5d708c" />
                </linearGradient>
                <linearGradient id={`${id}-rock`} x1="0" y1="0" x2=".8" y2="1">
                  <stop stopColor="#7b7c94" />
                  <stop offset=".48" stopColor="#656b82" />
                  <stop offset="1" stopColor="#414f68" />
                </linearGradient>
                <linearGradient id={`${id}-foreground`} x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#62647b" />
                  <stop offset="1" stopColor="#323f57" />
                </linearGradient>
                <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset=".5" stopColor="#26364d" stopOpacity="0" />
                  <stop offset="1" stopColor="#26364d" stopOpacity=".64" />
                </linearGradient>
                <filter id={`${id}-grain`}>
                  <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer><feFuncA type="linear" slope=".12" /></feComponentTransfer>
                  <feBlend in="SourceGraphic" mode="multiply" />
                </filter>
              </defs>
              <g filter={`url(#${id}-grain)`}>
                <path fill={`url(#${id}-sky)`} d="M0 0h600v800H0z" />
                <circle cx="407" cy="200" r="43" fill="#f2f0ee" opacity=".6" />
                <path d="M0 327 Q103 317 218 328 T600 321 V800 H0Z" fill={`url(#${id}-sea)`} />
                <g className="scene-shift">
                  <path d="M-30 355 32 331 77 333 111 306 158 311 194 294 230 315 278 320 311 343 370 345 414 363Z" fill="#9296ad" />
                  <path d="M330 356 380 327 417 322 457 296 489 311 521 304 558 322 630 330 630 378Z" fill="#a1a3b7" />
                  <g className="fjord-ridge">
                    <path d="M-40 358-5 154 47 174 94 245 137 267 178 334 244 367Z" fill="#898ca5" />
                    <path d="m600 131-55 33-46 104-34 18-54 76 214 18Z" fill="#81879f" />
                    <path d="m600 131-55 33-46 104 31-18 26-58 16-11Z" fill="#b3b2c5" opacity=".65" />
                    <path d="m-5 154 52 20 47 71-56-50-24 38Z" fill="#b7b5c7" opacity=".5" />
                  </g>
                  <path d="M-28 418 38 387 74 390 108 368 152 374 187 354 214 370 249 374 276 399 329 414 366 441 303 454 197 449 97 460-125 454Z" fill={`url(#${id}-rock)`} />
                  <path d="m-10 415 80-16 41-18 40 6 35-19 30 16 31 4 28 23-53-10-49 9-39-6-43 17Z" fill="#a2a0af" opacity=".65" />
                  <path d="m54 426 69-14 52 8 51-13 54 20 50 5-61 7-79-6-72 7Z" fill="#525f79" />
                  <path d="m116 391 16 16 23 2m32-36 10 24 30 4m-64 19 12 19m73-30 15 21" fill="none" stroke="#c1bac8" strokeWidth="1" opacity=".5" />
                  <path d="M402 406 432 398 456 381 479 385 498 374 527 389 553 387 608 414 622 446 517 434 445 440 375 429Z" fill="#777e97" />
                  <path d="m427 410 29-18 24 6 18-15 29 16 25-2 30 15-44-4-38 10-38-5Z" fill="#aaa7b8" opacity=".6" />
                  <g className="water-lines" fill="none" stroke="#e4e4ec" strokeWidth="1" opacity=".48">
                    <path d="M331 378h67m-122 7h40m40 78h106m-167 10h80m-220 8h117m139 15h140M24 493h59m179 20h85m-153 16h49m143 12h150M43 552h132m49 15h98m-16 25h116m-249 6h69m222 19h96M56 632h111m68 16h89m-12 27h155" />
                    <path d="m11 466 68-2 34 2m191-17 58 2 41-1m-18 64 43-2 38 2m-321 75 63-2 54 2m178 60 78-2 40 2" />
                  </g>
                  <path d="M-35 644 11 617 39 622 72 601 107 606 133 584 159 592 192 577 223 599 257 606 282 640 323 655 359 694 424 719 459 800H-35Z" fill={`url(#${id}-foreground)`} />
                  <path d="m-7 645 45-13 34-17 36 4 30-21 24 7 29-14 31 21 28 5 24 28-48-16-33 9-40-14-40 16-48-3Z" fill="#9290a2" opacity=".6" />
                  <path d="m1 685 65-20 50 8 46-22 47 9 43-12 37 21 31 9-56-5-47 9-45-12-51 21-55-4Z" fill="#787b90" opacity=".48" />
                  <path d="m134 604 8 20 25 15-6 23m32-66 9 28 29 11m-164-5 19 22-9 22m160-51 12 16 34 11m-143 5 9 25 40 10-3 30" fill="none" stroke="#b5acbb" strokeWidth="1.2" opacity=".36" />
                  <path d="m393 659 29-11 23 6 24-15 35 8 26-12 33 16 48 8v141H434l-26-59-52-27Z" fill="#4a5c76" opacity=".8" />
                  <path d="m421 663 25 3 23-14 32 9 29-12 32 15 36 4" fill="none" stroke="#a4a7b7" strokeWidth="2" opacity=".4" />
                </g>
                <path fill={`url(#${id}-shade)`} d="M0 0h600v800H0z" />
              </g>
              <path d="m280 254 5-2 5 2m14-9 4-2 4 2" fill="none" stroke="#72778c" strokeWidth="1" opacity=".6" />
            </svg>
            <div className="art-top" aria-hidden="true">
              <span className="mono">{recording.coordinates}</span>
              <div className="compass"><span className="mono">N</span><i /></div>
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
                className="play-button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => {
                  if (progress >= recording.duration) setProgress(0);
                  setPlaying(!playing);
                }}
              >
                {playing ? (
                  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3h3v14H5zm7 0h3v14h-3z" /></svg>
                ) : (
                  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m6 3 11 7-11 7z" /></svg>
                )}
              </button>
              <div className="seek">
                <input
                  type="range"
                  min="0"
                  max={recording.duration}
                  step="1"
                  value={progress}
                  aria-label="Recording progress"
                  aria-valuetext={`${formatTime(progress)} of ${formatTime(recording.duration)}`}
                  style={{ "--progress": `${(progress / recording.duration) * 100}%` } as React.CSSProperties}
                  onChange={(event) => setProgress(Number(event.target.value))}
                />
                <div className="time-row mono" aria-hidden="true">
                  <span>{formatTime(progress)}</span><span>{formatTime(recording.duration)}</span>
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
              ref={noteRef}
              value={note}
              placeholder={`A thought from ${active}…`}
              onChange={(event) => {
                setNote(event.target.value);
                setSavedChoice(null);
                setSaveError(false);
              }}
            />
            <div className="note-actions">
              <button className="save-button" aria-label="Save field note" onClick={saveNote} disabled={!storageReady}>
                <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
                  <path d="M3 1h8v13l-4-3-4 3V1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
                Save field note
              </button>
              <span className="save-status" role="status">
                {saveError ? "Couldn't save. Please try again." : savedChoice ? `Saved · ${savedChoice}` : "Kept on this device"}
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