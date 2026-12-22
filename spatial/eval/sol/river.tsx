import React, { useEffect, useState } from 'react';

type Show = { id: string; artist: string; stage: string; time: string; genre: string };

const storageKey = 'signal-timetable-saved';

function loadSaves(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function Icon({ type, filled = false }: { type: 'search' | 'bookmark'; filled?: boolean }) {
  return type === 'search' ? (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15 15 5 5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="22" height="22" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4.5h12v16l-6-4.3-6 4.3z" />
    </svg>
  );
}

function SignalArt({ show, index }: { show: Show; index: number }) {
  const seed = Array.from(show.id + show.artist).reduce((sum, char, i) => sum + char.charCodeAt(0) * (i + 1), 0);
  const angle = ((seed % 110) - 55) * Math.PI / 180;
  const tilt = 0.47 + (seed % 31) / 65;
  const phase = (seed % 157) / 25;
  const project = (u: number, v: number) => {
    const major = 85 + 12 * Math.sin(v * 3 + phase);
    const minor = 46 + 13 * Math.sin(u * 3 + v + phase);
    const px = (major + minor * Math.cos(v)) * Math.cos(u);
    const py = (major + minor * Math.cos(v)) * Math.sin(u);
    const pz = minor * Math.sin(v);
    const y = py * Math.cos(tilt) - pz * Math.sin(tilt);
    return `${(210 + (px * Math.cos(angle) - y * Math.sin(angle)) * 1.14).toFixed(2)},${(168 + (px * Math.sin(angle) + y * Math.cos(angle)) * 1.14).toFixed(2)}`;
  };
  const line = (fixed: number, latitude: boolean) => Array.from({ length: 121 }, (_, i) => {
    const theta = i / 120 * Math.PI * 2;
    return `${i === 0 ? 'M' : 'L'}${latitude ? project(theta, fixed) : project(fixed, theta)}`;
  }).join(' ');
  return (
    <div className="signal-art" aria-hidden="true">
      <div className="art-top"><span>FIG. {String(index + 1).padStart(2, '0')} / WAVEFORM</span><span>31 · 09 MHz</span></div>
      <svg className="waveform" viewBox="0 0 420 336" fill="none" role="presentation">
        <defs>
          <pattern id="point-grid" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#5f5f51"/></pattern>
        </defs>
        <rect x="17" y="17" width="386" height="302" fill="url(#point-grid)" />
        <g stroke="#77766a" strokeWidth=".65" opacity=".8">
          <circle cx="210" cy="168" r="142" strokeDasharray="2 6"/>
          <circle cx="210" cy="168" r="111" strokeDasharray="1 6" />
          <path d="M210 8v320M8 168h404" strokeDasharray="4 7"/>
          <path d="M17 30v-13h13M390 17h13v13M403 306v13h-13M30 319H17v-13" strokeWidth="1.4" />
        </g>
        <g className="wave-lines" key={show.id} stroke="#ff683d" strokeLinecap="round">
          {Array.from({ length: 36 }, (_, i) => <path key={`v${i}`} d={line(i * Math.PI / 18, true)} strokeWidth={i % 6 === 0 ? 1.65 : .9} opacity={i % 6 === 0 ? 1 : .87} />)}
          {Array.from({ length: 22 }, (_, i) => <path key={`u${i}`} d={line(i * Math.PI / 11, false)} strokeWidth=".8" opacity=".56" />)}
        </g>
        <g stroke="#ff683d" fill="#ff683d"><path d="M202 168h16m-8-8v16" strokeWidth="1.5" /><circle cx="17" cy="168" r="2.6"/><circle cx="403" cy="168" r="2.6"/></g>
      </svg>
      <div className="art-bottom"><span>42° 19′ N / 83° 03′ W</span><span className="art-bars">{Array.from({ length: 25 }, (_, i) => <i key={i} style={{ height: `${6 + ((seed * (i + 2)) % 15)}px` }} />)}</span></div>
    </div>
  );
}

export default function App({ shows }: { shows: Show[] }) {
  const [selectedId, setSelectedId] = useState(shows[0]?.id);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>(loadSaves);
  const feature = shows.find(show => show.id === selectedId) || shows[0];
  const featureIndex = feature ? shows.findIndex(show => show.id === feature.id) : 0;
  const activeCount = shows.filter(show => saved.includes(show.id)).length;
  const filtered = shows.filter(show => show.artist.toLowerCase().includes(query.trim().toLowerCase()) && (!savedOnly || saved.includes(show.id)));
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* Saves remain available for this visit. */ }
  }, [saved]);
  function toggleSave(id: string) {
    setSaved(previous => previous.includes(id) ? previous.filter(current => current !== id) : [...previous, id]);
  }
  return (
    <div className="signal-app">
      <style>{css}</style>
      <header className="masthead">
        <div className="identity">
          <svg className="brand-mark" viewBox="0 0 46 46" aria-hidden="true"><g fill="currentColor"><path d="M0 18h5v10H0zM8 10h5v26H8zM16 0h5v46h-5zM24 9h5v28h-5zM32 14h5v18h-5zM40 20h5v6h-5z"/></g></svg>
          <div className="wordmark">SIGNAL<span>.</span></div>
        </div>
        <div className="mast-tag">INDEPENDENT<br/>ELECTRONIC MUSIC FESTIVAL</div>
        <div className="mast-date"><strong>18 SEP.</strong><span>DETROIT, MI</span></div>
      </header>
      <main className="content">
        <section className="feature" aria-label="Featured set">
          <div className="section-kicker"><span><i className="live-dot"/>SET IN FOCUS</span><span>{feature ? String(featureIndex + 1).padStart(2, '0') : '00'} / {String(shows.length).padStart(2, '0')}</span></div>
          {feature && <div className="sleeve">
            <SignalArt show={feature} index={featureIndex} />
            <div className="sleeve-label">
              <div className="feature-top"><span>{feature.genre.toUpperCase()}</span><span className="feature-arrow" aria-hidden="true">↘</span></div>
              <h1 data-testid="feature" className="feature-name">{feature.artist}</h1>
              <div className="feature-details"><div><span>START</span><strong>{feature.time}</strong></div><div><span>STAGE</span><strong>{feature.stage}</strong></div></div>
            </div>
          </div>}
          <div className="sleeve-caption"><span>DETROIT AFTER DARK</span><span>01&#8202;—&#8202;ONE NIGHT ONLY</span></div>
        </section>
        <section className="timetable" aria-label="Running order">
          <div className="schedule-header">
            <div className="schedule-kicker"><span>THE TIMETABLE</span><span>18 SEPTEMBER</span></div>
            <h2>Running order<span>.</span></h2>
            <div className="controls">
              <div className="search-box"><Icon type="search"/><input data-testid="search" type="search" aria-label="Search artists" placeholder="Search artists" value={query} onChange={event => setQuery(event.target.value)} /><button data-testid="clear" className="clear-button" type="button" onClick={() => setQuery('')}>Clear</button></div>
              <button type="button" data-testid="saved" className="filter-button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Icon type="bookmark" filled={savedOnly}/><span>Saved</span><span className="save-count">{activeCount}</span></button>
            </div>
          </div>
          <div className="list-heading"><span>START</span><span>ARTIST / GENRE</span><span>STAGE</span><span className="bookmark-heading">SAVE</span></div>
          <div className="shows">
            {filtered.map(show => {
              const isSelected = show.id === feature?.id;
              const isSaved = saved.includes(show.id);
              return <div className={`show-row${isSelected ? ' selected' : ''}`} key={show.id} data-testid={`row-${show.id}`}>
                <time className="show-time">{show.time}</time>
                <button type="button" className="artist-button" data-testid={`pick-${show.id}`} aria-pressed={isSelected} onClick={() => setSelectedId(show.id)}><strong>{show.artist}</strong><span>{show.genre}</span></button>
                <div className="stage"><i className={`stage-dot ${show.stage.toLowerCase() === 'atrium' ? 'atrium' : 'foundry'}`}/><span>{show.stage}</span></div>
                <button type="button" data-testid={`save-${show.id}`} aria-label={`${isSaved ? 'Remove' : 'Save'} ${show.artist}${isSaved ? ' from timetable' : ' to timetable'}`} aria-pressed={isSaved} className="save-button" onClick={() => toggleSave(show.id)}><Icon type="bookmark" filled={isSaved}/></button>
              </div>;
            })}
            {filtered.length === 0 && <div className="empty" data-testid="empty"><span className="empty-icon" aria-hidden="true"><Icon type={savedOnly && !query ? 'bookmark' : 'search'}/></span><strong>{savedOnly && !query.trim() ? 'No saved sets yet.' : 'No matching artists.'}</strong><p>{savedOnly && !query.trim() ? 'Save an artist to build your personal timetable.' : 'Try another search or clear the search to see more sets.'}</p></div>}
          </div>
          <footer className="schedule-footer"><span>SHOWING {filtered.length} OF {shows.length} SETS</span><span>{activeCount} SAVED</span></footer>
        </section>
      </main>
      <footer className="page-footer"><span>SIGNAL / 18.09 / DETROIT</span><span>ALL TIMES LOCAL · EDT</span></footer>
    </div>
  );
}

