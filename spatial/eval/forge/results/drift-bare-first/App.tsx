import React, { useEffect, useId, useState } from "react";

type Recording = "Skerry" | "Fjord";

const recordings: Record<Recording, { duration: number; subtitle: string; coordinates: string; description: string; note: string }> = {
  Skerry: {
    duration: 523,
    subtitle: "Water against the outer islands",
    coordinates: "62°04′ N  ·  06°47′ W",
    description: "A low tide, a loose stone, and the sea finding its way back.",
    note: "Sheltered behind the rocks. Small waves arrive from somewhere beyond the fog.",
  },
  Fjord: {
    duration: 727,
    subtitle: "Still water beneath the mountains",
    coordinates: "61°57′ N  ·  06°51′ W",
    description: "Wind travels down the valley. The water barely answers.",
    note: "At the mouth of the valley. A distant bird, then a long stretch of quiet.",
  },
};

function formatTime(seconds: number) {
  const value = Math.floor(seconds);
  return `${Math.floor(value / 60).toString().padStart(2, "0")}:${(value % 60).toString().padStart(2, "0")}`;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {playing ? (
        <>
          <path d="M6 4v12M14 4v12" stroke="currentColor" strokeWidth="3" />
        </>
      ) : (
        <path d="m7 4 9 6-9 6V4Z" fill="currentColor" />
      )}
    </svg>
  );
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
  const uid = useId().replace(/:/g, "");
  const current = recordings[active];
  const progress = (elapsed / current.duration) * 100;

  useEffect(() => {
    try {
      const stored = localStorage.getItem("quiet-atlas-field-notes");
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotes({
          Skerry: typeof parsed.Skerry === "string" ? parsed.Skerry : recordings.Skerry.note,
          Fjord: typeof parsed.Fjord === "string" ? parsed.Fjord : recordings.Fjord.note,
        });
      }
    } catch {
      // Notes remain editable when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => Math.min(value + 0.25, current.duration));
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing, current.duration]);

  useEffect(() => {
    if (elapsed >= current.duration) setPlaying(false);
  }, [elapsed, current.duration]);

  function selectRecording(recording: Recording) {
    if (recording === active) return;
    setActive(recording);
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
      setSaveError(true);
      setSavedFor(null);
    }
  }

  return (
    <main className="atlas">
      <style>{`
        @font-face { font-family: AtlasFallback; src: local("Georgia"); }
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f2e9; }
        button, textarea, input { font: inherit; }
        button { cursor: pointer; }
        button, input, textarea { -webkit-tap-highlight-color: transparent; }
        button { min-height: 44px; min-width: 44px; }
        button:focus-visible, input:focus-visible, textarea:focus-visible {
          outline: 2px solid #a9472d; outline-offset: 5px;
        }
        ::selection { background: #d8dbbc; color: #27372e; }
        .atlas {
          --paper: #f4f2e9; --ink: #293c32; --muted: #747a6e; --line: #d9dace;
          --rust: #a9472d;
          color: var(--ink);
          font-family: "Geist", "Geist Variable", sans-serif;
          -webkit-font-smoothing: antialiased;
          min-height: 100svh;
          padding: 0 clamp(22px, 4.6vw, 76px);
        }
        .masthead {
          min-height: 105px; display: flex; align-items: center;
          justify-content: space-between; gap: 24px; border-bottom: 1px solid var(--line);
        }
        .brand { display: flex; align-items: center; gap: 11px; font-size: 15px; font-weight: 550; letter-spacing: -.4px; }
        .brand-mark { width: 29px; height: 29px; }
        .edition, .eyebrow, .mono, .landscape-caption, .footer {
          font-family: "Mono", "Geist Mono", monospace;
          font-size: 10px; letter-spacing: 1.4px; line-height: 1.6;
        }
        .edition { color: var(--muted); text-transform: uppercase; text-align: right; }
        .edition span { color: var(--ink); }
        .layout {
          display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr);
          gap: clamp(36px, 6vw, 94px); padding: 49px 0 41px;
          max-width: 1440px; margin: 0 auto;
        }
        .listening-room { min-width: 0; padding-top: 7px; }
        .eyebrow { text-transform: uppercase; display: flex; gap: 11px; align-items: center; }
        .status-dot { width: 6px; height: 6px; border-radius: 100%; background: var(--rust); flex-shrink: 0; }
        h1 { font-size: clamp(52px, 5.9vw, 88px); line-height: 1.02; letter-spacing: -.075em; font-weight: 430; margin: 24px 0 21px; overflow-wrap: anywhere; }
        .intro { color: #72786c; font-size: 15px; line-height: 1.8; max-width: 295px; margin: 0; }
        .italic { font-family: "News", "Newsreader", "News Variable", Georgia, serif; font-style: italic; }
        .intro .italic { color: var(--ink); font-size: 19px; }
        .recordings { margin-top: 38px; }
        .section-label { font-size: 10px; color: var(--muted); letter-spacing: 1.6px; text-transform: uppercase; margin-bottom: 12px; }
        .recording {
          width: 100%; display: grid; grid-template-columns: 28px 1fr auto;
          gap: 12px; align-items: center; text-align: left; border: 0;
          border-top: 1px solid var(--line); padding: 17px 13px 17px 8px;
          color: var(--ink); background: transparent; transition: background .25s;
        }
        .recording:last-child { border-bottom: 1px solid var(--line); }
        .recording:hover { background: #eaeadd; }
        .recording.selected { background: #e8e9dc; }
        .track-num { font-family: "Mono", "Geist Mono", monospace; font-size: 10px; color: #8c9183; }
        .selected .track-num { color: var(--rust); }
        .track-name { font-size: 17px; letter-spacing: -.4px; display: block; }
        .track-subtitle { display: block; color: var(--muted); font-size: 11px; margin-top: 5px; line-height: 1.5; }
        .track-right { display: flex; align-items: center; gap: 13px; }
        .track-duration { font-family: "Mono", "Geist Mono", monospace; font-size: 11px; color: #737a6d; }
        .track-indicator { width: 11px; display: flex; gap: 2px; align-items: center; height: 16px; }
        .track-indicator i { width: 2px; background: var(--rust); height: 5px; }
        .track-indicator i:nth-child(2) { height: 12px; }
        .track-indicator i:nth-child(3) { height: 8px; }
        .is-playing .track-indicator i { animation: meter 1.3s ease-in-out infinite alternate; }
        .is-playing .track-indicator i:nth-child(2) { animation-delay: -.6s; }
        .is-playing .track-indicator i:nth-child(3) { animation-delay: -.9s; }
        .player { display: flex; gap: 19px; align-items: center; margin-top: 25px; }
        .play-button {
          border: 1px solid var(--ink); background: var(--ink); color: var(--paper);
          width: 56px; height: 56px; flex-shrink: 0; border-radius: 50%;
          display: grid; place-items: center; transition: background .2s, transform .2s;
        }
        .play-button:hover { background: #415445; transform: scale(1.04); }
        .playback { flex: 1; min-width: 0; }
        .playback-meta { display: flex; justify-content: space-between; gap: 10px; font-size: 10px; font-family: "Mono", "Geist Mono", monospace; color: var(--muted); }
        .playback-meta .now-playing { color: var(--ink); }
        .seek { width: 100%; display: block; appearance: none; -webkit-appearance: none; background: transparent; height: 28px; margin: 4px 0 -7px; cursor: pointer; }
        .seek::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, #a9472d var(--progress), #d2d5c7 var(--progress)); }
        .seek::-moz-range-track { height: 2px; background: #d2d5c7; }
        .seek::-moz-range-progress { height: 2px; background: #a9472d; }
        .seek::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; background: #a9472d; border: 3px solid var(--paper); width: 12px; height: 12px; border-radius: 50%; margin-top: -5px; }
        .seek::-moz-range-thumb { background: #a9472d; border: 3px solid var(--paper); width: 6px; height: 6px; border-radius: 50%; }
        .simulation { color: #8a8e80; font-size: 10px; margin: 12px 0 0 75px; }
        .field-note { margin-top: 34px; }
        .note-heading { display: flex; justify-content: space-between; gap: 12px; align-items: center; margin-bottom: 9px; }
        .note-heading label { font-size: 10px; letter-spacing: 1.6px; text-transform: uppercase; }
        .note-heading span { font-size: 10px; color: var(--muted); }
        textarea {
          display: block; width: 100%; resize: vertical; min-height: 84px;
          padding: 12px 14px; border: 1px solid #d7d9cb; border-radius: 2px;
          background: #eeeee3; color: #5c6858; font-size: 13px; line-height: 1.7;
        }
        .note-bottom { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 8px; min-height: 44px; flex-wrap: wrap; }
        .save-button { display: inline-flex; align-items: center; gap: 10px; border: 0; padding: 0 6px 0 0; background: transparent; color: var(--ink); font-size: 12px; }
        .save-button:hover { color: var(--rust); }
        .save-message { font-family: "Mono", "Geist Mono", monospace; font-size: 10px; color: #68735e; }
        .save-error { color: var(--rust); font-size: 11px; }
        .visual-column { min-width: 0; }
        .landscape {
          position: relative; background: #dee2d4; aspect-ratio: .855; overflow: hidden;
          width: 100%; isolation: isolate;
        }
        .landscape > svg { display: block; width: 100%; height: 100%; }
        .art-top { position: absolute; inset: 23px 24px auto; display: flex; justify-content: space-between; align-items: flex-start; gap: 15px; }
        .art-tag { font-size: 9px; font-family: "Mono", "Geist Mono", monospace; letter-spacing: 1.8px; color: #4f6255; text-transform: uppercase; line-height: 1.7; }
        .compass { width: 33px; height: 43px; color: #607365; }
        .art-bottom { position: absolute; bottom: 24px; left: 24px; right: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; color: #e4e8d5; }
        .art-name { font-family: "News", "Newsreader", "News Variable", Georgia, serif; font-size: clamp(42px, 4.6vw, 68px); font-style: italic; letter-spacing: -2px; line-height: 1; }
        .art-index { font-family: "Mono", "Geist Mono", monospace; font-size: 10px; letter-spacing: 1px; }
        .landscape-caption { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; color: var(--muted); font-size: 9px; letter-spacing: .65px; padding-top: 14px; }
        .landscape-caption span:last-child { text-align: right; }
        .scene-skerry, .scene-fjord { transition: opacity 1.2s ease, transform 1.6s cubic-bezier(.2,.65,.3,1); transform-origin: center; }
        .scene-skerry { opacity: 1; transform: translateY(0); }
        .scene-fjord { opacity: 0; transform: translateY(18px); }
        .fjord .scene-skerry { opacity: 0; transform: translateY(14px); }
        .fjord .scene-fjord { opacity: 1; transform: translateY(0); }
        .water-lines { animation: water-drift 12s ease-in-out infinite alternate; }
        .bird { animation: bird-drift 16s ease-in-out infinite alternate; }
        .footer { display: flex; justify-content: space-between; gap: 20px; border-top: 1px solid var(--line); padding: 20px 0 24px; font-size: 9px; color: var(--muted); letter-spacing: .7px; }
        .footer-message { font-family: "News", "Newsreader", "News Variable", Georgia, serif; font-style: italic; font-size: 15px; letter-spacing: 0; color: #64705f; }
        @keyframes water-drift { from { transform: translateX(-3px); } to { transform: translateX(5px); } }
        @keyframes bird-drift { from { transform: translate(0, 0); } to { transform: translate(13px, -5px); } }
        @keyframes meter { from { transform: scaleY(.45); } to { transform: scaleY(1); } }
        @media (min-width: 1500px) { .masthead, .footer { max-width: 1440px; margin-inline: auto; } }
        @media (max-width: 1050px) {
          .layout { gap: 32px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .landscape { aspect-ratio: .68; }
          h1 { font-size: clamp(50px, 6.4vw, 70px); }
          .track-subtitle { max-width: 160px; }
          .track-right { gap: 7px; }
          .art-top, .art-bottom { left: 18px; right: 18px; }
        }
        @media (max-width: 700px) {
          .masthead { min-height: 82px; gap: 12px; }
          .edition { font-size: 8px; letter-spacing: .7px; }
          .brand { font-size: 13px; gap: 7px; }
          .brand-mark { width: 25px; height: 25px; }
          .layout { grid-template-columns: minmax(0, 1fr); padding-top: 32px; gap: 30px; }
          .listening-room { padding-top: 0; }
          h1 { font-size: clamp(54px, 12vw, 78px); margin-top: 20px; }
          .intro { max-width: 330px; font-size: 14px; }
          .recordings { margin-top: 27px; }
          .track-subtitle { max-width: none; }
          .field-note { margin-top: 27px; }
          .landscape { aspect-ratio: 1.04; }
          .art-name { font-size: 49px; }
          .landscape-caption { font-size: 8px; }
          .footer { align-items: center; font-size: 8px; }
          .footer-message { font-size: 13px; text-align: right; max-width: 145px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <header className="masthead">
        <div className="brand">
          <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M3 19 10 8l6 11 6-7 7 11M3 25h26M4 29h24" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="23" cy="6" r="2" fill="currentColor" />
          </svg>
          <span>A collection of elsewhere.</span>
        </div>
        <div className="edition">Volume 04<br /><span>North Atlantic</span></div>
      </header>

      <div className="layout">
        <section className="listening-room" aria-label="Listening library">
          <div className="eyebrow"><span className="status-dot" /> Field recordings / 2026</div>
          <h1>{title}</h1>
          <p className="intro">Places to return to.<br />A small library for <span className="italic">listening closely.</span></p>

          <div className="recordings" aria-label="Choose a recording">
            <div className="section-label">Two studies of water</div>
            {(["Skerry", "Fjord"] as Recording[]).map((name, index) => (
              <button
                key={name}
                type="button"
                className={`recording ${active === name ? "selected" : ""} ${active === name && playing ? "is-playing" : ""}`}
                aria-label={name}
                aria-pressed={active === name}
                onClick={() => selectRecording(name)}
              >
                <span className="track-num">{active === name ? "↗" : `0${index + 1}`}</span>
                <span><span className="track-name">{name}</span><span className="track-subtitle">{recordings[name].subtitle}</span></span>
                <span className="track-right">
                  {active === name && <span className="track-indicator" aria-hidden="true"><i /><i /><i /></span>}
                  <span className="track-duration">{formatTime(recordings[name].duration)}</span>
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
              <PlayIcon playing={playing} />
            </button>
            <div className="playback">
              <div className="playback-meta">
                <span className="now-playing">{playing ? "Listening" : "Ready to listen"} · {active}</span>
                <span>{formatTime(elapsed)} / {formatTime(current.duration)}</span>
              </div>
              <input
                className="seek"
                type="range"
                min="0"
                max={current.duration}
                step="1"
                value={elapsed}
                aria-label="Recording progress"
                aria-valuetext={`${formatTime(elapsed)} of ${formatTime(current.duration)}`}
                style={{ "--progress": `${progress}%` } as React.CSSProperties}
                onChange={(event) => setElapsed(Number(event.target.value))}
              />
            </div>
          </div>
          <p className="simulation">A silent listening preview. Take your time.</p>

          <div className="field-note">
            <div className="note-heading">
              <label htmlFor={`${uid}-note`}>Your field note</label>
              <span>A thought to keep.</span>
            </div>
            <textarea
              id={`${uid}-note`}
              value={notes[active]}
              spellCheck
              onChange={(event) => {
                setNotes((previous) => ({ ...previous, [active]: event.target.value }));
                setSavedFor(null);
                setSaveError(false);
              }}
            />
            <div className="note-bottom">
              <button className="save-button" type="button" aria-label="Save field note" onClick={saveNote}>
                <svg width="15" height="17" viewBox="0 0 15 17" fill="none" aria-hidden="true">
                  <path d="M3 2h9v13l-4.5-3L3 15V2Z" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                Save field note
              </button>
              <span role="status" className={saveError ? "save-error" : "save-message"}>
                {saveError ? "Couldn’t save. Please try again." : savedFor === active ? `Saved · ${active}` : "Kept on this device"}
              </span>
            </div>
          </div>
        </section>

        <section className="visual-column" aria-label={`${active} landscape`}>
          <div className={`landscape ${active === "Fjord" ? "fjord" : ""}`}>
            <svg viewBox="0 0 800 930" preserveAspectRatio="xMidYMid slice" role="img" aria-label={active === "Skerry" ? "An illustrated Atlantic skerry: dark weathered islands in pale green water beneath a misty sky." : "An illustrated Atlantic fjord: steep layered mountains meeting a narrow, quiet inlet."}>
              <defs>
                <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2=".4" y2="1">
                  <stop offset="0" stopColor="#dfe2d2" /><stop offset="1" stopColor="#c8d4c5" />
                </linearGradient>
                <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2=".3" y2="1">
                  <stop stopColor="#a8c0b2" /><stop offset=".52" stopColor="#86a79a" /><stop offset="1" stopColor="#577d71" />
                </linearGradient>
                <linearGradient id={`${uid}-rock`} x1="0" y1="0" x2=".7" y2="1">
                  <stop stopColor="#5a705b" /><stop offset="1" stopColor="#283f36" />
                </linearGradient>
                <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer><feFuncA type="linear" slope=".16" /></feComponentTransfer>
                  <feBlend in="SourceGraphic" mode="multiply" />
                </filter>
              </defs>
              <g filter={`url(#${uid}-grain)`}>
                <path fill={`url(#${uid}-sky)`} d="M0 0h800v930H0z" />
                <circle cx="584" cy="213" r="57" fill="#eeebd6" opacity=".72" />
                <path d="M0 403c130-9 222 5 363 1s280-18 437-9v535H0Z" fill={`url(#${uid}-sea)`} />
                <g className="scene-skerry">
                  <path d="m-50 401 88-54 84 5 65-27 88 36 66 4 74 37 135 12H-50Z" fill="#9cad9b" />
                  <path d="m506 403 58-33 50 7 69-24 53 24 97 7v42Z" fill="#a6b5a2" />
                  <path d="m-50 539 98-29 46-51 67 6 40-23 74 30 80 6 59 39 112 18 28 22-149 31-249-5Z" fill="#426052" />
                  <path d="m-15 521 65-11 44-51 67 6 40-23 74 30 80 6 32 23-130-6-55 16-92-9-32 31Z" fill="#7d8b65" />
                  <path d="m94 459 16 54-28 32m119-103-25 54 24 64m74-88-13 32 47 39m46-65-17 45 34 27" stroke="#263f34" strokeWidth="2" opacity=".45" fill="none" />
                  <path d="m481 659 35-17 26-3 23-21 53 3 30 22 66 2 32 25-83 17-108-2Z" fill="#38564a" />
                  <path d="m516 642 26-3 23-21 53 3 30 22-56-6-34 15Z" fill="#89916b" />
                  <path d="m-60 866 92-97 85-9 51-67 73 8 30-28 66 36 49 57 75 34 28 63 70 67H-60Z" fill={`url(#${uid}-rock)`} />
                  <path d="m32 769 85-9 51-67 73 8 30-28 66 36 49 57-79-26-61 17-37-30-72 45-65 4-58 42Z" fill="#77805a" />
                  <path d="m168 693 13 54-58 80-10 103m158-257-25 84 30 60-15 113m76-221-30 31 33 82 59 45" stroke="#223b31" strokeWidth="3" opacity=".52" fill="none" />
                  <path d="m172 754-33 63m107-60-25 50m86-67 13 42" stroke="#b1ad7f" strokeWidth="2" opacity=".4" />
                </g>
                <g className="scene-fjord">
                  <path d="m-40 418 111-133 65-30 49-76 65 58 61 109 79 75Z" fill="#a7b5a2" />
                  <path d="m431 420 64-116 67-61 43-82 77 56 77 133 81 54v49Z" fill="#a0b29f" />
                  <path d="m-40 570 57-272 77-107 54-91 82 106 40 134 84 113 100 94-133 34Z" fill="#657e68" />
                  <path d="m17 298 77-107 54-91-17 184 47 92 37 109-98-65-37-112Z" fill="#8e9b77" />
                  <path d="m148 100 82 106 40 134 84 113-92-66-31-104-68-37Z" fill="#45634f" />
                  <path d="m840 620-91-96-57-172-55-81-44-147-75 89-31 167-64 119-94 65 172 53Z" fill="#536f59" />
                  <path d="m593 124 44 147 55 81 57 172-93-69-37-129-51-88-55 101 5-126Z" fill="#819174" />
                  <path d="m0 560 94-11 74 22 83-12 64 18 36 37-112 25-88 66L0 770Z" fill="#3e5d4b" />
                  <path d="m800 596-83-13-57 30-71-2-89 30-60 49 165 17 195 94Z" fill="#3e5b49" />
                  <path d="m0 745 85-31 94 12 73 43 59 18 50 63 35 80H0Z" fill="#2e493b" />
                  <path d="m0 745 85-31 94 12 73 43-102-11-61 17-89 58Z" fill="#6f7e58" />
                  <path d="m800 754-95-28-66 47-65 6-62 68-48 83h336Z" fill="#304b3e" />
                  <path d="m800 754-95-28-66 47-65 6-27 31 86-12 79-39 88 27Z" fill="#748260" />
                  <path d="m148 191 32 98 15 72m398-150-30 93 18 69" fill="none" stroke="#d2d5bb" opacity=".3" strokeWidth="2" />
                </g>
                <g className="water-lines" fill="none" stroke="#d5e0ca" strokeWidth="1" opacity=".44">
                  <path d="M384 460h109m-124 8h65m121 34h119M60 606h143m22 8h91m91-22h91M281 683h90m-58 9h118m40 49h92M423 798h95m-143 39h89m27 29h89M69 646h66m586 50h104" />
                  <path d="M378 525h71m-45 7h23M302 613h37m-5 118h39m-1 37h51m-28 125h53" opacity=".65" />
                </g>
                <g className="bird" fill="none" stroke="#4c6555" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M348 255q9-5 16 1 5-8 14-8M399 281q6-4 11 0 4-5 10-5" />
                </g>
              </g>
            </svg>
            <div className="art-top" aria-hidden="true">
              <span className="art-tag">North Atlantic<br />{current.coordinates}</span>
              <svg className="compass" viewBox="0 0 33 43" fill="none">
                <text x="16.5" y="9" textAnchor="middle" fill="currentColor" fontSize="8" fontFamily="monospace">N</text>
                <path d="M16.5 16v25M8 29h17m-8.5-13-3 7h6l-3-7Z" stroke="currentColor" strokeWidth=".8" />
              </svg>
            </div>
            <div className="art-bottom" aria-hidden="true">
              <span className="art-name">{active}</span>
              <span className="art-index">FIG. {active === "Skerry" ? "01" : "02"} / 02</span>
            </div>
          </div>
          <div className="landscape-caption">
            <span>{current.description}</span>
            <span>62° N<br />A listening place</span>
          </div>
        </section>
      </div>

      <footer className="footer">
        <span>COLLECTED WITH CARE · VOL. 04</span>
        <span className="footer-message">There is a little more here, if you stay.</span>
      </footer>
    </main>
  );
}