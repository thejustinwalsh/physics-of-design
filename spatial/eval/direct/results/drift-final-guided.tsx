import React, { useEffect, useId, useState } from "react";

type Recording = "Skerry" | "Fjord";
type Notes = Partial<Record<Recording, string>>;

const recordings = {
  Skerry: {
    duration: 523,
    time: "08:43",
    coordinates: "59°04′ N · 03°18′ W",
    note: "The sea moves through the stones like breath. Somewhere beyond the wind, a single oystercatcher.",
    setting: "Rocky shoreline",
    listen: "Low tide, distant birds, water between stones.",
  },
  Fjord: {
    duration: 727,
    time: "12:07",
    coordinates: "61°08′ N · 06°43′ E",
    note: "Water falls somewhere out of sight. The mountains hold the sound a little longer than expected.",
    setting: "Sheltered inlet",
    listen: "Falling water, a soft wind, a lingering echo.",
  },
};

function readNotes(): Notes {
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem("quiet-atlas-notes-v1") || "{}"
    );
    if (!value || typeof value !== "object") return {};
    const data = value as Record<string, unknown>;
    return {
      ...(typeof data.Skerry === "string" ? { Skerry: data.Skerry } : {}),
      ...(typeof data.Fjord === "string" ? { Fjord: data.Fjord } : {}),
    };
  } catch {
    return {};
  }
}