const css = `
  :root { color-scheme: dark; }
  .signal-app, .signal-app * { box-sizing: border-box; }
  .signal-app { --ink: #171916; --paper: #ebe8da; --orange: #ff683d; --mono: Mono, 'Geist Mono', ui-monospace, monospace; font-family: Geist, 'Arial', sans-serif; background: var(--ink); color: var(--paper); min-height: 100vh; padding: 0 clamp(16px, 4vw, 64px); }
  .signal-app button, .signal-app input { font: inherit; }
  .signal-app button { cursor: pointer; min-height: 44px; min-width: 44px; }
  .signal-app button:focus-visible, .signal-app input:focus-visible { outline: 2px solid #283ec0; outline-offset: 3px; }
  .masthead, .content, .page-footer { width: 100%; max-width: 1500px; margin: 0 auto; }
  .masthead { display:flex; align-items: center; justify-content: space-between; gap: 20px; padding: 26px 0 20px; border-bottom: 1px solid #747469; }
  .identity { display: flex; align-items: center; gap: 11px; color: var(--orange); flex: 1; }
  .brand-mark { width: 39px; flex-shrink: 0; }
  .wordmark { color: var(--paper); font-size: clamp(36px, 5.3vw, 66px); font-weight: 900; letter-spacing: -.095em; line-height: .79; }
  .wordmark span { color: var(--orange); }
  .mast-tag, .mast-date span, .page-footer, .section-kicker, .sleeve-caption, .art-top, .art-bottom, .schedule-kicker, .list-heading, .schedule-footer, .feature-top, .feature-details span { font-family: var(--mono); font-size: 11px; line-height: 1.4; font-weight: 500; letter-spacing: .025em; }
  .mast-tag { color: #cecbbe; flex: 1; }
  .mast-date { text-align: right; display: flex; flex-direction: column; gap: 3px; }
  .mast-date strong { font-size: 22px; line-height: 1; letter-spacing: -.04em; }
  .mast-date span { color: #cecbbe; }
  .content { display:flex; align-items: flex-start; gap: clamp(24px, 3vw, 48px); padding: 28px 0 26px; }
  .feature { flex: .85; min-width: 0; }
  .section-kicker, .sleeve-caption { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: #d8d5c6; }
  .section-kicker { margin-bottom: 12px; }
  .section-kicker > span:first-child { display: flex; align-items: center; gap: 8px; }
  .live-dot { width: 8px; height: 8px; background: var(--orange); border-radius: 100%; flex-shrink: 0; }
  .sleeve { background: #12130f; border: 1px solid #6f6d61; }
  .signal-art { padding: 14px 17px 9px; color: #c7c4b6; overflow: hidden; }
  .art-top, .art-bottom { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
  .art-top { padding-bottom: 2px; }
  .art-bottom { border-top: 1px solid #5c5c50; padding-top: 8px; }
  .art-bars { display: flex; align-items: center; gap: 2px; height: 22px; }
  .art-bars i { display: block; background: var(--orange); width: 2px; }
  .waveform { width: 100%; height: auto; display: block; }
  .wave-lines { animation: engage 550ms ease-out both; transform-origin: center; transform-box: fill-box; }
  @keyframes engage { from { opacity: 0; transform: scale(.76) rotate(-10deg); } to { opacity: 1; transform: scale(1) rotate(0); } }
  .sleeve-label { background: var(--orange); color: var(--ink); padding: 20px clamp(17px, 2.25vw, 30px) 24px; min-width: 0; }
  .feature-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .feature-arrow { font-size: 29px; line-height: .8; }
  .feature-name { margin: 16px 0 26px; font-size: clamp(43px, 5.4vw, 85px); line-height: .93; font-weight: 850; letter-spacing: -.075em; overflow-wrap: anywhere; min-height: 1.86em; background: var(--orange); color: var(--ink); }
  .feature-details { display: flex; gap: 20px; border-top: 1px solid #4d291d; padding-top: 12px; }
  .feature-details > div { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
  .feature-details strong { font-size: clamp(20px, 2.3vw, 32px); line-height: 1.1; font-weight: 750; letter-spacing: -.05em; overflow-wrap: anywhere; }
  .sleeve-caption { margin-top: 12px; }
  .timetable { background: var(--paper); color: var(--ink); flex: 1.35; min-width: 0; }
  .schedule-header { padding: 20px clamp(18px, 2.2vw, 32px) 16px; }
  .schedule-kicker { display: flex; justify-content: space-between; gap: 8px; }
  .schedule-header h2 { font-size: clamp(36px, 4.6vw, 70px); line-height: .95; letter-spacing: -.075em; margin: 21px 0 22px; font-weight: 850; }
  .schedule-header h2 span { color: #a63012; }
  .controls { display: flex; gap: 8px; }
  .search-box { display: flex; align-items: center; gap: 8px; border: 1px solid #65665e; padding-left: 11px; flex: 1; min-width: 0; background: #f6f3e7; }
  .search-box svg { flex-shrink: 0; }
  .search-box input { border: 0; background: transparent; width: 100%; color: var(--ink); font-size: 15px; min-height: 44px; min-width: 0; border-radius: 0; }
  .search-box input::placeholder { color: #595b51; opacity: 1; }
  .search-box input::-webkit-search-cancel-button { display: none; }
  .clear-button { color: #494d45; background: transparent; border: none; padding: 0 9px; text-decoration: underline; text-underline-offset: 2px; font-size: 13px !important; }
  .filter-button { display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--ink); background: transparent; border: 1px solid #65665e; padding: 0 12px; font-weight: 650 !important; font-size: 14px !important; white-space: nowrap; }
  .filter-button[aria-pressed=true] { background: var(--ink); color: var(--paper); }
  .save-count { font-family: var(--mono); font-size: 11px; border: 1px solid currentColor; min-width: 20px; padding: 2px; text-align: center; }
  .list-heading, .show-row { display: flex; width: 100%; align-items: center; gap: 12px; padding: 0 clamp(18px, 2.2vw, 32px); }
  .list-heading { background: var(--ink); color: var(--paper); height: 32px; }
  .list-heading > :nth-child(1), .show-time { flex: 0 0 58px; }
  .list-heading > :nth-child(2), .artist-button { flex: 1; min-width: 0; }
  .list-heading > :nth-child(3), .stage { flex: 0 0 clamp(81px, 7.5vw, 112px); min-width: 0; }
  .bookmark-heading { text-align: center; flex: 0 0 44px; }
  .show-row { min-height: 69px; border-bottom: 1px solid #b1afa2; position: relative; }
  .show-row.selected { background: #fbd2bd; box-shadow: inset 5px 0 #a63012; }
  .show-time { font-family: var(--mono); font-size: 16px; font-weight: 650; align-self: center; }
  .artist-button { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 3px; text-align: left; color: inherit; background: transparent; border: 0; padding: 10px 0; min-width: 44px; }
  .artist-button strong { font-size: clamp(17px, 1.6vw, 23px); line-height: 1.12; font-weight: 750; letter-spacing: -.04em; overflow-wrap: anywhere; max-width: 100%; }
  .artist-button > span { font-size: 13px; line-height: 1.22; color: #51534b; overflow-wrap: anywhere; max-width: 100%; }
  .artist-button:hover strong { text-decoration: underline; text-underline-offset: 3px; }
  .stage { display: flex; gap: 6px; align-items: center; font-family: var(--mono); font-size: 12px; overflow-wrap: anywhere; }
  .stage-dot { width: 8px; height: 8px; flex-shrink: 0; }
  .stage-dot.atrium { background: #464f26; border-radius: 50%; }
  .stage-dot.foundry { background: #a63012; transform: rotate(45deg); }
  .save-button { display: flex; align-items: center; justify-content: center; background: transparent; color: var(--ink); border: 1px solid #929184; height: 44px; flex: 0 0 44px; padding: 0; }
  .save-button[aria-pressed=true] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .save-button:hover:not([aria-pressed=true]), .filter-button:hover:not([aria-pressed=true]) { background: #d9d4c4; }
  .clear-button:hover { color: #a63012; }
  .empty { display: flex; flex-direction: column; align-items: center; text-align: center; justify-content: center; padding: 50px 20px; gap: 8px; min-height: 224px; }
  .empty-icon { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 1px solid #858476; border-radius: 50%; }
  .empty strong { font-size: 21px; }
  .empty p { margin: 0; color: #51534b; font-size: 14px; max-width: 310px; }
  .schedule-footer { display: flex; justify-content: space-between; padding: 12px clamp(18px, 2.2vw, 32px); gap: 12px; font-size: 10px; }
  .page-footer { display: flex; justify-content: space-between; gap: 12px; border-top: 1px solid #747469; color: #c7c4b6; padding: 13px 0 24px; }
  @media (max-width: 1000px) {
    .content { flex-direction: column; gap: 26px; }
    .feature, .timetable { width: 100%; }
    .sleeve { display: flex; }
    .signal-art { flex: 1.05; min-width: 0; align-self: center; }
    .sleeve-label { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
    .feature-name { font-size: clamp(40px, 6vw, 72px); }
    .schedule-header h2 { font-size: clamp(37px, 6vw, 62px); }
    .list-heading > :nth-child(3), .stage { flex-basis: 112px; }
  }
  @media (max-width: 580px) {
    .masthead { gap: 10px; padding: 20px 0 15px; }
    .brand-mark { width: 29px; }
    .identity { gap: 7px; }
    .mast-tag { display: none; }
    .mast-date strong { font-size: 18px; }
    .mast-date span { font-size: 10px; }
    .content { gap: 24px; padding: 19px 0; }
    .sleeve { display: block; }
    .signal-art { padding: 10px 13px 7px; }
    .waveform { height: 225px; }
    .sleeve-label { padding: 14px 17px 17px; }
    .feature-name { font-size: clamp(38px, 10vw, 56px); margin: 9px 0 15px; min-height: 1.86em; }
    .schedule-header { padding: 15px 12px 12px; }
    .schedule-header h2 { margin: 16px 0; }
    .controls { gap: 6px; }
    .search-box { padding-left: 7px; gap: 5px; }
    .search-box > svg { width: 18px; }
    .search-box input { font-size: 13px; }
    .clear-button { padding: 0 6px; font-size: 12px !important; }
    .filter-button { gap: 4px; padding: 0 7px; font-size: 12px !important; }
    .filter-button > svg { width: 17px; }
    .save-count { min-width: 17px; }
    .list-heading, .show-row { padding: 0 12px; gap: 8px; }
    .list-heading > :nth-child(1), .show-time { flex-basis: 43px; }
    .show-time { font-size: 13px; }
    .list-heading > :nth-child(3), .stage { flex-basis: 67px; }
    .stage { font-size: 10px; gap: 4px; }
    .stage-dot { height: 6px; width: 6px; }
    .artist-button strong { font-size: 17px; }
    .artist-button > span { font-size: 11px; }
    .show-row { min-height: 66px; }
    .schedule-footer { padding: 12px; }
    .page-footer { font-size: 10px; }
  }
  @media (max-width: 350px) {
    .signal-app { padding: 0 10px; }
    .controls { flex-wrap: wrap; }
    .search-box { flex-basis: 100%; }
    .filter-button { flex: 1; }
    .list-heading, .show-row { gap: 6px; padding-left: 8px; padding-right: 8px; }
    .stage { flex-direction: column; align-items: flex-start; }
    .list-heading > :nth-child(3), .stage { flex-basis: 56px; }
  }
  @media (prefers-reduced-motion: reduce) { .wave-lines { animation: none; } }
`;
