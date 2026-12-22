import React, { useEffect, useRef, useState } from "react";

type Recording = "Skerry" | "Fjord";

const recordings: Record<Recording, { seconds: number; location: string; description: string; coordinates: string }> = {
  Skerry: {
    seconds: 523,
    location: "The outer islands",
    description: "Small waves finding their way through stone. A distant seabird, then nothing but the sea.",
    coordinates: "60°19′ N / 04°52′ E",
  },
  Fjord: {
    seconds: 727,
    location: "At the water’s edge",
    description: "Water against the jetty. Wind descending from the mountain, carrying the quiet with it.",
    coordinates: "61°28′ N / 06°08′ E",
  },
};

function time(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {playing ? <><rect x="5" y="4" width="3" height="12" rx=".6" /><rect x="12" y="4" width="3" height="12" rx=".6" /></> : <path d="M6 3.8a.7.7 0 0 1 1.06-.6l10 6.2a.7.7 0 0 1 0 1.2l-10 6.2A.7.7 0 0 1 6 16.2Z" />}
    </svg>
  );
}

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState<Record<Recording, string>>({ Skerry: "", Fjord: "" });
  const [savedNotes, setSavedNotes] = useState<Partial<Record<Recording, string>>>({});
  const [notice, setNotice] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const lastTick = useRef(0);
  const recording = recordings[active];
  const isSaved = savedNotes[active] !== undefined && savedNotes[active] === notes[active];

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("quiet-atlas-field-notes-v1") || "{}");
      const restored: Partial<Record<Recording, string>> = {};
      for (const choice of ["Skerry", "Fjord"] as const) {
        if (typeof stored?.[choice] === "string") restored[choice] = stored[choice];
      }
      setSavedNotes(restored);
      setNotes({ Skerry: restored.Skerry || "", Fjord: restored.Fjord || "" });
    } catch {
      // Listening and writing remain available when local storage is unavailable.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    lastTick.current = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - lastTick.current) / 1000;
      lastTick.current = now;
      setElapsed(previous => {
        const next = previous + delta;
        return Math.min(next, recording.seconds);
      });
    }, 200);
    return () => window.clearInterval(interval);
  }, [playing, recording.seconds]);

  useEffect(() => {
    if (elapsed >= recording.seconds) setPlaying(false);
  }, [elapsed, recording.seconds]);

  function select(choice: Recording) {
    if (choice === active) return;
    setActive(choice);
    setElapsed(0);
    setNotice("");
  }

  function togglePlayback() {
    if (elapsed >= recording.seconds) setElapsed(0);
    setPlaying(value => !value);
  }

  function saveNote() {
    const next = { ...savedNotes, [active]: notes[active] };
    try {
      localStorage.setItem("quiet-atlas-field-notes-v1", JSON.stringify(next));
      setSavedNotes(next);
      setNotice(`Saved · ${active}`);
    } catch {
      setNotice("Couldn’t save on this device. Your note is still here.");
    }
  }

  return (
    <div className="atlas">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .atlas {
          --paper: #f3f1e9; --ink: #293c37; --muted: #72796c;
          --line: #d6d8ca; --orange: #ac5135;
          min-height: 100svh; background: var(--paper); color: var(--ink);
          font-family: Geist, "Geist Variable", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .atlas button, .atlas textarea, .atlas input { font: inherit; }
        .atlas button { cursor: pointer; color: inherit; }
        .atlas button:focus-visible, .atlas input:focus-visible, .atlas textarea:focus-visible {
          outline: 2px solid var(--orange); outline-offset: 5px;
        }
        .atlas button { min-width: 44px; min-height: 44px; }
        .atlas ::selection { background: #d8d9b9; }
        .shell { max-width: 1600px; padding: 0 5.5%; margin: auto; }
        .masthead { height: 106px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); gap: 20px; }
        .brand { display: flex; align-items: center; gap: 13px; font-size: 14px; font-weight: 550; letter-spacing: -.3px; }
        .brand svg { width: 31px; height: 31px; }
        .mono { font-family: Mono, "Geist Mono", monospace; font-size: 10px; font-weight: 400; letter-spacing: 1.4px; text-transform: uppercase; line-height: 1.7; }
        .masthead-note { color: var(--muted); display: flex; align-items: center; gap: 11px; }
        .little-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--orange); flex-shrink: 0; }
        .intro-line { display: flex; justify-content: space-between; align-items: center; padding: 33px 0 27px; color: var(--muted); gap: 20px; }
        .volume { color: var(--orange); }
        .listening-room { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.25fr); gap: 7%; padding-bottom: 42px; align-items: stretch; }
        .listening { padding: 21px 0 0; min-width: 0; }
        h1 { font-size: clamp(48px, 5.4vw, 84px); font-weight: 430; letter-spacing: -.065em; line-height: 1.04; margin: 0 0 20px; overflow-wrap: anywhere; }
        .subtitle { font-family: News, "Newsreader", Georgia, serif; font-style: italic; font-size: clamp(22px, 2.3vw, 31px); line-height: 1.35; color: #7b806b; margin: 0 0 38px; }
        .recordings { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .recording { border: 0; background: none; display: flex; padding: 19px 0; gap: 13px; align-items: center; text-align: left; position: relative; transition: color .2s; }
        .recording + .recording { padding-left: 23px; }
        .recording + .recording::before { content: ""; position: absolute; height: 26px; width: 1px; background: var(--line); left: 0; }
        .recording::after { position: absolute; content: ""; bottom: -1px; height: 2px; background: var(--orange); left: 0; right: 18px; transform: scaleX(0); transform-origin: left; transition: transform .35s ease; }
        .recording.selected::after { transform: scaleX(1); }
        .recording:hover { color: var(--orange); }
        .track-number { color: #969b8c; font-size: 10px; letter-spacing: 0; }
        .track-name { display: block; font-size: 16px; margin-bottom: 3px; }
        .track-time { font-size: 10px; color: var(--muted); letter-spacing: .8px; }
        .selected .track-number, .selected .track-name { color: var(--orange); }
        .transport { display: flex; align-items: center; gap: 20px; padding-top: 27px; }
        .play { width: 58px; height: 58px; flex: 0 0 58px; border-radius: 50%; border: 1px solid var(--ink); background: var(--ink); color: var(--paper) !important; display: grid; place-items: center; transition: background .2s, transform .2s; }
        .play:hover { background: #42564a; transform: scale(1.04); }
        .play svg { display: block; }
        .timeline { flex: 1; min-width: 0; }
        .time-labels { display: flex; justify-content: space-between; color: var(--muted); letter-spacing: .6px; font-size: 10px; margin-top: 0; }
        .seek { display: block; width: 100%; height: 32px; margin: 0; cursor: pointer; appearance: none; -webkit-appearance: none; background: transparent; }
        .seek::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, var(--orange) var(--progress), #d1d4c6 var(--progress)); }
        .seek::-moz-range-track { height: 2px; background: #d1d4c6; }
        .seek::-moz-range-progress { height: 2px; background: var(--orange); }
        .seek::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; width: 9px; height: 9px; border-radius: 50%; background: var(--orange); margin-top: -3.5px; }
        .seek::-moz-range-thumb { width: 9px; height: 9px; border: 0; border-radius: 50%; background: var(--orange); }
        .simulation { color: #898e7e; font-size: 9px; letter-spacing: 1px; margin: 13px 0 27px 78px; }
        .track-description { max-width: 350px; font-size: 13px; line-height: 1.85; color: var(--muted); margin: 0; }
        .landscape-wrap { min-width: 0; display: flex; flex-direction: column; }
        .landscape { position: relative; flex: 1; min-height: 450px; overflow: hidden; background: #dfe2d3; border-radius: 160px 160px 2px 2px; isolation: isolate; }
        .landscape svg { position: absolute; height: 100%; width: 100%; inset: 0; }
        .landscape .ridge, .landscape .foreground, .landscape .sun, .landscape .birds { transition: transform 1.8s cubic-bezier(.22,.61,.36,1), opacity 1.8s ease; }
        .landscape.fjord .ridge { transform: translate(-22px, -42px) scale(1.08); }
        .landscape.fjord .foreground { transform: translate(28px, 17px); }
        .landscape.fjord .sun { transform: translate(-52px, 22px); }
        .landscape.fjord .birds { transform: translate(30px, -15px); }
        .water-line { animation: water-drift 8s ease-in-out infinite alternate; }
        .water-line.second { animation-delay: -4s; }
        @keyframes water-drift { from { transform: translateX(-4px); opacity: .35; } to { transform: translateX(8px); opacity: .7; } }
        .art-label { position: absolute; top: 34px; left: 0; width: 100%; text-align: center; color: #68765f; font-size: 9px; letter-spacing: 2px; }
        .art-bottom { position: absolute; left: 25px; right: 25px; bottom: 23px; display: flex; justify-content: space-between; align-items: center; gap: 12px; color: #edf0dc; font-size: 9px; letter-spacing: 1px; }
        .live-mark { display: flex; align-items: center; gap: 7px; }
        .live-mark i { display: block; width: 5px; height: 5px; border-radius: 50%; background: #dae0bc; }
        .live-mark.active i { animation: breathe 2s ease-in-out infinite; }
        @keyframes breathe { 50% { opacity: .35; } }
        .landscape-caption { display: flex; justify-content: space-between; gap: 15px; padding-top: 14px; color: var(--muted); font-size: 9px; letter-spacing: .9px; }
        .field-note { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.25fr); gap: 7%; border-top: 1px solid var(--line); padding: 30px 0 36px; }
        .note-heading { display: flex; align-items: baseline; gap: 16px; margin-bottom: 10px; }
        .note-heading h2 { margin: 0; font-size: 17px; font-weight: 450; letter-spacing: -.4px; }
        .note-copy { color: var(--muted); font-size: 12px; line-height: 1.8; margin: 0; max-width: 270px; }
        .note-editor { min-width: 0; }
        .note-editor textarea { display: block; width: 100%; resize: vertical; min-height: 86px; max-height: 260px; border: 1px solid var(--line); border-radius: 2px; padding: 15px 16px; background: #eeeee4; color: var(--ink); font-size: 13px; line-height: 1.6; }
        .note-editor textarea::placeholder { color: #909484; }
        .note-actions { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-top: 10px; }
        .save { border: 0; background: none; padding: 0 0 0 10px; display: flex; gap: 13px; align-items: center; font-size: 12px !important; white-space: nowrap; }
        .save:hover { color: var(--orange); }
        .save:disabled { opacity: .5; cursor: wait; }
        .save svg { width: 16px; height: 16px; }
        .save-state { color: var(--orange); font-size: 10px; line-height: 1.6; min-height: 16px; }
        .footer { border-top: 1px solid var(--line); padding: 22px 0 25px; display: flex; justify-content: space-between; gap: 16px; color: #858a7c; font-size: 9px; letter-spacing: 1px; }
        .footer em { font-family: News, "Newsreader", Georgia, serif; text-transform: none; font-size: 14px; letter-spacing: 0; }
        @media (min-width: 1440px) { .shell { max-width: 1440px; } .landscape { min-height: 510px; } .listening { padding-top: 40px; } }
        @media (max-width: 950px) {
          .shell { padding: 0 5%; }
          .listening-room, .field-note { gap: 5%; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .landscape { min-height: 440px; border-radius: 120px 120px 2px 2px; }
          .recording { gap: 9px; } .recording + .recording { padding-left: 15px; }
          .subtitle { margin-bottom: 29px; }
          .art-bottom { left: 16px; right: 16px; font-size: 8px; letter-spacing: .4px; }
          .landscape-caption { font-size: 8px; }
        }
        @media (max-width: 650px) {
          .shell { padding: 0 24px; }
          .masthead { height: 79px; }
          .brand { font-size: 12px; gap: 9px; }
          .brand svg { width: 26px; height: 26px; }
          .masthead-note { font-size: 8px; letter-spacing: .8px; gap: 7px; }
          .intro-line { padding: 25px 0 23px; font-size: 9px; letter-spacing: .8px; gap: 10px; }
          .intro-line .edition { font-size: 8px; text-align: right; }
          .listening-room { grid-template-columns: minmax(0, 1fr); gap: 29px; padding-bottom: 27px; }
          .listening { padding-top: 0; }
          h1 { font-size: clamp(48px, 12vw, 72px); margin-bottom: 14px; }
          .subtitle { font-size: 24px; margin-bottom: 25px; }
          .recording { padding: 15px 0; }
          .recording + .recording { padding-left: 23px; }
          .transport { padding-top: 22px; }
          .simulation { margin-bottom: 19px; }
          .track-description { max-width: 100%; font-size: 12px; }
          .landscape { min-height: 360px; border-radius: 140px 140px 2px 2px; }
          .art-bottom { left: 21px; right: 21px; }
          .field-note { grid-template-columns: minmax(0, 1fr); gap: 19px; padding-top: 25px; padding-bottom: 24px; }
          .note-copy { max-width: 100%; }
          .footer { font-size: 8px; letter-spacing: .6px; align-items: center; }
          .footer em { font-size: 13px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="shell">
        <header className="masthead">
          <div className="brand">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M3 23 11 7l5 10 5-6 8 12M3 27h26M11 7v20M21 11v16" />
              <circle cx="25" cy="6" r="2" fill="currentColor" stroke="none" />
            </svg>
            <span>A collection of elsewhere.</span>
          </div>
          <div className="masthead-note mono"><span className="little-dot" /> Made for slowing down</div>
        </header>

        <main>
          <div className="intro-line mono">
            <span className="volume">Volume 04 · North Atlantic</span>
            <span className="edition">Two places. One open sea.</span>
          </div>

          <section className="listening-room" aria-label="Listening library">
            <div className="listening">
              <h1>{title}</h1>
              <p className="subtitle">A little closer to somewhere else.</p>

              <div className="recordings" aria-label="Choose a recording">
                {(["Skerry", "Fjord"] as const).map((choice, index) => (
                  <button
                    key={choice}
                    type="button"
                    className={`recording ${active === choice ? "selected" : ""}`}
                    aria-label={choice}
                    aria-pressed={active === choice}
                    onClick={() => select(choice)}
                  >
                    <span className="track-number mono">0{index + 1}</span>
                    <span>
                      <span className="track-name">{choice}</span>
                      <span className="track-time mono">{time(recordings[choice].seconds)}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="transport">
                <button type="button" className="play" onClick={togglePlayback} aria-label={playing ? "Pause recording" : "Play recording"}>
                  <PlayIcon playing={playing} />
                </button>
                <div className="timeline">
                  <input
                    className="seek"
                    type="range"
                    min="0"
                    max={recording.seconds}
                    step="1"
                    value={Math.floor(elapsed)}
                    onChange={event => setElapsed(Number(event.target.value))}
                    aria-label="Recording progress"
                    aria-valuetext={`${time(elapsed)} of ${time(recording.seconds)}`}
                    style={{ "--progress": `${elapsed / recording.seconds * 100}%` } as React.CSSProperties}
                  />
                  <div className="time-labels mono"><span>{time(elapsed)}</span><span>{time(recording.seconds)}</span></div>
                </div>
              </div>
              <p className="simulation mono">A silent listening preview</p>
              <p className="track-description">{recording.description}</p>
            </div>

            <figure className="landscape-wrap" style={{ margin: 0 }}>
              <div className={`landscape ${active.toLowerCase()}`}>
                <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label={active === "Skerry" ? "An ochre sun above layered coastal islands and a quiet green sea" : "A low ochre sun over steep fjord mountains and still green water"}>
                  <defs>
                    <linearGradient id="qa-sky" x2="0" y2="1">
                      <stop stopColor="#e3e4d5" /><stop offset="1" stopColor="#cbd5c2" />
                    </linearGradient>
                    <linearGradient id="qa-sea" x2=".3" y2="1">
                      <stop stopColor="#92aaa0" /><stop offset="1" stopColor="#53776c" />
                    </linearGradient>
                    <linearGradient id="qa-rock" x2=".8" y2="1">
                      <stop stopColor="#646e4b" /><stop offset="1" stopColor="#364c3c" />
                    </linearGradient>
                    <filter id="qa-grain">
                      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch" />
                      <feColorMatrix type="saturate" values="0" />
                      <feComponentTransfer><feFuncA type="linear" slope=".13" /></feComponentTransfer>
                      <feBlend in="SourceGraphic" mode="multiply" />
                    </filter>
                  </defs>
                  <g filter="url(#qa-grain)">
                    <path fill="url(#qa-sky)" d="M0 0h600v520H0z" />
                    <circle className="sun" cx="410" cy="158" r="43" fill="#bd7048" opacity=".9" />
                    <path fill="#b8c3ac" d="m-30 292 75-40 36 7 66-48 41 17 54-18 58 41 52-14 49 30 62-16 63 29 80-15v158H-30Z" />
                    <g className="ridge">
                      <path fill="#8c9d83" d="m-45 299 88-22 67-72 29 8 63-57 52 16 52 75 57 12 35 33 59-37 51 20 34-17 92 55v98H-45Z" />
                      <path fill="#a5b196" d="m110 205 29 8 63-57 52 16-26 7-19 29-30-9-24 18-17 1-25 25-39 17Z" />
                      <path fill="#748970" d="m-30 309 77-29 62-12 66 20 48-5 55 16 56-12 55 14 53-26 50 18 48-14 71 36v92H-30Z" />
                    </g>
                    <path fill="url(#qa-sea)" d="M0 316c84-10 140-4 211 0s150-5 211-4 124 11 178 5v203H0Z" />
                    <g fill="none" stroke="#d8dfc9" strokeWidth="1" opacity=".5">
                      <path className="water-line" d="M275 341h87m-64 8h43m77-20h66M98 368h80m-25 8h45m156 24h92" />
                      <path className="water-line second" d="M336 441h67m-112 13h48m134-79h53M39 421h76m335 57h83" />
                    </g>
                    <g className="foreground">
                      <path fill="#788466" d="m-38 357 58-25 39-6 35-39 33-9 23 17 34 1 24 19 38 9 37 23 64 13 32 13-34 13-128 13-154 30-101-7Z" />
                      <path fill="url(#qa-rock)" d="m-35 367 52-20 47-5 34-37 29-9 19 18 35-4 35 26 37 9 41 16 43 4 42 11-38 14-109 8-63 16-104 15-100-5Z" />
                      <path fill="#a8aa7c" d="m19 347 45-5 34-37 29-9-17 19-5 17-28 9-11 13-27 4-42 17-28-8Z" />
                      <path fill="#384e3e" d="m-36 459 63-16 41 6 56-17 38 12 29-1 38 27 59 16 49 34H-36Z" />
                      <path fill="#596c48" d="m-12 456 39-13 41 6 56-17 38 12-43 3-23 10-31 3-37-5-40 17Z" />
                      <path fill="#273f35" d="m-10 501 60-20 45 9 39-7 43 19 65 18H-10Z" />
                      <g fill="none" stroke="#9caa7e" strokeWidth="1" opacity=".65">
                        <path d="m58 475-2-15m1 8-6-5m6 2 4-6M83 476l3-19m-2 11 6-5m-5 2-5-5M131 492l-2-17m1 8 5-6" />
                      </g>
                    </g>
                    <g className="birds" fill="none" stroke="#5a6a56" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M117 136q6-5 11 0 5-5 10-2M146 124q4-3 7 0 4-3 7-1" />
                    </g>
                  </g>
                </svg>
                <span className="art-label mono">An impression of a place</span>
                <div className="art-bottom mono">
                  <span>{recording.coordinates}</span>
                  <span className={`live-mark ${playing ? "active" : ""}`}><i />{playing ? "Listening" : "Still here"}</span>
                </div>
              </div>
              <figcaption className="landscape-caption mono"><span>0{active === "Skerry" ? "1" : "2"} / {recording.location}</span><span>North Atlantic, Norway</span></figcaption>
            </figure>
          </section>

          <section className="field-note" aria-labelledby="field-note-heading">
            <div>
              <div className="note-heading"><span className="mono" style={{ color: "var(--orange)" }}>↳</span><h2 id="field-note-heading">Leave a field note.</h2></div>
              <p className="note-copy">A thought, a feeling, a place it takes you.<br />Kept on this device, just for you.</p>
            </div>
            <div className="note-editor">
              <textarea
                aria-label={`Field note for ${active}`}
                placeholder={`What do you notice in ${active}?`}
                value={notes[active]}
                onChange={event => {
                  setNotes(previous => ({ ...previous, [active]: event.target.value }));
                  setNotice("");
                }}
              />
              <div className="note-actions">
                <span className="save-state" role="status">{notice || (isSaved ? `Saved · ${active}` : `Your note for ${active}`)}</span>
                <button className="save" type="button" aria-label="Save field note" onClick={saveNote} disabled={!storageReady}>
                  Save field note
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" /></svg>
                </button>
              </div>
            </div>
          </section>
        </main>

        <footer className="footer mono"><span>Collected with care · Vol. 04</span><em>There is no hurry here.</em></footer>
      </div>
    </div>
  );
}