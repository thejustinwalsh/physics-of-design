import React, { useEffect, useId, useState } from "react";

type Recording = "Skerry" | "Fjord";

const recordings: Record<
  Recording,
  {
    duration: number;
    subtitle: string;
    coordinates: string;
    description: string;
    note: string;
  }
> = {
  Skerry: {
    duration: 523,
    subtitle: "Water against the outer islands",
    coordinates: "62°04′ N · 06°47′ W",
    description: "A low tide, a loose stone, and the sea finding its way back.",
    note: "Sheltered behind the rocks. Small waves arrive from somewhere beyond the fog.",
  },
  Fjord: {
    duration: 727,
    subtitle: "Still water beneath the mountains",
    coordinates: "61°57′ N · 06°51′ W",
    description: "Wind travels down the valley. The water barely answers.",
    note: "At the mouth of the valley. A distant bird, then a long stretch of quiet.",
  },
};

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(
    value % 60
  ).padStart(2, "0")}`;
}

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState<Record<Recording, string>>({
    Skerry: recordings.Skerry.note,
    Fjord: recordings.Fjord.note,
  });
  const [savedFor, setSavedFor] = useState<Recording | null>(null);
  const [saveError, setSaveError] = useState(false);
  const uid = `atlas-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const current = recordings[active];

  useEffect(() => {
    try {
      const stored = localStorage.getItem("quiet-atlas-field-notes");
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object") return;
      const values = parsed as Record<string, unknown>;
      setNotes({
        Skerry:
          typeof values.Skerry === "string"
            ? values.Skerry
            : recordings.Skerry.note,
        Fjord:
          typeof values.Fjord === "string"
            ? values.Fjord
            : recordings.Fjord.note,
      });
    } catch {
      // The editor remains usable without browser storage.
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    let previous = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - previous) / 1000;
      previous = now;
      setElapsed((value) => Math.min(value + delta, current.duration));
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing, active, current.duration]);

  useEffect(() => {
    if (elapsed >= current.duration) setPlaying(false);
  }, [elapsed, current.duration]);

  function selectRecording(name: Recording) {
    if (name === active) return;
    setActive(name);
    setElapsed(0);
    setSavedFor(null);
    setSaveError(false);
  }

  function saveNote() {
    try {
      localStorage.setItem("quiet-atlas-field-notes", JSON.stringify(notes));
      setSavedFor(active);
      setSaveError(false);
    } catch {
      setSavedFor(null);
      setSaveError(true);
    }
  }

  return (
    <main className="atlas">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f2e9; }
        button, input, textarea { font: inherit; }
        button { cursor: pointer; min-width: 44px; min-height: 44px; }
        button, input, textarea { -webkit-tap-highlight-color: transparent; }
        button:focus-visible, input:focus-visible, textarea:focus-visible {
          outline: 2px solid #a9472d; outline-offset: 4px;
        }
        ::selection { background: #d8dbbd; color: #293c32; }
        .atlas {
          --paper: #f4f2e9; --ink: #293c32; --muted: #747a6c;
          --line: #d8dacd; --rust: #ad482e;
          color: var(--ink); min-height: 100svh;
          padding: 0 clamp(22px, 4.6vw, 76px);
          font-family: "Geist", "Geist Variable", sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .masthead, .layout, .footer { max-width: 1400px; margin-inline: auto; }
        .masthead {
          min-height: 90px; display: flex; align-items: center;
          justify-content: space-between; gap: 20px;
          border-bottom: 1px solid var(--line);
        }
        .brand { display: flex; align-items: center; gap: 11px; font-size: 14px; font-weight: 550; letter-spacing: -.35px; }
        .brand-mark { width: 29px; height: 32px; flex: none; }
        .edition, .eyebrow, .track-number, .track-duration,
        .playback-meta, .save-message, .art-tag, .art-index,
        .landscape-caption, .footer-label {
          font-family: "Mono", "Geist Mono", monospace;
        }
        .edition { text-align: right; text-transform: uppercase; font-size: 9px; letter-spacing: 1.4px; line-height: 1.8; color: var(--muted); flex: none; }
        .edition span { color: var(--ink); }
        .layout {
          display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr);
          gap: clamp(32px, 6vw, 90px); padding-block: 36px 32px;
          align-items: start;
        }
        .listening-room, .visual-column { min-width: 0; }
        .listening-room { padding-top: 4px; }
        .eyebrow { display: flex; align-items: center; gap: 11px; font-size: 10px; line-height: 1.6; letter-spacing: 1.5px; text-transform: uppercase; }
        .status-dot { width: 6px; height: 6px; background: var(--rust); border-radius: 50%; flex: none; }
        h1 {
          font-size: clamp(49px, 5.6vw, 84px); line-height: 1.08;
          letter-spacing: -.07em; font-weight: 430;
          margin: 21px 0 19px; overflow-wrap: anywhere;
        }
        .intro { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.9; }
        .italic, .art-name, .footer-message {
          font-family: "News", "News Variable", "Newsreader", Georgia, serif;
          font-style: italic; font-weight: 400;
        }
        .intro .italic { font-size: 19px; color: var(--ink); }
        .recordings { margin-top: 29px; }
        .section-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.6px; color: var(--muted); margin-bottom: 11px; }
        .recording {
          display: grid; grid-template-columns: 27px minmax(0, 1fr) auto;
          align-items: center; gap: 12px; width: 100%; text-align: left;
          border: 0; border-top: 1px solid var(--line); border-radius: 0;
          background: transparent; color: var(--ink);
          padding: 15px 12px 15px 8px; min-height: 76px;
          transition: background .25s ease;
        }
        .recording:last-child { border-bottom: 1px solid var(--line); }
        .recording:hover { background: #eaeadd; }
        .recording.selected { background: #e7e9dc; }
        .track-number { font-size: 10px; color: #7d8575; }
        .selected .track-number { color: var(--rust); }
        .track-name { display: block; font-size: 17px; letter-spacing: -.45px; }
        .track-subtitle { display: block; margin-top: 5px; font-size: 11px; line-height: 1.5; color: var(--muted); }
        .track-right { display: flex; align-items: center; gap: 11px; }
        .track-duration { font-size: 11px; color: #697461; white-space: nowrap; }
        .track-indicator { display: flex; align-items: center; gap: 2px; width: 10px; height: 16px; }
        .track-indicator i { width: 2px; height: 5px; background: var(--rust); }
        .track-indicator i:nth-child(2) { height: 12px; }
        .track-indicator i:nth-child(3) { height: 8px; }
        .is-playing .track-indicator i { animation: meter 1.1s ease-in-out infinite alternate; }
        .is-playing .track-indicator i:nth-child(2) { animation-delay: -.5s; }
        .is-playing .track-indicator i:nth-child(3) { animation-delay: -.8s; }
        .player { display: flex; align-items: center; gap: 18px; margin-top: 21px; }
        .play-button {
          display: grid; place-items: center; flex: none; width: 56px; height: 56px;
          border: 1px solid var(--ink); border-radius: 50%;
          color: var(--paper); background: var(--ink);
          transition: background .2s, transform .2s;
        }
        .play-button:hover { background: #435a47; transform: scale(1.04); }
        .play-button:active { transform: scale(.96); }
        .playback { flex: 1; min-width: 0; }
        .playback-meta { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 10px; line-height: 1.6; color: var(--muted); }
        .now-playing { color: var(--ink); }
        .playback-time { white-space: nowrap; font-size: 9px; }
        .seek {
          display: block; appearance: none; -webkit-appearance: none;
          width: 100%; height: 44px; margin: 0 0 -12px;
          cursor: pointer; background: transparent;
        }
        .seek::-webkit-slider-runnable-track {
          height: 2px;
          background: linear-gradient(to right, var(--rust) var(--progress), #d0d5c4 var(--progress));
        }
        .seek::-moz-range-track { height: 2px; background: #d0d5c4; }
        .seek::-moz-range-progress { height: 2px; background: var(--rust); }
        .seek::-webkit-slider-thumb {
          appearance: none; -webkit-appearance: none; margin-top: -5px;
          width: 12px; height: 12px; border: 3px solid var(--paper);
          border-radius: 50%; background: var(--rust);
        }
        .seek::-moz-range-thumb { width: 6px; height: 6px; border: 3px solid var(--paper); border-radius: 50%; background: var(--rust); }
        .simulation { margin: 10px 0 0 74px; color: var(--muted); font-size: 10px; line-height: 1.6; }
        .field-note { margin-top: 26px; }
        .note-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 9px; }
        .note-heading label { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; }
        .note-heading span { font-size: 10px; color: var(--muted); }
        textarea {
          display: block; width: 100%; min-height: 80px; resize: vertical;
          padding: 11px 14px; border: 1px solid #d5d9c9; border-radius: 2px;
          color: #586651; background: #eeeee3;
          font-size: 13px; line-height: 1.7;
        }
        .note-bottom { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 5px; min-height: 44px; }
        .save-button { display: inline-flex; align-items: center; gap: 9px; padding: 0 6px 0 0; border: 0; background: transparent; color: var(--ink); font-size: 12px; }
        .save-button:hover { color: var(--rust); }
        .save-message { color: #647258; font-size: 9px; line-height: 1.5; }
        .save-error { color: var(--rust); }
        .landscape {
          position: relative; isolation: isolate; overflow: hidden;
          width: 100%; height: clamp(480px, 68vh, 670px); background: #d7dfcf;
        }
        .landscape > svg { display: block; width: 100%; height: 100%; }
        .art-top { position: absolute; top: 24px; left: 24px; right: 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
        .art-tag { font-size: 9px; letter-spacing: 1.6px; line-height: 1.9; color: #4e6554; text-transform: uppercase; }
        .compass { width: 28px; height: 43px; flex: none; color: #5d735e; }
        .art-bottom { position: absolute; bottom: 25px; left: 25px; right: 25px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; color: #edf0dc; }
        .art-name { font-size: clamp(42px, 4.5vw, 66px); line-height: 1.15; letter-spacing: -2px; }
        .art-index { font-size: 9px; letter-spacing: 1.2px; padding-bottom: 7px; white-space: nowrap; }
        .landscape-caption { display: flex; justify-content: space-between; gap: 24px; padding-top: 12px; font-size: 9px; line-height: 1.8; letter-spacing: .5px; color: var(--muted); }
        .landscape-caption span:first-child { max-width: 310px; }
        .landscape-caption span:last-child { text-align: right; flex: none; }
        .scene-skerry, .scene-fjord {
          transition: opacity 1.3s ease, transform 1.8s cubic-bezier(.2,.65,.3,1);
          transform-origin: center;
        }
        .scene-skerry { opacity: 1; transform: translateY(0); }
        .scene-fjord { opacity: 0; transform: translateY(15px); }
        .fjord .scene-skerry { opacity: 0; transform: translateY(12px); }
        .fjord .scene-fjord { opacity: 1; transform: translateY(0); }
        .water-lines { animation: water-drift 9s ease-in-out infinite alternate; }
        .birds { animation: bird-drift 14s ease-in-out infinite alternate; }
        .sun { animation: sun-breathe 10s ease-in-out infinite alternate; transform-origin: 594px 215px; }
        .footer { border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: baseline; gap: 20px; padding-block: 20px 25px; color: var(--muted); }
        .footer-label { font-size: 9px; letter-spacing: .8px; line-height: 1.7; }
        .footer-message { font-size: 15px; line-height: 1.5; text-align: right; color: #65735d; }
        @keyframes water-drift { from { transform: translateX(-6px); opacity: .3; } to { transform: translateX(8px); opacity: .65; } }
        @keyframes bird-drift { from { transform: translate(-3px, 2px); } to { transform: translate(12px, -5px); } }
        @keyframes sun-breathe { from { opacity: .65; transform: scale(.98); } to { opacity: .85; transform: scale(1.025); } }
        @keyframes meter { from { transform: scaleY(.4); } to { transform: scaleY(1); } }
        @media (max-width: 1050px) {
          .layout { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 30px; }
          h1 { font-size: clamp(46px, 6.2vw, 64px); }
          .recording { gap: 9px; grid-template-columns: 23px minmax(0, 1fr) auto; }
          .track-right { gap: 7px; }
          .track-subtitle { font-size: 10px; }
          .landscape { height: 530px; }
          .art-top { left: 18px; right: 18px; }
          .art-bottom { left: 18px; right: 18px; }
          .art-tag { font-size: 8px; letter-spacing: 1.2px; }
          .landscape-caption { gap: 12px; font-size: 8px; }
          .playback-meta { font-size: 9px; }
          .player { gap: 14px; }
          .simulation { margin-left: 70px; }
        }
        @media (max-width: 700px) {
          .masthead { min-height: 70px; gap: 12px; }
          .brand { font-size: 12px; gap: 7px; }
          .brand-mark { width: 24px; height: 28px; }
          .edition { font-size: 7px; letter-spacing: .9px; }
          .layout { grid-template-columns: minmax(0, 1fr); padding-block: 24px 25px; gap: 24px; }
          .listening-room { padding-top: 0; }
          .eyebrow { font-size: 9px; letter-spacing: 1.4px; }
          h1 { font-size: clamp(48px, 13.4vw, 72px); margin: 17px 0 13px; line-height: 1.1; letter-spacing: -.065em; }
          .intro { font-size: 13px; line-height: 1.8; }
          .intro .italic { font-size: 18px; }
          .recordings { margin-top: 22px; }
          .section-label { font-size: 9px; margin-bottom: 9px; }
          .recording { min-height: 70px; padding-block: 12px; }
          .track-name { font-size: 16px; }
          .track-subtitle { margin-top: 4px; font-size: 10px; }
          .track-duration { font-size: 10px; }
          .player { margin-top: 17px; gap: 14px; }
          .play-button { width: 50px; height: 50px; }
          .playback-meta { font-size: 9px; gap: 6px; }
          .playback-time { font-size: 8px; }
          .simulation { margin-top: 7px; margin-left: 64px; font-size: 9px; }
          .field-note { margin-top: 20px; }
          .note-heading { margin-bottom: 8px; }
          .note-heading label { font-size: 9px; letter-spacing: 1.4px; }
          .note-heading span { font-size: 9px; }
          textarea { min-height: 76px; padding: 10px 12px; font-size: 12px; }
          .note-bottom { margin-top: 3px; }
          .save-message { font-size: 8px; }
          .landscape { height: auto; aspect-ratio: 1.02; }
          .art-top { top: 18px; }
          .art-bottom { bottom: 18px; }
          .art-name { font-size: 43px; }
          .art-index { font-size: 8px; }
          .footer { padding-block: 17px 22px; gap: 15px; }
          .footer-label { font-size: 8px; max-width: 145px; }
          .footer-message { font-size: 13px; max-width: 145px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after {
            animation: none !important; transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <header className="masthead">
        <div className="brand">
          <svg
            className="brand-mark"
            viewBox="0 0 32 34"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m3 20 7-11 6 11 6-7 7 11M3 27h26M4 31h24"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="23" cy="6" r="1.7" fill="currentColor" />
          </svg>
          <span>A collection of elsewhere.</span>
        </div>
        <div className="edition">
          Volume 04
          <br />
          <span>North Atlantic</span>
        </div>
      </header>

      <div className="layout">
        <section className="listening-room" aria-label="Listening library">
          <div className="eyebrow">
            <span className="status-dot" aria-hidden="true" />
            Field recordings / 2026
          </div>
          <h1>{title}</h1>
          <p className="intro">
            Places to return to.
            <br />A small library for{" "}
            <span className="italic">listening closely.</span>
          </p>

          <div className="recordings" role="group" aria-label="Choose a recording">
            <div className="section-label">Two studies of water</div>
            {(["Skerry", "Fjord"] as Recording[]).map((name, index) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={active === name}
                className={`recording ${active === name ? "selected" : ""} ${
                  active === name && playing ? "is-playing" : ""
                }`}
                onClick={() => selectRecording(name)}
              >
                <span className="track-number" aria-hidden="true">
                  {active === name ? "↗" : `0${index + 1}`}
                </span>
                <span>
                  <span className="track-name">{name}</span>
                  <span className="track-subtitle">
                    {recordings[name].subtitle}
                  </span>
                </span>
                <span className="track-right">
                  {active === name && (
                    <span className="track-indicator" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  <span className="track-duration">
                    {formatTime(recordings[name].duration)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="player">
            <button
              className="play-button"
              type="button"
              aria-label={playing ? "Pause recording" : "Play recording"}
              onClick={() => {
                if (elapsed >= current.duration) setElapsed(0);
                setPlaying((value) => !value);
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                {playing ? (
                  <path
                    d="M6.5 4v12m7-12v12"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                ) : (
                  <path d="m7 4 9 6-9 6V4Z" fill="currentColor" />
                )}
              </svg>
            </button>
            <div className="playback">
              <div className="playback-meta">
                <span className="now-playing">
                  {playing ? "Listening" : "Ready"} · {active}
                </span>
                <span className="playback-time">
                  {formatTime(elapsed)} / {formatTime(current.duration)}
                </span>
              </div>
              <input
                type="range"
                className="seek"
                min={0}
                max={current.duration}
                step={1}
                value={Math.floor(elapsed)}
                aria-label="Recording progress"
                aria-valuetext={`${formatTime(elapsed)} of ${formatTime(
                  current.duration
                )}`}
                style={
                  {
                    "--progress": `${(elapsed / current.duration) * 100}%`,
                  } as React.CSSProperties
                }
                onChange={(event) => setElapsed(Number(event.target.value))}
              />
            </div>
          </div>
          <p className="simulation">
            A silent listening preview. Take your time.
          </p>

          <div className="field-note">
            <div className="note-heading">
              <label htmlFor={`${uid}-note`}>Your field note</label>
              <span>A thought to keep.</span>
            </div>
            <textarea
              id={`${uid}-note`}
              rows={2}
              value={notes[active]}
              spellCheck
              onChange={(event) => {
                const value = event.target.value;
                setNotes((previous) => ({ ...previous, [active]: value }));
                setSavedFor(null);
                setSaveError(false);
              }}
            />
            <div className="note-bottom">
              <button
                className="save-button"
                type="button"
                aria-label="Save field note"
                onClick={saveNote}
              >
                <svg
                  width="15"
                  height="18"
                  viewBox="0 0 15 18"
                  fill="none"
                  aria-hidden="true"
                >
                  {savedFor === active ? (
                    <path
                      d="m2.5 9 3.2 3.2 6.8-7"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  ) : (
                    <path
                      d="M3 2h9v13l-4.5-3L3 15V2Z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  )}
                </svg>
                Save field note
              </button>
              <span
                role="status"
                className={`save-message ${saveError ? "save-error" : ""}`}
              >
                {saveError
                  ? "Unable to save on this device."
                  : savedFor === active
                  ? `Saved · ${active}`
                  : "Kept on this device"}
              </span>
            </div>
          </div>
        </section>

        <section
          className="visual-column"
          aria-label={`${active} landscape`}
        >
          <div className={`landscape ${active === "Fjord" ? "fjord" : ""}`}>
            <svg
              viewBox="0 0 800 800"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label={
                active === "Skerry"
                  ? "Low, weathered islands in sea-green Atlantic water beneath a pale sun."
                  : "Layered mountains enclosing a still Atlantic inlet beneath a pale sun."
              }
            >
              <defs>
                <linearGradient id={`${uid}-sky`} x2="0.4" y2="1">
                  <stop stopColor="#e0e3d3" />
                  <stop offset="1" stopColor="#c3d2c1" />
                </linearGradient>
                <linearGradient id={`${uid}-sea`} x2=".5" y2="1">
                  <stop stopColor="#a7bfb0" />
                  <stop offset=".5" stopColor="#87a89a" />
                  <stop offset="1" stopColor="#52796b" />
                </linearGradient>
                <linearGradient id={`${uid}-rock`} x2=".7" y2="1">
                  <stop stopColor="#5b7159" />
                  <stop offset="1" stopColor="#263e33" />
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
                    <feFuncA type="linear" slope=".12" />
                  </feComponentTransfer>
                  <feBlend in="SourceGraphic" mode="multiply" />
                </filter>
              </defs>

              <g filter={`url(#${uid}-grain)`}>
                <path fill={`url(#${uid}-sky)`} d="M0 0h800v800H0z" />
                <circle
                  className="sun"
                  cx="594"
                  cy="215"
                  r="56"
                  fill="#efedd6"
                />
                <path
                  d="M0 390q200 15 400 0t400 0v410H0Z"
                  fill={`url(#${uid}-sea)`}
                />

                <g className="scene-skerry">
                  <path
                    d="m-30 393 85-43 82 6 64-28 86 35 67 4 73 37 142 12H-30Z"
                    fill="#9baa97"
                  />
                  <path
                    d="m493 399 73-30 48 6 70-24 54 23 92 7v42Z"
                    fill="#a5b49e"
                  />
                  <path
                    d="m-35 532 90-27 47-50 65 6 42-24 73 30 78 6 59 40 113 18 28 22-149 30-250-5Z"
                    fill="#426052"
                  />
                  <path
                    d="m-20 516 75-11 47-50 65 6 42-24 73 30 78 6 32 23-130-6-55 17-93-9-33 31Z"
                    fill="#7f8a64"
                  />
                  <path
                    d="m102 455 16 53-29 33m120-104-25 54 24 64m74-88-13 32 47 39m44-65-16 45 34 27"
                    stroke="#2d4637"
                    strokeWidth="2"
                    opacity=".55"
                    fill="none"
                  />
                  <path
                    d="m483 637 35-17 27-3 22-21 52 3 31 22 65 2 32 25-83 17-108-2Z"
                    fill="#385649"
                  />
                  <path
                    d="m518 620 27-3 22-21 52 3 31 22-56-6-35 15Z"
                    fill="#8c936b"
                  />
                  <path
                    d="m-65 810 99-98 85-9 49-66 74 8 30-29 65 37 50 56 75 35 29 62 70 67H-65Z"
                    fill={`url(#${uid}-rock)`}
                  />
                  <path
                    d="m34 712 85-9 49-66 74 8 30-29 65 37 50 56-80-25-61 16-36-29-73 44-64 4-59 43Z"
                    fill="#78825b"
                  />
                  <path
                    d="m168 637 14 54-59 80-10 90m159-245-26 84 30 60-15 101m76-208-30 31 33 82 59 45"
                    stroke="#233c30"
                    strokeWidth="3"
                    fill="none"
                    opacity=".6"
                  />
                  <path
                    d="m173 699-34 62m107-61-25 49m86-65 13 42"
                    stroke="#b6b183"
                    strokeWidth="2"
                    opacity=".45"
                  />
                </g>

                <g className="scene-fjord">
                  <path
                    d="m-40 418 111-133 65-30 49-76 65 58 61 109 79 75Z"
                    fill="#a7b5a2"
                  />
                  <path
                    d="m431 420 64-116 67-61 43-82 77 56 77 133 81 54v49Z"
                    fill="#a0b29f"
                  />
                  <path
                    d="m-40 570 57-272 77-107 54-91 82 106 40 134 84 113 100 94-133 34Z"
                    fill="#657e68"
                  />
                  <path
                    d="m17 298 77-107 54-91-17 184 47 92 37 109-98-65-37-112Z"
                    fill="#8e9b77"
                  />
                  <path
                    d="m148 100 82 106 40 134 84 113-92-66-31-104-68-37Z"
                    fill="#45634f"
                  />
                  <path
                    d="m840 620-91-96-57-172-55-81-44-147-75 89-31 167-64 119-94 65 172 53Z"
                    fill="#536f59"
                  />
                  <path
                    d="m593 124 44 147 55 81 57 172-93-69-37-129-51-88-55 101 5-126Z"
                    fill="#819174"
                  />
                  <path
                    d="m0 551 94-11 74 22 83-12 64 18 36 37-112 25-88 66L0 761Z"
                    fill="#3e5d4b"
                  />
                  <path
                    d="m800 577-83-13-57 30-71-2-89 30-60 49 165 17 195 94Z"
                    fill="#3e5b49"
                  />
                  <path
                    d="m0 690 85-31 94 12 73 43 59 18 50 63 35 80H0Z"
                    fill="#2e493b"
                  />
                  <path
                    d="m0 690 85-31 94 12 73 43-102-11-61 17-89 58Z"
                    fill="#6f7e58"
                  />
                  <path
                    d="m800 699-95-28-66 47-65 6-62 68-48 83h336Z"
                    fill="#304b3e"
                  />
                  <path
                    d="m800 699-95-28-66 47-65 6-27 31 86-12 79-39 88 27Z"
                    fill="#748260"
                  />
                  <path
                    d="m148 191 32 98 15 72m398-150-30 93 18 69"
                    fill="none"
                    stroke="#d2d5bb"
                    opacity=".3"
                    strokeWidth="2"
                  />
                </g>

                <g
                  className="water-lines"
                  fill="none"
                  stroke="#e0e6d0"
                  strokeWidth="1"
                >
                  <path d="M384 455h109m-124 8h65m121 34h119M60 590h143m22 8h91m91-22h91M281 660h90m-58 9h118m40 40h92M423 748h95m-143 39h89M69 626h66m586 50h104" />
                  <path
                    d="M378 520h71m-45 7h23M302 597h37m-5 111h39m-1 37h51"
                    opacity=".6"
                  />
                </g>
                <g
                  className="birds"
                  fill="none"
                  stroke="#4b6553"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M348 255q9-5 16 1 5-8 14-8M399 281q6-4 11 0 4-5 10-5" />
                </g>
              </g>
            </svg>

            <div className="art-top" aria-hidden="true">
              <span className="art-tag">
                North Atlantic
                <br />
                {current.coordinates}
              </span>
              <svg className="compass" viewBox="0 0 28 43" fill="none">
                <text
                  x="14"
                  y="9"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  N
                </text>
                <path
                  d="M14 16v25M6 29h16m-8-13-3 7h6l-3-7Z"
                  stroke="currentColor"
                  strokeWidth=".8"
                />
              </svg>
            </div>
            <div className="art-bottom" aria-hidden="true">
              <span className="art-name">{active}</span>
              <span className="art-index">
                FIG. {active === "Skerry" ? "01" : "02"} / 02
              </span>
            </div>
          </div>
          <div className="landscape-caption">
            <span>{current.description}</span>
            <span>
              62° N
              <br />A listening place
            </span>
          </div>
        </section>
      </div>

      <footer className="footer">
        <span className="footer-label">COLLECTED WITH CARE · VOL. 04</span>
        <span className="footer-message">
          There is a little more here, if you stay.
        </span>
      </footer>
    </main>
  );
}