function formatTime(seconds: number) {
  const value = Math.floor(seconds);
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(
    value % 60
  ).padStart(2, "0")}`;
}

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState<Notes>(readNotes);
  const [drafts, setDrafts] = useState<Record<Recording, string>>(() => ({
    Skerry: notes.Skerry ?? recordings.Skerry.note,
    Fjord: notes.Fjord ?? recordings.Fjord.note,
  }));
  const [error, setError] = useState("");
  const uid = `atlas-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const recording = recordings[active];
  const draft = drafts[active];
  const saved = notes[active] === draft;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => Math.min(value + 1, recording.duration));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, active, recording.duration]);

  useEffect(() => {
    if (elapsed >= recording.duration) setPlaying(false);
  }, [elapsed, recording.duration]);

  function selectRecording(choice: Recording) {
    if (choice === active) return;
    setActive(choice);
    setElapsed(0);
    setError("");
  }

  function saveNote() {
    const next = { ...notes, [active]: draft };
    try {
      window.localStorage.setItem(
        "quiet-atlas-notes-v1",
        JSON.stringify(next)
      );
      setNotes(next);
      setError("");
    } catch {
      setError("Couldn’t save on this device. Please try again.");
    }
  }

  return (
    <main className="atlas">
      <style>{`
        .atlas, .atlas * { box-sizing: border-box; }
        body { margin: 0; background: #f3f0e7; }
        .atlas {
          --paper: #f3f0e7;
          --ink: #253b3c;
          --muted: #58655f;
          --line: #ccd0c2;
          min-height: 100svh;
          padding: 0 clamp(22px, 5.5vw, 88px);
          color: var(--ink);
          background: var(--paper);
          font-family: Geist, Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .atlas button, .atlas input, .atlas textarea { font: inherit; }
        .atlas button {
          min-width: 44px;
          min-height: 44px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .atlas button:focus-visible,
        .atlas input:focus-visible,
        .atlas textarea:focus-visible {
          outline: 2px solid #536c4f;
          outline-offset: 4px;
        }
        .micro {
          font-family: Mono, monospace;
          font-size: 10px;
          line-height: 1.6;
          letter-spacing: .13em;
          text-transform: uppercase;
        }
        .atlas-header {
          max-width: 1320px;
          min-height: 92px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid var(--line);
        }
        .brand { display: flex; align-items: center; gap: 13px; }
        .brand svg { width: 31px; height: 31px; flex-shrink: 0; }
        .edition { display: flex; align-items: center; gap: 19px; }
        .edition::before {
          content: "";
          width: 6px;
          height: 6px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #71815e;
        }
        .room {
          max-width: 1320px;
          margin: auto;
          padding-top: 36px;
          display: grid;
          grid-template-columns: 1fr 1.06fr;
          column-gap: clamp(32px, 5.4vw, 84px);
          row-gap: 32px;
          align-items: center;
        }
        .intro { min-width: 0; padding: 12px 0 24px; }
        .eyebrow {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 0 21px;
          color: var(--muted);
        }
        .eyebrow::before {
          content: "";
          width: 25px;
          height: 1px;
          flex-shrink: 0;
          background: #78866a;
        }
        .atlas h1 {
          margin: 0 0 25px;
          font-family: News, Georgia, serif;
          font-style: italic;
          font-weight: 400;
          font-size: clamp(64px, 7.8vw, 116px);
          line-height: 1.02;
          letter-spacing: -.065em;
          overflow-wrap: anywhere;
        }
        .lead {
          margin: 0 0 29px;
          color: var(--muted);
          font-size: 16px;
          line-height: 1.8;
        }
        .recordings {
          display: flex;
          gap: 8px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--line);
        }
        .recording {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 10px 16px;
          border: 1px solid transparent;
          border-radius: 3px;
          color: var(--muted);
          background: transparent;
          transition: background .25s, border-color .25s, color .25s;
        }
        .recording[aria-pressed="true"] {
          color: var(--ink);
          border-color: #c5cbb8;
          background: #e5e7d9;
        }
        .recording:hover { background: #e5e7d9; }
        .recording-name { font-size: 14px; }
        .recording-time { font-family: Mono, monospace; font-size: 10px; }
        .player {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 20px 0 10px;
        }
        .play {
          flex: 0 0 56px;
          height: 56px;
          border: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: var(--paper);
          background: var(--ink);
          transition: transform .2s, background .2s;
        }
        .play:hover { background: #456057; transform: scale(1.04); }
        .play:active { transform: scale(.97); }
        .play svg { width: 20px; height: 20px; }
        .timeline { flex: 1; min-width: 0; }
        .time-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          color: var(--muted);
          font-family: Mono, monospace;
          font-size: 10px;
          font-variant-numeric: tabular-nums;
        }
        .seek {
          appearance: none;
          -webkit-appearance: none;
          display: block;
          width: 100%;
          height: 44px;
          margin: -5px 0 -6px;
          cursor: pointer;
          background: transparent;
        }
        .seek::-webkit-slider-runnable-track {
          height: 2px;
          background: linear-gradient(to right, #253b3c var(--progress), #c5ccbe var(--progress));
        }
        .seek::-moz-range-track { height: 2px; background: #c5ccbe; }
        .seek::-moz-range-progress { height: 2px; background: #253b3c; }
        .seek::-webkit-slider-thumb {
          appearance: none;
          width: 10px;
          height: 10px;
          margin-top: -4px;
          border-radius: 50%;
          background: var(--ink);
        }
        .seek::-moz-range-thumb {
          width: 10px;
          height: 10px;
          border: 0;
          border-radius: 50%;
          background: var(--ink);
        }
        .listening-caption {
          margin: 4px 0 0 74px;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
        }
        .landscape { min-width: 0; margin: 0; align-self: start; }
        .art-window {
          position: relative;
          height: clamp(420px, 34.1vw, 510px);
          overflow: hidden;
          border-radius: 2px;
          background: #c6d6ca;
          isolation: isolate;
        }
        .landscape-art { display: block; width: 100%; height: 100%; }
        .landscape-art .sun,
        .landscape-art .near-shore,
        .landscape-art .far-shore,
        .landscape-art .distant-cliff {
          transition: transform 1.8s cubic-bezier(.22,.65,.3,1);
        }
        .landscape-art .sun { transform: translate(0, 0); }
        .landscape-art .near-shore { transform: translate(0, 0); }
        .landscape-art .far-shore { transform: translate(0, 0); }
        .landscape-art .distant-cliff { transform: translate(0, 0); }
        .is-fjord .sun { transform: translate(-120px, -25px); }
        .is-fjord .near-shore { transform: translate(-108px, -24px); }
        .is-fjord .far-shore { transform: translate(72px, -37px); }
        .is-fjord .distant-cliff { transform: translate(0, -40px); }
        .water-lines { animation: water-drift 12s ease-in-out infinite alternate; }
        .waterfall { opacity: 0; transition: opacity 1.8s ease; }
        .is-fjord .waterfall { opacity: .55; }
        .art-label { position: absolute; top: 22px; left: 24px; color: #294943; }
        .north { position: absolute; top: 20px; right: 23px; color: #294943; text-align: center; }
        .north span { display: block; font: 25px/1.1 Georgia, serif; }
        .art-bottom {
          position: absolute;
          inset: auto 0 0;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 22px 24px 18px;
          color: #f3f0e7;
          background: linear-gradient(transparent, rgba(27,51,48,.65));
          font-size: 9px;
        }
        .figure-caption {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding-top: 12px;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
        }
        .figure-caption .micro { font-size: 9px; }
        .field-section {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: .65fr 1.65fr .75fr;
          align-items: start;
          gap: 30px;
          padding: 25px 0 28px;
          border-top: 1px solid var(--line);
        }
        .field-heading { margin: 0; font-size: 11px; font-weight: 400; }
        .field-heading span {
          display: block;
          margin-top: 9px;
          font-family: News, Georgia, serif;
          font-size: 26px;
          font-style: italic;
          line-height: 1.25;
          letter-spacing: -.025em;
          text-transform: none;
        }
        .note-editor { min-width: 0; }
        .note-editor label { display: block; margin-bottom: 7px; color: var(--muted); }
        .note-editor textarea {
          display: block;
          width: 100%;
          min-height: 78px;
          resize: vertical;
          padding: 0 0 10px;
          border: 0;
          border-bottom: 1px solid #bcc5b7;
          border-radius: 0;
          color: var(--ink);
          background: transparent;
          font-family: News, Georgia, serif;
          font-size: 21px;
          font-style: italic;
          line-height: 1.45;
        }
        .note-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px 16px;
          margin-top: 11px;
        }
        .save {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 10px 14px;
          border: 1px solid #a3b09b;
          border-radius: 3px;
          color: var(--ink);
          background: transparent;
          font-size: 12px !important;
          transition: background .2s;
        }
        .save:hover { background: #e5e7d9; }
        .save-status { color: #48603f; font-size: 11px; line-height: 1.5; }
        .save-status.error { color: #824531; }
        .field-details { padding-left: 25px; border-left: 1px solid var(--line); }
        .field-details p { margin: 0 0 14px; color: var(--muted); font-size: 12px; line-height: 1.6; }
        .field-details .micro { display: block; margin-bottom: 4px; font-size: 9px; }
        .footer {
          max-width: 1320px;
          margin: auto;
          padding: 19px 0 24px;
          border-top: 1px solid var(--line);
          display: flex;
          justify-content: space-between;
          gap: 20px;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
        }
        @keyframes water-drift {
          from { transform: translateX(-3px); opacity: .28; }
          to { transform: translateX(5px); opacity: .46; }
        }
        @media (max-width: 1000px) {
          .atlas { padding: 0 32px; }
          .atlas-header { min-height: 92px; }
          .room { column-gap: 32px; padding-top: 36px; }
          .atlas h1 { font-size: clamp(58px, 9.25vw, 84px); }
          .art-window { height: 460px; }
          .intro { padding-bottom: 12px; }
          .recording { padding: 10px 11px; gap: 10px; }
          .field-section { grid-template-columns: .6fr 1.5fr; gap: 25px; }
          .field-details { display: none; }
          .note-editor textarea { min-height: 89px; }
        }
        @media (max-width: 640px) {
          .atlas { padding: 0 22px; }
          .atlas-header { min-height: 74px; gap: 10px; }
          .brand { gap: 8px; }
          .brand svg { width: 25px; height: 25px; }
          .brand .micro { font-size: 8px; letter-spacing: .075em; }
          .edition { gap: 0; font-size: 8px; letter-spacing: .025em; text-align: right; }
          .edition::before { display: none; }
          .room { grid-template-columns: 1fr; gap: 24px; padding-top: 28px; }
          .intro { padding: 0; }
          .eyebrow { margin-bottom: 15px; font-size: 9px; letter-spacing: .1em; }
          .atlas h1 { font-size: clamp(60px, 17.2vw, 92px); margin-bottom: 18px; }
          .lead { margin-bottom: 20px; font-size: 14px; line-height: 1.7; }
          .recordings { gap: 8px; padding-bottom: 12px; }
          .recording { flex: 1; justify-content: space-between; padding: 10px 14px; }
          .player { padding: 17px 0 7px; }
          .play { flex-basis: 52px; height: 52px; }
          .listening-caption { margin: 3px 0 0 70px; font-size: 10px; }
          .field-section {
            grid-row: 2;
            grid-column: 1;
            grid-template-columns: 1fr;
            gap: 12px;
            padding: 18px 0 0;
          }
          .field-heading { font-size: 10px; }
          .field-heading span { display: none; }
          .note-editor label { margin-bottom: 6px; font-size: 9px; }
          .note-editor textarea { min-height: 70px; font-size: 18px; line-height: 1.4; }
          .note-actions { gap: 8px 12px; margin-top: 10px; }
          .save { padding: 10px 12px; }
          .save-status { flex: 1; min-width: 105px; font-size: 10px; }
          .landscape { grid-row: 3; padding-top: 2px; }
          .art-window { height: auto; aspect-ratio: 1.03; }
          .art-label { top: 17px; left: 18px; font-size: 9px; }
          .north { top: 15px; right: 18px; }
          .art-bottom { padding: 22px 18px 15px; font-size: 8px; letter-spacing: .08em; }
          .figure-caption { gap: 8px; font-size: 9px; }
          .figure-caption .micro { font-size: 8px; letter-spacing: .075em; }
          .footer { margin-top: 28px; font-size: 9px; gap: 15px; }
          .footer .micro { font-size: 8px; }
          .footer span:last-child { max-width: 120px; text-align: right; }
        }
        @media (max-width: 340px) {
          .atlas { padding: 0 16px; }
          .brand .micro { max-width: 92px; }
          .edition { max-width: 112px; }
          .atlas h1 { font-size: 54px; }
          .recording { padding-inline: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after {
            animation: none !important;
            transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <header className="atlas-header">
        <div className="brand">
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeWidth=".7" />
            <path
              d="M16 0v32M0 16h32M6 6l20 20M26 6 6 26"
              stroke="currentColor"
              strokeWidth=".6"
            />
            <path d="m16 5 3 11-3 11-3-11Z" fill="currentColor" />
          </svg>
          <span className="micro">An archive of elsewhere</span>
        </div>
        <span className="edition micro">Volume 04 · North Atlantic</span>
      </header>

      <section className="room" aria-label="Listening room">
        <div className="intro">
          <p className="eyebrow micro">Collected on the edge of things</p>
          <h1>{title}</h1>
          <p className="lead">
            Small recordings of a wider world.
            <br />
            Find a place. Stay for a while.
          </p>

          <div className="recordings" role="group" aria-label="Choose a recording">
            {(["Skerry", "Fjord"] as Recording[]).map((name) => (
              <button
                type="button"
                key={name}
                className="recording"
                aria-label={name}
                aria-pressed={active === name}
                onClick={() => selectRecording(name)}
              >
                <span className="recording-name">{name}</span>
                <span className="recording-time" aria-hidden="true">
                  {recordings[name].time}
                </span>
              </button>
            ))}
          </div>

          <div className="player">
            <button
              type="button"
              className="play"
              aria-label={playing ? `Pause ${active}` : `Play ${active}`}
              onClick={() => {
                if (elapsed >= recording.duration) setElapsed(0);
                setPlaying((value) => !value);
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {playing ? (
                  <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
                ) : (
                  <path d="m8 4 12 8-12 8z" />
                )}
              </svg>
            </button>
            <div className="timeline">
              <div className="time-row" aria-hidden="true">
                <span>{formatTime(elapsed)}</span>
                <span>{recording.time}</span>
              </div>
              <input
                className="seek"
                type="range"
                min={0}
                max={recording.duration}
                step={1}
                value={elapsed}
                aria-label={`${active} playback progress`}
                aria-valuetext={`${formatTime(elapsed)} of ${recording.time}`}
                onChange={(event) => setElapsed(Number(event.target.value))}
                style={
                  {
                    "--progress": `${(elapsed / recording.duration) * 100}%`,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
          <p className="listening-caption">
            {playing ? "Listening" : "A moment of quiet"} · Simulated playback, no audio
          </p>
        </div>

        <figure className={`landscape${active === "Fjord" ? " is-fjord" : ""}`}>
          <div className="art-window">
            <svg
              className="landscape-art"
              viewBox="0 0 680 640"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label={
                active === "Skerry"
                  ? "An island of moss and dark stone, pale sun over the North Atlantic."
                  : "Steep green shores opening onto a quiet fjord, a waterfall beneath distant mountains."
              }
            >
              <defs>
                <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2=".3" y2="1">
                  <stop stopColor="#e1e5d6" />
                  <stop offset="1" stopColor="#afc7bf" />
                </linearGradient>
                <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2=".8" y2="1">
                  <stop stopColor="#9bb9af" />
                  <stop offset="1" stopColor="#486d69" />
                </linearGradient>
                <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2=".35" y2="1">
                  <stop stopColor="#5d7260" />
                  <stop offset="1" stopColor="#253e3c" />
                </linearGradient>
                <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency=".8"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope=".1" />
                  </feComponentTransfer>
                </filter>
              </defs>

              <path fill={`url(#${uid}-sky)`} d="M0 0h680v640H0z" />
              <circle className="sun" cx="465" cy="164" r="67" fill="#f2efda" />

              <g className="distant-cliff">
                <path
                  d="m-30 307 92-47 33 5 63-39 48 9 69 58 66 22v64H-30Z"
                  fill="#8ca497"
                  opacity=".68"
                />
                <path
                  d="m355 320 78-43 51-45 37 5 41 32 51-10 97 41v71H355Z"
                  fill="#8aa397"
                  opacity=".57"
                />
                <path
                  className="waterfall"
                  d="m521 270-3 19 4 11-4 20 2 30"
                  fill="none"
                  stroke="#eef0df"
                  strokeWidth="2"
                />
              </g>

              <path
                d="M0 308c94-9 167 8 247 1s147-20 228-13 136 4 205-4v348H0Z"
                fill={`url(#${uid}-sea)`}
              />
              <g className="water-lines" fill="none" stroke="#e3e9d6" strokeWidth=".8">
                <path d="M31 328h163m105 0h201m61 3h87M-20 354h125m65 1h137m72-3h194M71 385h152m88-5h80m72 5h242M-15 420h175m38-6h102m110 4h221M10 457h122m90-9h221m66 7h145M12 499h179m98-4h103m95 6h196M40 551h160m88-4h229m44 5h141M-20 596h142m82-5h147m110 7h197" />
              </g>

              <g className="near-shore">
                <path
                  d="m-130 473 180-43 43-34 44-4 42-33 42-14 30 12 31-12 43 27 42 11 31 25 62 18 31 28 70 22 35 28 84 28 75 140H-130Z"
                  fill="#324b45"
                />
                <path
                  d="m-130 473 180-43 43-34 44-4 42-33 42-14 30 12 31-12 43 27 42 11 31 25 62 18 31 28 70 22 35 28 84 28-83-8-78-31-60-9-55-34-69-11-52-33-43-1-38 12-39-3-42 18-43 8Z"
                  fill="#7e8965"
                />
                <path
                  d="m50 430 49-16 39-1 43-34 39-17 34 11 30-11 34 23-28-7-38 10-35-6-30 16-42 28-42-1-53 19Z"
                  fill="#a8ac7d"
                  opacity=".8"
                />
                <path
                  d="m253 391 29 50 52 15 30 50 56 17 36 52 76 21 92 84H250l-53-101-19-72-47-36 47-43Z"
                  fill={`url(#${uid}-stone)`}
                />
                <g fill="none" stroke="#a4ac8e" strokeWidth=".9" opacity=".4">
                  <path d="m61 457 55-14 37 9 33-22 47-12 31 9m29 18 23 22 36 10 31 39 51 20 21 35 62 22" />
                  <path d="m-10 495 68-20 49 4 44-13 33 7 24-16 26 2m50 32 39 14 25 31 43 17 33 42" />
                  <path d="m34 542 53-18 48 7 45-9 35 13 20 26 25 10m69-30 22 31 47 20 38 48" />
                  <path d="m46 581 70-16 44 9 39-6 29 27 42 10 17 35" />
                </g>
                <path
                  d="m-20 479 60-17 33 2m282-45 27 21 52 16m74 35 45 21 53 16"
                  fill="none"
                  stroke="#d4d3ae"
                  strokeWidth="2"
                  opacity=".5"
                />
              </g>

              <g className="far-shore">
                <path
                  d="m790 334-166 22-29 26-54 13-22 26-56 13-25 29 42 8 52-13 32-5 41-19 185-6Z"
                  fill="#526e61"
                />
                <path
                  d="m790 334-166 22-29 26-54 13-22 26-56 13-25 29 49-18 52-8 28-24 46-10 28-25 149-24Z"
                  fill="#99a180"
                />
                <path
                  d="m500 447 42-13 29-22 41-7 27-23 121-17"
                  stroke="#d0d3ae"
                  opacity=".5"
                  fill="none"
                />
              </g>

              <path
                d="m250 242 5-3 5 3m7 3 4-3 5 2"
                stroke="#526b62"
                fill="none"
                strokeWidth="1.2"
              />
              <path
                d="M0 0h680v640H0z"
                filter={`url(#${uid}-grain)`}
                opacity=".65"
                style={{ mixBlendMode: "multiply" }}
              />
            </svg>
            <span className="art-label micro">
              Plate {active === "Skerry" ? "01" : "02"} / {active}
            </span>
            <div className="north micro" aria-hidden="true">
              N<span>↑</span>
            </div>
            <div className="art-bottom micro">
              <span>{recording.coordinates}</span>
              <span>North Atlantic</span>
            </div>
          </div>
          <figcaption className="figure-caption">
            <span>A landscape for listening.</span>
            <span className="micro">Two places, one ocean</span>
          </figcaption>
        </figure>

        <section className="field-section" aria-label="Your field note">
          <h2 className="field-heading micro">
            From the field
            <span>A trace of being here.</span>
          </h2>
          <div className="note-editor">
            <label htmlFor={`${uid}-note`} className="micro">
              {active} · Your field note
            </label>
            <textarea
              id={`${uid}-note`}
              rows={2}
              value={draft}
              onChange={(event) => {
                setDrafts((value) => ({ ...value, [active]: event.target.value }));
                setError("");
              }}
              spellCheck
            />
            <div className="note-actions">
              <button
                type="button"
                className="save"
                aria-label="Save field note"
                onClick={saveNote}
              >
                <svg
                  width="14"
                  height="16"
                  viewBox="0 0 14 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 1h8v13l-4-3-4 3Z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill={saved ? "currentColor" : "none"}
                    fillOpacity={saved ? ".14" : "0"}
                  />
                </svg>
                Save field note
              </button>
              <span
                className={`save-status${error ? " error" : ""}`}
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {error ||
                  (saved
                    ? `Saved · ${active}`
                    : "Kept on this device. Just for you.")}
              </span>
            </div>
          </div>
          <aside className="field-details" aria-label="About this recording">
            <p>
              <span className="micro">The place</span>
              {recording.setting}
            </p>
            <p>
              <span className="micro">Listen for</span>
              {recording.listen}
            </p>
          </aside>
        </section>
      </section>

      <footer className="footer">
        <span className="micro">Quietly, from the North Atlantic.</span>
        <span>There is nothing to finish here.</span>
      </footer>
    </main>
  );
}