import React, { useEffect, useId, useState } from "react";

type Recording = "Skerry" | "Fjord";
type Notes = Partial<Record<Recording, string>>;

const recordings = {
  Skerry: {
    duration: 523,
    time: "08:43",
    coordinates: "59°04′ N · 03°18′ W",
    description: "A low tide, a distant bird. Water finding its way home.",
    note: "The sea moves through the stones like breath. Somewhere beyond the wind, a single oystercatcher.",
    setting: "Rocky shoreline",
  },
  Fjord: {
    duration: 727,
    time: "12:07",
    coordinates: "61°08′ N · 06°43′ E",
    description: "Still water, steep walls. The soft echo of an open world.",
    note: "Water falls somewhere out of sight. The mountains hold the sound a little longer than expected.",
    setting: "Sheltered inlet",
  },
};

function readNotes(): Notes {
  try {
    const value = JSON.parse(localStorage.getItem("quiet-atlas-notes-v1") || "{}");
    return {
      ...(typeof value?.Skerry === "string" ? { Skerry: value.Skerry } : {}),
      ...(typeof value?.Fjord === "string" ? { Fjord: value.Fjord } : {}),
    };
  } catch {
    return {};
  }
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

export default function App({ title = "Quiet Atlas" }: { title: string }) {
  const [active, setActive] = useState<Recording>("Skerry");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState<Notes>(readNotes);
  const [draft, setDraft] = useState(() => readNotes().Skerry ?? recordings.Skerry.note);
  const [message, setMessage] = useState("");
  const uid = useId().replace(/:/g, "");
  const recording = recordings[active];
  const isFjord = active === "Fjord";
  const saved = notes[active] === draft;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((time) => Math.min(time + 1, recording.duration));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, recording.duration]);

  useEffect(() => {
    if (elapsed >= recording.duration) setPlaying(false);
  }, [elapsed, recording.duration]);

  function selectRecording(choice: Recording) {
    if (choice === active) return;
    setActive(choice);
    setElapsed(0);
    setDraft(notes[choice] ?? recordings[choice].note);
    setMessage("");
  }

  function saveNote() {
    const next = { ...notes, [active]: draft };
    try {
      localStorage.setItem("quiet-atlas-notes-v1", JSON.stringify(next));
      setNotes(next);
      setMessage("");
    } catch {
      setMessage("Your browser couldn’t save this note. Please try again.");
    }
  }

  return (
    <main className="atlas">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f3f0e7; }
        .atlas {
          --paper: #f3f0e7; --ink: #253b3c; --muted: #66706a; --line: #d0d2c5;
          color: var(--ink); background: var(--paper); min-height: 100svh;
          font-family: Geist, "Helvetica Neue", sans-serif;
          padding: 0 clamp(22px, 5.5vw, 88px);
          -webkit-font-smoothing: antialiased;
        }
        .atlas button, .atlas textarea, .atlas input { font: inherit; }
        .atlas button { cursor: pointer; min-height: 44px; min-width: 44px; }
        .atlas button:focus-visible, .atlas input:focus-visible, .atlas textarea:focus-visible {
          outline: 2px solid #647752; outline-offset: 5px;
        }
        .atlas button { -webkit-tap-highlight-color: transparent; }
        .atlas-header {
          max-width: 1320px; margin: auto; min-height: 106px; display: flex;
          justify-content: space-between; align-items: center; gap: 20px;
          border-bottom: 1px solid var(--line);
        }
        .atlas-brand { display: flex; align-items: center; gap: 13px; }
        .atlas-brand svg { width: 31px; height: 31px; }
        .micro { font-family: Mono, monospace; font-size: 10px; line-height: 1.6; letter-spacing: .13em; text-transform: uppercase; }
        .edition { display: flex; gap: 20px; align-items: center; }
        .edition-dot { width: 6px; height: 6px; border-radius: 50%; background: #768464; }
        .hero {
          max-width: 1320px; margin: 0 auto; padding: 55px 0 48px;
          display: grid; grid-template-columns: 1fr 1.06fr; gap: clamp(32px, 5.4vw, 84px);
          align-items: center;
        }
        .intro { padding: 8px 0 14px; min-width: 0; }
        .eyebrow { margin: 0 0 22px; color: var(--muted); display: flex; align-items: center; gap: 12px; }
        .eyebrow::before { content: ""; width: 25px; height: 1px; background: #7b896f; }
        .atlas h1 {
          font-family: News, Georgia, serif; font-style: italic; font-weight: 400;
          font-size: clamp(64px, 7.8vw, 116px); line-height: .98; letter-spacing: -.065em;
          margin: 0 0 26px; overflow-wrap: anywhere;
        }
        .lead { font-size: 16px; line-height: 1.8; max-width: 310px; color: var(--muted); margin: 0 0 35px; }
        .recordings { display: flex; gap: 8px; border-bottom: 1px solid var(--line); padding-bottom: 15px; }
        .recording {
          display: flex; align-items: center; gap: 14px; padding: 10px 16px;
          border: 1px solid transparent; color: var(--muted); background: transparent;
          border-radius: 3px; transition: background .25s, border-color .25s, color .25s;
        }
        .recording[aria-pressed="true"] { color: var(--ink); border-color: #cbd0bf; background: #e7e8dc; }
        .recording:hover { background: #e7e8dc; }
        .recording-name { font-size: 14px; }
        .recording-time { font-family: Mono, monospace; font-size: 10px; opacity: .85; }
        .player { display: flex; align-items: center; gap: 18px; padding: 23px 0 12px; }
        .play {
          flex: 0 0 56px; height: 56px; display: grid; place-items: center;
          border-radius: 50%; color: var(--paper); background: var(--ink); border: 0;
          transition: background .2s, transform .2s;
        }
        .play:hover { background: #45605a; transform: scale(1.04); }
        .play svg { width: 20px; height: 20px; }
        .timeline { flex: 1; min-width: 0; }
        .time-row { display: flex; justify-content: space-between; font-family: Mono, monospace; font-size: 10px; color: var(--muted); }
        .seek {
          display: block; width: 100%; height: 44px; margin: -6px 0 -5px;
          appearance: none; -webkit-appearance: none; cursor: pointer; background: transparent;
        }
        .seek::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, #253b3c var(--progress), #cbd0c4 var(--progress)); }
        .seek::-moz-range-track { height: 2px; background: #cbd0c4; }
        .seek::-moz-range-progress { height: 2px; background: #253b3c; }
        .seek::-webkit-slider-thumb { appearance: none; width: 9px; height: 9px; border-radius: 50%; background: var(--ink); margin-top: -3.5px; }
        .seek::-moz-range-thumb { width: 9px; height: 9px; border: 0; border-radius: 50%; background: var(--ink); }
        .listening-caption { margin: 4px 0 0 74px; color: var(--muted); font-size: 11px; line-height: 1.6; }
        .landscape { margin: 0; min-width: 0; position: relative; }
        .art-window { position: relative; overflow: hidden; background: #d4ded6; aspect-ratio: 1.06; border-radius: 2px; }
        .landscape-art { display: block; width: 100%; height: 100%; }
        .landscape-art .island { transition: transform 1.8s cubic-bezier(.22,.65,.3,1); }
        .landscape-art .sun { transition: transform 2s ease, opacity 2s ease; }
        .landscape-art .water-lines { animation: waterDrift 14s ease-in-out infinite alternate; }
        .art-label { position: absolute; top: 23px; left: 25px; color: #38534e; }
        .north { position: absolute; right: 23px; top: 22px; text-align: center; color: #38534e; }
        .north span { display: block; height: 25px; font-size: 23px; font-family: Georgia, serif; line-height: 1; }
        .art-bottom { position: absolute; bottom: 20px; left: 25px; right: 25px; display: flex; justify-content: space-between; gap: 10px; color: #e9ece0; }
        .figure-caption { display: flex; justify-content: space-between; gap: 15px; padding-top: 13px; font-size: 10px; color: var(--muted); }
        .field-section {
          max-width: 1320px; margin: 0 auto; border-top: 1px solid var(--line);
          padding: 30px 0 38px; display: grid; grid-template-columns: .62fr 1.65fr .8fr; gap: 35px;
        }
        .field-heading { margin: 0; font-weight: 400; font-size: 11px; }
        .field-heading span { display: block; font-family: News, Georgia, serif; font-style: italic; font-size: 27px; letter-spacing: -.02em; text-transform: none; margin-top: 8px; }
        .note-editor { min-width: 0; }
        .note-editor label { display: block; margin-bottom: 9px; color: var(--muted); }
        .note-editor textarea {
          display: block; resize: vertical; width: 100%; min-height: 92px;
          border: 0; border-bottom: 1px solid #cbd0c4; border-radius: 0;
          padding: 0 0 11px; color: var(--ink); background: transparent;
          font-family: News, Georgia, serif; font-style: italic; font-size: 21px; line-height: 1.5;
        }
        .note-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-top: 12px; }
        .save { border: 1px solid #aab5a4; background: transparent; color: var(--ink); border-radius: 3px; padding: 10px 15px; font-size: 12px !important; }
        .save:hover { background: #e7e8dc; }
        .save svg { vertical-align: -3px; margin-right: 9px; }
        .save-status { color: #52674b; font-size: 11px; line-height: 1.6; }
        .field-details { border-left: 1px solid var(--line); padding-left: 28px; color: var(--muted); }
        .field-details p { margin: 0 0 18px; font-size: 12px; line-height: 1.6; }
        .field-details .micro { display: block; margin-bottom: 5px; font-size: 9px; }
        .footer { max-width: 1320px; margin: auto; border-top: 1px solid var(--line); display: flex; justify-content: space-between; gap: 20px; padding: 20px 0 25px; color: var(--muted); font-size: 10px; line-height: 1.6; }
        @keyframes waterDrift { from { transform: translateX(-3px); } to { transform: translateX(5px); } }
        @media (min-width: 1500px) { .hero { padding-top: 65px; } }
        @media (max-width: 1000px) {
          .atlas { padding: 0 32px; }
          .hero { gap: 32px; padding-top: 42px; }
          .atlas h1 { font-size: 76px; }
          .art-window { aspect-ratio: .76; }
          .recording { padding: 10px 11px; gap: 10px; }
          .field-section { grid-template-columns: .6fr 1.5fr; gap: 25px; }
          .field-details { display: none; }
        }
        @media (max-width: 640px) {
          .atlas { padding: 0 22px; }
          .atlas-header { min-height: 80px; gap: 10px; }
          .atlas-brand { gap: 8px; }
          .atlas-brand .micro { font-size: 8px; letter-spacing: .1em; }
          .atlas-brand svg { width: 25px; height: 25px; }
          .edition { gap: 7px; font-size: 8px; letter-spacing: .06em; }
          .edition-dot { display: none; }
          .hero { grid-template-columns: 1fr; gap: 28px; padding: 32px 0; }
          .intro { padding: 0; }
          .eyebrow { font-size: 9px; margin-bottom: 18px; }
          .atlas h1 { font-size: clamp(62px, 15vw, 90px); margin-bottom: 19px; }
          .lead { font-size: 14px; line-height: 1.7; margin-bottom: 22px; max-width: 290px; }
          .recording { flex: 1; justify-content: space-between; padding: 10px 14px; }
          .player { padding-top: 18px; }
          .art-window { aspect-ratio: 1.12; }
          .art-label, .art-bottom { left: 18px; }
          .art-label { top: 17px; }
          .north { top: 15px; right: 18px; }
          .art-bottom { right: 18px; bottom: 15px; font-size: 8px; }
          .field-section { grid-template-columns: 1fr; gap: 22px; padding-top: 25px; }
          .field-heading span { display: inline; margin-left: 15px; font-size: 24px; }
          .note-editor textarea { font-size: 20px; min-height: 112px; }
          .footer { font-size: 9px; gap: 22px; }
          .footer span:last-child { text-align: right; max-width: 140px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas *, .atlas *::before, .atlas *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <header className="atlas-header">
        <div className="atlas-brand">
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeWidth=".7" />
            <path d="M16 0v32M0 16h32M6 6l20 20M26 6L6 26" stroke="currentColor" strokeWidth=".6" />
            <path d="m16 5 3 11-3 11-3-11Z" fill="currentColor" />
          </svg>
          <span className="micro">An archive of elsewhere</span>
        </div>
        <div className="edition micro">
          <span className="edition-dot" />
          <span>Volume 04 · North Atlantic</span>
        </div>
      </header>

      <section className="hero" aria-label="Listening room">
        <div className="intro">
          <p className="eyebrow micro">Collected on the edge of things</p>
          <h1>{title}</h1>
          <p className="lead">Small recordings of a wider world.<br />Find a place. Stay for a while.</p>

          <div className="recordings" role="group" aria-label="Choose a recording">
            {(["Skerry", "Fjord"] as Recording[]).map((name) => (
              <button
                key={name}
                className="recording"
                aria-label={name}
                aria-pressed={active === name}
                onClick={() => selectRecording(name)}
              >
                <span className="recording-name">{name}</span>
                <span className="recording-time" aria-hidden="true">{recordings[name].time}</span>
              </button>
            ))}
          </div>

          <div className="player">
            <button
              className="play"
              aria-label={playing ? `Pause ${active}` : `Play ${active}`}
              onClick={() => {
                if (elapsed >= recording.duration) setElapsed(0);
                setPlaying(!playing);
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="m8 4 12 8-12 8z" />}
              </svg>
            </button>
            <div className="timeline">
              <div className="time-row"><span>{formatTime(elapsed)}</span><span>{recording.time}</span></div>
              <input
                className="seek"
                type="range"
                min={0}
                max={recording.duration}
                value={elapsed}
                aria-label={`${active} playback progress`}
                aria-valuetext={`${formatTime(elapsed)} of ${recording.time}`}
                onChange={(event) => setElapsed(Number(event.target.value))}
                style={{ "--progress": `${(elapsed / recording.duration) * 100}%` } as React.CSSProperties}
              />
            </div>
          </div>
          <p className="listening-caption">{playing ? "Listening" : "A moment of quiet"} · Simulated playback, no audio</p>
        </div>

        <figure className="landscape">
          <div className="art-window">
            <svg className="landscape-art" viewBox="0 0 680 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id={`${uid}-sky`} x2=".25" y2="1">
                  <stop stopColor="#e0e5d7" />
                  <stop offset="1" stopColor="#afc7bf" />
                </linearGradient>
                <linearGradient id={`${uid}-sea`} x2=".8" y2="1">
                  <stop stopColor="#9ab9b0" />
                  <stop offset="1" stopColor="#486e6b" />
                </linearGradient>
                <linearGradient id={`${uid}-rock`} x2=".2" y2="1">
                  <stop stopColor="#5c7160" />
                  <stop offset="1" stopColor="#253e3d" />
                </linearGradient>
                <filter id={`${uid}-grain`}>
                  <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer><feFuncA type="linear" slope=".12" /></feComponentTransfer>
                </filter>
              </defs>
              <path fill={`url(#${uid}-sky)`} d="M0 0h680v640H0z" />
              <circle className="sun" cx="465" cy="164" r="67" fill="#f2efda" style={{ transform: isFjord ? "translate(-140px, -12px)" : "translate(0, 0)" }} />
              <path d="M0 302c94-9 167 11 247 5s147-18 228-11 136 4 205-4v348H0Z" fill={`url(#${uid}-sea)`} />
              <path d="m0 291 62-31 33 5 63-39 48 9 69 58 55 17H0Z" fill="#8aa397" opacity=".64" />
              <path d="m371 303 62-26 51-45 37 5 41 32 51-10 67 28v30Z" fill="#8aa397" opacity=".5" />
              <g className="water-lines" fill="none" stroke="#e4ecdc" strokeWidth=".8" opacity=".4">
                <path d="M31 328h163m105 0h201m61 3h87M-20 354h125m65 1h137m72-3h194M71 385h152m88-5h80m72 5h242M-15 420h175m38-6h102m110 4h221M10 457h122m90-9h221m66 7h145M12 499h179m98-4h103m95 6h196M40 551h160m88-4h229m44 5h141M-20 596h142m82-5h147m110 7h197" />
              </g>
              <g className="island" style={{ transform: isFjord ? "translate(-100px, -46px) scale(1.13)" : "translate(0, 0)" }}>
                <path d="m-35 451 85-21 43-34 44-4 42-33 42-14 30 12 31-12 43 27 42 11 31 25 62 18 31 28 70 22 35 28 84 28 45 72H-35Z" fill="#324b45" />
                <path d="m-35 451 85-21 43-34 44-4 42-33 42-14 30 12 31-12 43 27 42 11 31 25 62 18 31 28 70 22 35 28 84 28-83-8-78-31-60-9-55-34-69-11-52-33-43-1-38 12-39-3-42 18-43 8Z" fill="#7d8966" />
                <path d="m50 430 49-16 39-1 43-34 39-17 34 11 30-11 34 23-28-7-38 10-35-6-30 16-42 28-42-1-53 19Z" fill="#a6aa7c" opacity=".72" />
                <path d="m253 391 29 50 52 15 30 50 56 17 36 52 76 21 49 44H233l-36-61-19-72-47-36 47-43Z" fill={`url(#${uid}-rock)`} />
                <g stroke="#9fa78a" strokeWidth="1" fill="none" opacity=".38">
                  <path d="m61 457 55-14 37 9 33-22 47-12 31 9m29 18 23 22 36 10 31 39 51 20 21 35 62 22" />
                  <path d="m-10 495 68-20 49 4 44-13 33 7 24-16 26 2m50 32 39 14 25 31 43 17 33 42" />
                  <path d="m34 542 53-18 48 7 45-9 35 13 20 26 25 10m69-30 22 31 47 20 38 48" />
                  <path d="m46 581 70-16 44 9 39-6 29 27 42 10 17 35" />
                </g>
                <path d="m-20 479 60-17 33 2m282-45 27 21 52 16m74 35 45 21 53 16" fill="none" stroke="#d4d3ae" strokeWidth="2" opacity=".5" />
              </g>
              <g className="island" style={{ transform: isFjord ? "translate(130px, -35px) scale(1.06)" : "translate(0, 0)" }}>
                <path d="m680 352-56 4-29 26-54 13-22 26-56 13-25 29 42 8 52-13 32-5 41-19 75-4Z" fill="#526e61" />
                <path d="m680 352-56 4-29 26-54 13-22 26-56 13-25 29 49-18 52-8 28-24 46-10 28-25 39-6Z" fill="#98a080" />
                <path d="m500 447 42-13 29-22 41-7 27-23 41-4" stroke="#d0d3ae" opacity=".5" fill="none" />
              </g>
              <path d="m250 242 5-3 5 3m7 3 4-3 5 2" stroke="#526b62" fill="none" strokeWidth="1.2" />
              <path d="M0 0h680v640H0z" filter={`url(#${uid}-grain)`} opacity=".65" style={{ mixBlendMode: "multiply" }} />
            </svg>
            <span className="art-label micro">Plate {isFjord ? "02" : "01"} / {active}</span>
            <div className="north micro">N<span>↑</span></div>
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
      </section>

      <section className="field-section" aria-label="Your field note">
        <h2 className="field-heading micro">From the field<span>A trace of being here.</span></h2>
        <div className="note-editor">
          <label htmlFor={`${uid}-note`} className="micro">{active} · Your field note</label>
          <textarea
            id={`${uid}-note`}
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setMessage(""); }}
            spellCheck
          />
          <div className="note-actions">
            <button className="save" aria-label="Save field note" onClick={saveNote}>
              <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
                <path d="M3 1h8v13l-4-3-4 3Z" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              Save field note
            </button>
            <span className="save-status" role="status">
              {message || (saved ? `Saved · ${active}` : "Kept on this device. Just for you.")}
            </span>
          </div>
        </div>
        <aside className="field-details">
          <p><span className="micro">The place</span>{recording.setting}</p>
          <p><span className="micro">Listen for</span>{recording.description}</p>
        </aside>
      </section>

      <footer className="footer">
        <span className="micro">Quietly, from the North Atlantic.</span>
        <span>There is nothing to finish here.</span>
      </footer>
    </main>
  );
}