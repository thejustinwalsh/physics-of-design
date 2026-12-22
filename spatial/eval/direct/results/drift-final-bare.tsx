import React, { useEffect, useId, useRef, useState } from "react";

type Choice = "Skerry" | "Fjord";
type Notes = Record<Choice, string>;

const recordings = {
  Skerry: {
    seconds: 523,
    location: "The outer islands",
    coordinates: "60°19′ N / 04°52′ E",
    description:
      "Small waves finding their way through stone. A distant seabird, then nothing but the sea.",
  },
  Fjord: {
    seconds: 727,
    location: "At the water’s edge",
    coordinates: "61°28′ N / 06°08′ E",
    description:
      "Water against the jetty. Wind descending from the mountain, carrying the quiet with it.",
  },
};

const choices: Choice[] = ["Skerry", "Fjord"];
const storageKey = "quiet-atlas-field-notes-v1";

function formatTime(value: number) {
  const seconds = Math.max(0, Math.floor(value));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Choice>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState<Notes>({ Skerry: "", Fjord: "" });
  const [saved, setSaved] = useState<Partial<Notes>>({});
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const tick = useRef(0);
  const id = useId().replace(/:/g, "");
  const recording = recordings[active];
  const noteHeadingId = `${id}-note-heading`;
  const noteHintId = `${id}-note-hint`;
  const paint = (name: string) => `url(#${id}-${name})`;

  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const restored: Partial<Notes> = {};
      if (value && typeof value === "object") {
        for (const choice of choices) {
          const text = (value as Record<string, unknown>)[choice];
          if (typeof text === "string") restored[choice] = text;
        }
      }
      setSaved(restored);
      setNotes({ Skerry: restored.Skerry ?? "", Fjord: restored.Fjord ?? "" });
    } catch {
      // A storage failure does not interrupt the listening preview.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    tick.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - tick.current) / 1000;
      tick.current = now;
      setElapsed(previous => Math.min(recording.seconds, previous + delta));
    }, 150);
    return () => window.clearInterval(timer);
  }, [playing, active, recording.seconds]);

  useEffect(() => {
    if (elapsed >= recording.seconds) setPlaying(false);
  }, [elapsed, recording.seconds]);

  function select(choice: Choice) {
    if (active === choice) return;
    setActive(choice);
    setElapsed(0);
    setNotice("");
  }

  function saveNote(event: React.FormEvent) {
    event.preventDefault();
    try {
      const next = { ...saved, [active]: notes[active] };
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(next);
      setNotice(`Saved · ${active}`);
    } catch {
      setNotice("Unable to save on this device. Your note is still here.");
    }
  }

  return (
    <div className="qa">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .qa {
          --paper: #f3f1e9;
          --ink: #293c37;
          --muted: #717969;
          --line: #d5d8ca;
          --rust: #b24f33;
          min-height: 100svh;
          background: var(--paper);
          color: var(--ink);
          font-family: Geist, "Geist Variable", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .qa button, .qa input, .qa textarea { font: inherit; }
        .qa button { min-width: 44px; min-height: 44px; cursor: pointer; color: inherit; }
        .qa button:focus-visible, .qa input:focus-visible, .qa textarea:focus-visible {
          outline: 2px solid var(--rust);
          outline-offset: 5px;
        }
        .qa ::selection { background: #d8dabc; }
        .qa-shell { width: 89%; max-width: 1282px; margin-inline: auto; }
        .qa-mono {
          font-family: Mono, "Geist Mono", monospace;
          font-size: 10px;
          font-weight: 400;
          line-height: 1.6;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }
        .qa-header {
          min-height: 100px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 1px solid var(--line);
        }
        .qa-brand { display: flex; align-items: center; gap: 13px; font-size: 14px; font-weight: 550; letter-spacing: -.3px; }
        .qa-brand svg { width: 31px; height: 31px; flex-shrink: 0; }
        .qa-motto { display: flex; align-items: center; gap: 11px; color: var(--muted); font-size: 9px; }
        .qa-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--rust); flex-shrink: 0; }
        .qa-edition { display: flex; justify-content: space-between; gap: 20px; padding: 29px 0 25px; color: var(--muted); font-size: 9px; }
        .qa-edition > :first-child { color: var(--rust); }
        .qa-room { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.25fr); gap: 7%; padding-bottom: 32px; }
        .qa-listening { min-width: 0; padding-top: 31px; }
        .qa h1 {
          font-size: clamp(48px, 5.4vw, 80px);
          font-weight: 430;
          letter-spacing: -.065em;
          line-height: 1.07;
          margin: 0 0 18px;
          overflow-wrap: anywhere;
        }
        .qa-subtitle {
          margin: 0 0 34px;
          font-family: News, "News Variable", Newsreader, Georgia, serif;
          font-style: italic;
          font-size: clamp(22px, 2.2vw, 31px);
          line-height: 1.35;
          color: #7b806b;
          text-wrap: pretty;
        }
        .qa-recordings { display: grid; grid-template-columns: 1fr 1fr; border-block: 1px solid var(--line); }
        .qa-track { position: relative; display: flex; align-items: center; gap: 13px; padding: 16px 0; border: 0; background: transparent; text-align: left; }
        .qa-track + .qa-track { padding-left: 22px; }
        .qa-track + .qa-track::before { content: ""; position: absolute; left: 0; height: 26px; width: 1px; background: var(--line); }
        .qa-track::after { content: ""; position: absolute; left: 0; right: 18px; bottom: -1px; height: 2px; background: var(--rust); transform: scaleX(0); transform-origin: left; transition: transform .4s ease; }
        .qa-track[aria-pressed="true"]::after { transform: scaleX(1); }
        .qa-track-number { color: #909785; font-size: 10px; letter-spacing: 0; }
        .qa-track-name { display: block; font-size: 16px; margin-bottom: 4px; }
        .qa-track-time { display: block; color: var(--muted); font-size: 10px; letter-spacing: .8px; }
        .qa-track[aria-pressed="true"] .qa-track-name, .qa-track[aria-pressed="true"] .qa-track-number { color: var(--rust); }
        .qa-transport { display: flex; align-items: center; gap: 20px; margin-top: 22px; }
        .qa-play { width: 58px; height: 58px; flex: 0 0 58px; display: grid; place-items: center; border-radius: 50%; border: 0; background: var(--ink); color: var(--paper) !important; transition: background .2s, transform .2s; }
        .qa-play svg { width: 20px; height: 20px; }
        .qa-timeline { min-width: 0; flex: 1; }
        .qa-seek { display: block; width: 100%; height: 44px; margin: 0; appearance: none; -webkit-appearance: none; cursor: pointer; background: transparent; }
        .qa-seek::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, var(--rust) var(--progress), #cfd4c5 var(--progress)); }
        .qa-seek::-webkit-slider-thumb { width: 10px; height: 10px; margin-top: -4px; border: 0; border-radius: 50%; background: var(--rust); appearance: none; -webkit-appearance: none; }
        .qa-seek::-moz-range-track { height: 2px; background: #cfd4c5; }
        .qa-seek::-moz-range-progress { height: 2px; background: var(--rust); }
        .qa-seek::-moz-range-thumb { width: 10px; height: 10px; border: 0; border-radius: 50%; background: var(--rust); }
        .qa-times { display: flex; justify-content: space-between; margin-top: -4px; color: var(--muted); font-size: 10px; letter-spacing: .6px; }
        .qa-preview { margin: 12px 0 23px 78px; color: #828976; font-size: 9px; letter-spacing: 1px; }
        .qa-description { max-width: 350px; margin: 0; font-size: 13px; line-height: 1.85; color: var(--muted); text-wrap: pretty; }
        .qa-figure { min-width: 0; margin: 0; }
        .qa-art { position: relative; height: clamp(400px, 34vw, 480px); overflow: hidden; isolation: isolate; border-radius: 160px 160px 3px 3px; background: #dfe2d3; }
        .qa-art > svg { display: block; width: 100%; height: 100%; }
        .qa-ridge, .qa-shore, .qa-sun, .qa-birds { transition: transform 1.8s cubic-bezier(.22,.61,.36,1); }
        .qa-art[data-place="Fjord"] .qa-ridge { transform: translate(-24px, -42px) scale(1.09); }
        .qa-art[data-place="Fjord"] .qa-shore { transform: translate(34px, 18px); }
        .qa-art[data-place="Fjord"] .qa-sun { transform: translate(-55px, 23px); }
        .qa-art[data-place="Fjord"] .qa-birds { transform: translate(32px, -18px); }
        .qa-ripple { animation: qa-water 9s ease-in-out infinite alternate; }
        .qa-ripple:nth-child(2) { animation-delay: -4s; }
        @keyframes qa-water { from { transform: translateX(-5px); opacity: .3; } to { transform: translateX(8px); opacity: .65; } }
        .qa-art-label { position: absolute; top: 32px; inset-inline: 16px; text-align: center; color: #65735d; font-size: 9px; letter-spacing: 2px; }
        .qa-art-bottom { position: absolute; left: 24px; right: 24px; bottom: 22px; display: flex; justify-content: space-between; gap: 10px; align-items: center; color: #edf0dc; font-size: 9px; letter-spacing: .8px; }
        .qa-presence { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
        .qa-presence i { width: 5px; height: 5px; border-radius: 50%; background: #e0e6c1; }
        .qa-presence[data-playing="true"] i { animation: qa-breathe 2.5s ease-in-out infinite; }
        @keyframes qa-breathe { 50% { opacity: .3; } }
        .qa-caption { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; color: var(--muted); font-size: 8px; letter-spacing: .9px; }
        .qa-note { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.25fr); gap: 7%; padding: 24px 0 22px; border-top: 1px solid var(--line); }
        .qa-note-heading { display: flex; align-items: baseline; gap: 16px; margin-bottom: 9px; }
        .qa-note-heading > span { color: var(--rust); }
        .qa h2 { margin: 0; font-size: 17px; font-weight: 450; letter-spacing: -.4px; }
        .qa-note-copy { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.8; }
        .qa-editor { min-width: 0; }
        .qa textarea { display: block; width: 100%; min-height: 80px; resize: vertical; border: 1px solid var(--line); border-radius: 2px; padding: 13px 16px; background: #eeeee4; color: var(--ink); font-size: 13px; line-height: 1.6; }
        .qa textarea::placeholder { color: #858d7b; }
        .qa-note-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 5px; }
        .qa-status { font-size: 11px; line-height: 1.5; color: var(--rust); overflow-wrap: anywhere; }
        .qa-save { display: inline-flex; align-items: center; justify-content: flex-end; gap: 14px; flex-shrink: 0; padding: 0 2px 0 10px; border: 0; background: transparent; font-size: 12px !important; }
        .qa-save svg { width: 16px; height: 16px; transition: transform .2s; }
        .qa-save:disabled { opacity: .5; cursor: wait; }
        .qa-footer { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 20px 0 24px; border-top: 1px solid var(--line); color: #818876; font-size: 8px; letter-spacing: 1px; }
        .qa-footer em { font-family: News, "News Variable", Newsreader, Georgia, serif; font-size: 15px; line-height: 1.4; letter-spacing: 0; text-transform: none; }
        @media (hover: hover) {
          .qa-track:hover .qa-track-name, .qa-save:hover { color: var(--rust); }
          .qa-play:hover { background: #42584b; transform: scale(1.04); }
          .qa-save:hover svg { transform: translateX(3px); }
        }
        @media (max-width: 950px) {
          .qa-shell { width: 90%; }
          .qa-room, .qa-note { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5%; }
          .qa-listening { padding-top: 20px; }
          .qa-art { height: 440px; border-radius: 125px 125px 3px 3px; }
          .qa-subtitle { margin-bottom: 28px; }
          .qa-track { gap: 9px; }
          .qa-track + .qa-track { padding-left: 15px; }
          .qa-art-bottom { left: 16px; right: 16px; font-size: 8px; letter-spacing: .3px; }
          .qa-caption { font-size: 7px; letter-spacing: .65px; }
        }
        @media (max-width: 650px) {
          .qa-shell { width: auto; margin-inline: 24px; }
          .qa-header { min-height: 78px; gap: 16px; }
          .qa-brand { font-size: 12px; gap: 9px; line-height: 1.4; }
          .qa-brand svg { width: 25px; height: 25px; }
          .qa-brand span { max-width: 126px; }
          .qa-motto { max-width: 125px; font-size: 7px; letter-spacing: .9px; gap: 7px; }
          .qa-edition { padding: 23px 0 22px; font-size: 8px; letter-spacing: .8px; gap: 12px; align-items: baseline; }
          .qa-edition > :last-child { max-width: 116px; text-align: right; font-size: 7px; }
          .qa-room { grid-template-columns: minmax(0, 1fr); gap: 27px; padding-bottom: 25px; }
          .qa-listening { padding-top: 0; }
          .qa h1 { font-size: clamp(46px, 12.8vw, 70px); margin-bottom: 13px; letter-spacing: -.06em; }
          .qa-subtitle { font-size: clamp(21px, 5.9vw, 29px); margin-bottom: 24px; line-height: 1.35; }
          .qa-track { padding-block: 13px; }
          .qa-track + .qa-track { padding-left: 22px; }
          .qa-transport { margin-top: 18px; gap: 18px; }
          .qa-preview { margin: 12px 0 18px 76px; font-size: 8px; }
          .qa-description { font-size: 12px; line-height: 1.8; max-width: 100%; }
          .qa-art { height: 318px; border-radius: 135px 135px 3px 3px; }
          .qa-art-label { top: 29px; font-size: 8px; letter-spacing: 1.7px; }
          .qa-art-bottom { bottom: 18px; }
          .qa-caption { font-size: 7px; flex-wrap: wrap; row-gap: 3px; }
          .qa-note { grid-template-columns: minmax(0, 1fr); gap: 17px; padding: 22px 0 19px; }
          .qa-note-heading { margin-bottom: 7px; }
          .qa-note-copy { font-size: 11px; }
          .qa textarea { min-height: 88px; }
          .qa-footer { font-size: 7px; letter-spacing: .6px; padding-block: 18px 23px; }
          .qa-footer em { font-size: 13px; text-align: right; }
        }
        @media (max-width: 359px) {
          .qa-shell { margin-inline: 18px; }
          .qa-edition { flex-wrap: wrap; }
          .qa-edition > :last-child { max-width: none; text-align: left; }
          .qa-note-actions { flex-wrap: wrap; }
        }
        @media (prefers-reduced-motion: reduce) {
          .qa *, .qa *::before, .qa *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="qa-shell">
        <header className="qa-header">
          <div className="qa-brand">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M3 23 11 7l5 10 5-6 8 12M3 27h26M11 7v20M21 11v16" />
              <circle cx="25" cy="6" r="1.7" fill="currentColor" stroke="none" />
            </svg>
            <span>A collection of elsewhere.</span>
          </div>
          <div className="qa-motto qa-mono">
            <span className="qa-dot" />
            <span>Made for slowing down</span>
          </div>
        </header>

        <main>
          <div className="qa-edition qa-mono">
            <span>Volume 04 · North Atlantic</span>
            <span>Two places. One open sea.</span>
          </div>

          <section className="qa-room" aria-label="Listening library">
            <div className="qa-listening">
              <h1>{title}</h1>
              <p className="qa-subtitle">A little closer to somewhere else.</p>

              <div className="qa-recordings" role="group" aria-label="Choose a recording">
                {choices.map((choice, index) => (
                  <button
                    key={choice}
                    className="qa-track"
                    type="button"
                    aria-label={choice}
                    aria-pressed={active === choice}
                    onClick={() => select(choice)}
                  >
                    <span className="qa-track-number qa-mono">0{index + 1}</span>
                    <span>
                      <span className="qa-track-name">{choice}</span>
                      <span className="qa-track-time qa-mono">{formatTime(recordings[choice].seconds)}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="qa-transport">
                <button
                  type="button"
                  className="qa-play"
                  aria-label={playing ? "Pause recording" : "Play recording"}
                  onClick={() => {
                    if (elapsed >= recording.seconds) setElapsed(0);
                    setPlaying(value => !value);
                  }}
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    {playing ? (
                      <>
                        <rect x="5" y="4" width="3" height="12" rx=".6" />
                        <rect x="12" y="4" width="3" height="12" rx=".6" />
                      </>
                    ) : (
                      <path d="M6 3.8a.7.7 0 0 1 1.06-.6l9 6.2a.7.7 0 0 1 0 1.2l-9 6.2A.7.7 0 0 1 6 16.2Z" />
                    )}
                  </svg>
                </button>
                <div className="qa-timeline">
                  <input
                    className="qa-seek"
                    type="range"
                    min={0}
                    max={recording.seconds}
                    step={1}
                    value={Math.floor(elapsed)}
                    onChange={event => setElapsed(Number(event.target.value))}
                    aria-label={`Recording progress for ${active}`}
                    aria-valuetext={`${formatTime(elapsed)} of ${formatTime(recording.seconds)}`}
                    style={{ "--progress": `${(elapsed / recording.seconds) * 100}%` } as React.CSSProperties}
                  />
                  <div className="qa-times qa-mono">
                    <span>{formatTime(elapsed)}</span>
                    <span>{formatTime(recording.seconds)}</span>
                  </div>
                </div>
              </div>
              <p className="qa-preview qa-mono">A silent listening preview</p>
              <p className="qa-description">{recording.description}</p>
            </div>

            <figure className="qa-figure">
              <div className="qa-art" data-place={active}>
                <svg
                  viewBox="0 0 600 480"
                  preserveAspectRatio="xMidYMid slice"
                  role="img"
                  aria-label={active === "Skerry" ? "An ochre sun above rocky outer islands and a quiet green sea." : "An ochre sun sinking behind steep fjord mountains and still green water."}
                >
                  <defs>
                    <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
                      <stop stopColor="#e3e5d7" />
                      <stop offset="1" stopColor="#cad4c0" />
                    </linearGradient>
                    <linearGradient id={`${id}-sea`} x1="0" y1="0" x2=".7" y2="1">
                      <stop stopColor="#94aaa1" />
                      <stop offset="1" stopColor="#507569" />
                    </linearGradient>
                    <linearGradient id={`${id}-rock`} x1="0" y1="0" x2=".7" y2="1">
                      <stop stopColor="#626d4a" />
                      <stop offset="1" stopColor="#344b3b" />
                    </linearGradient>
                    <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
                      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch" />
                      <feColorMatrix type="saturate" values="0" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope=".11" />
                      </feComponentTransfer>
                      <feBlend in="SourceGraphic" mode="multiply" />
                    </filter>
                  </defs>
                  <g filter={paint("grain")}>
                    <path fill={paint("sky")} d="M0 0h600v480H0z" />
                    <circle className="qa-sun" cx="410" cy="132" r="43" fill="#bd7650" />
                    <path fill="#b5c1aa" d="m-30 264 75-40 36 7 66-48 41 17 54-18 58 41 52-14 49 30 62-16 63 29 80-15v158H-30Z" />
                    <g className="qa-ridge">
                      <path fill="#8b9c81" d="m-45 271 88-22 67-72 29 8 63-57 52 16 52 75 57 12 35 33 59-37 51 20 34-17 92 55v98H-45Z" />
                      <path fill="#a7b296" d="m110 177 29 8 63-57 52 16-26 7-19 29-30-9-24 18-17 1-25 25-39 17Z" />
                      <path fill="#73886e" d="m-30 281 77-29 62-12 66 20 48-5 55 16 56-12 55 14 53-26 50 18 48-14 71 36v92H-30Z" />
                    </g>
                    <path fill={paint("sea")} d="M0 288c84-10 140-4 211 0s150-5 211-4 124 11 178 5v191H0Z" />
                    <g fill="none" stroke="#dce2cc" strokeWidth="1">
                      <path className="qa-ripple" d="M275 313h87m-64 8h43m77-20h66M98 340h80m-25 8h45m156 24h92" />
                      <path className="qa-ripple" d="M336 413h67m-112 13h48m134-79h53M39 393h76m335 57h83" />
                    </g>
                    <g className="qa-shore">
                      <path fill="#7c8665" d="m-38 329 58-25 39-6 35-39 33-9 23 17 34 1 24 19 38 9 37 23 64 13 32 13-34 13-128 13-154 30-101-7Z" />
                      <path fill={paint("rock")} d="m-35 339 52-20 47-5 34-37 29-9 19 18 35-4 35 26 37 9 41 16 43 4 42 11-38 14-109 8-63 16-104 15-100-5Z" />
                      <path fill="#aaac7d" d="m19 319 45-5 34-37 29-9-17 19-5 17-28 9-11 13-27 4-42 17-28-8Z" />
                      <path fill="#384e3e" d="m-36 431 63-16 41 6 56-17 38 12 29-1 38 27 59 16 49 34H-36Z" />
                      <path fill="#5c6e49" d="m-12 428 39-13 41 6 56-17 38 12-43 3-23 10-31 3-37-5-40 17Z" />
                      <path fill="#273f35" d="m-10 473 60-20 45 9 39-7 43 19 65 18H-10Z" />
                      <g fill="none" stroke="#a4ad83" strokeWidth="1" opacity=".65">
                        <path d="m58 447-2-15m1 8-6-5m6 2 4-6M83 448l3-19m-2 11 6-5m-5 2-5-5M131 464l-2-17m1 8 5-6" />
                      </g>
                    </g>
                    <g className="qa-birds" fill="none" stroke="#5a6a56" strokeWidth="1.4" strokeLinecap="round">
                      <path d="M117 108q6-5 11 0 5-5 10-2M146 96q4-3 7 0 4-3 7-1" />
                    </g>
                  </g>
                </svg>
                <span className="qa-art-label qa-mono">An impression of a place</span>
                <div className="qa-art-bottom qa-mono">
                  <span>{recording.coordinates}</span>
                  <span className="qa-presence" data-playing={playing}>
                    <i aria-hidden="true" />
                    {playing ? "Listening" : "Still here"}
                  </span>
                </div>
              </div>
              <figcaption className="qa-caption qa-mono">
                <span>0{active === "Skerry" ? "1" : "2"} / {recording.location}</span>
                <span>North Atlantic, Norway</span>
              </figcaption>
            </figure>
          </section>

          <section className="qa-note" aria-labelledby={noteHeadingId}>
            <div>
              <div className="qa-note-heading">
                <span className="qa-mono" aria-hidden="true">↳</span>
                <h2 id={noteHeadingId}>Leave a field note.</h2>
              </div>
              <p className="qa-note-copy" id={noteHintId}>
                A thought, a feeling, a place it takes you.<br />
                Kept on this device, just for you.
              </p>
            </div>

            <form className="qa-editor" onSubmit={saveNote}>
              <textarea
                aria-label={`Field note for ${active}`}
                aria-describedby={noteHintId}
                placeholder={`What do you notice in ${active}?`}
                value={notes[active]}
                disabled={!ready}
                onChange={event => {
                  setNotes(previous => ({ ...previous, [active]: event.target.value }));
                  setNotice("");
                }}
              />
              <div className="qa-note-actions">
                <span className="qa-status" role="status" aria-live="polite">
                  {notice || (saved[active] !== undefined && saved[active] === notes[active]
                    ? `Saved · ${active}`
                    : `Your note for ${active}`)}
                </span>
                <button className="qa-save" type="submit" aria-label="Save field note" disabled={!ready}>
                  Save field note
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                    <path d="M3 10h13m-5-5 5 5-5 5" />
                  </svg>
                </button>
              </div>
            </form>
          </section>
        </main>

        <footer className="qa-footer qa-mono">
          <span>Collected with care · Vol. 04</span>
          <em>There is no hurry here.</em>
        </footer>
      </div>
    </div>
  );
}