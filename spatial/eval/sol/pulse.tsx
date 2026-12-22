import React, { useEffect, useState } from 'react';

type Show = { id: string; artist: string; stage: string; time: string; genre: string };

const palette = ['#DDFB55', '#FF9F70', '#8CECFA', '#E4BFFF', '#FFF084', '#FFBEE1', '#B6E3A4', '#F5B25A'];
const storageKey = 'signal-detroit-saved-shows';

function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function Bookmark({ filled = false }: { filled?: boolean }) {
  return <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" fill={filled ? 'currentColor' : 'none'}><path d="M4 2h10a1 1 0 0 1 1 1v17l-6-4-6 4V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
}

function SearchIcon() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.8"/><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
}

function Artwork({ show, index }: { show: Show; index: number }) {
  const seed = Array.from(show.id + show.artist).reduce((sum, char, i) => (sum + char.charCodeAt(0) * (i + 11)) % 997, 0);
  const phase = (seed % 48) * Math.PI / 24;
  const harmonics = 3 + seed % 4;
  const tilt = -25 + seed % 51;
  const sweeps = Array.from({ length: 25 }, (_, layer) => {
    const radius = 23 + layer * 12.5;
    const points = Array.from({ length: 173 }, (_, step) => {
      const angle = step * Math.PI * 2 / 172;
      const modulation = 1 + .13 * Math.sin(angle * harmonics + phase + layer * .16) + .055 * Math.cos(angle * 2 - layer * .09);
      const x = 300 + Math.cos(angle) * radius * modulation;
      const y = 230 + Math.sin(angle) * radius * modulation * .66 + 29 * Math.sin(angle + layer * .06);
      return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return points.join(' ') + 'Z';
  });
  return (
    <div className="signal-art" aria-hidden="true" key={show.id}>
      <svg className="art-image" viewBox="0 0 600 460" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="signal-print" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#1B1D17" opacity=".19" /></pattern>
          <clipPath id="signal-drawing"><rect x="0" y="0" width="600" height="460"/></clipPath>
        </defs>
        <rect width="600" height="460" fill="var(--accent)" />
        <rect width="600" height="460" fill="url(#signal-print)" />
        <g clipPath="url(#signal-drawing)">
          <path d="M32 95H568M32 365H568M70 40V420M530 40V420" stroke="#1B1D17" strokeWidth=".7" opacity=".35" strokeDasharray="3 5" />
          <g transform={`rotate(${tilt} 300 230)`} fill="none" stroke="#1B1D17">
            {sweeps.map((path, i) => <path key={i} d={path} strokeWidth={i % 6 === 0 ? 3.4 : i % 3 === 0 ? 1.8 : 1.05} opacity={i % 6 === 0 ? 1 : .84} />)}
          </g>
          <circle cx="300" cy="230" r="23" fill="#1B1D17" />
          <circle cx="300" cy="230" r="8" fill="var(--accent)" />
          <path d="M300 208V252M278 230H322" stroke="var(--accent)" strokeWidth="1" />
        </g>
        <path d="M23 49V23H49M551 23H577V49M577 411V437H551M49 437H23V411" stroke="#1B1D17" strokeWidth="2" fill="none"/>
        <g transform="translate(541 383)" fill="#1B1D17"><path d="M0 0h3v26H0zm6 0h1v26H6zm4 0h4v26h-4zm7 0h2v26h-2zm5 0h1v26h-1zm4 0h4v26h-4zm7 0h1v26h-1z"/></g>
      </svg>
      <div className="art-overline"><span>SGNL / DET</span><span>18 SEP • 42° N</span></div>
      <div className="art-bottom"><span className="art-index">{String(index + 1).padStart(2, '0')}</span><span>FREQUENCY<br/>SERIES / {String(index + 1).padStart(2, '0')}</span></div>
    </div>
  );
}

export default function App({ shows }: { shows: Show[] }) {
  const [selected, setSelected] = useState(() => shows[0]?.id);
  const [saved, setSaved] = useState<string[]>(readSaved);
  const [search, setSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const feature = shows.find(show => show.id === selected) ?? shows[0];
  const featureIndex = feature ? shows.indexOf(feature) : 0;
  const accent = palette[featureIndex % palette.length];
  const visible = shows.filter(show => show.artist.toLowerCase().includes(search.trim().toLowerCase()) && (!savedOnly || saved.includes(show.id)));
  const savedCount = shows.filter(show => saved.includes(show.id)).length;

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* Storage may be unavailable on a shared venue device. */ }
  }, [saved]);

  function toggleSave(id: string) {
    setSaved(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
  }

  return (
    <div className="signal" style={{ '--accent': accent } as React.CSSProperties}>
      <style>{styles}</style>
      <header className="signal-header">
        <div className="brand" aria-label="SIGNAL">
          <svg aria-hidden="true" viewBox="0 0 52 38" width="52" height="38" fill="none"><path d="M1 34 13 4l9 30 9-30 9 30L51 4" stroke="currentColor" strokeWidth="3" strokeLinejoin="bevel" /></svg>
          <span>SIGNAL<span className="brand-dot">.</span></span>
        </div>
        <div className="brand-caption">Independent electronic<br/>music festival</div>
        <div className="date-lockup"><span>DETROIT, MI</span><strong>18 SEP<span className="date-stop">/</span></strong></div>
      </header>
      <main className="signal-main">
        {feature && <section className="feature-panel" aria-label="Selected performance">
          <div className="feature-bar"><span><i className="live-dot"/> ARTIST SELECTED</span><span>{String(featureIndex + 1).padStart(2, '0')} / {String(shows.length).padStart(2, '0')}</span></div>
          <Artwork show={feature} index={featureIndex}/>
          <div className="feature-title">
            <p className="feature-genre">{feature.genre}</p>
            <h1 data-testid="feature">{feature.artist}</h1>
            <div className="feature-details"><span className="feature-time">{feature.time}</span><span><span className="detail-label">STAGE</span>{feature.stage}</span></div>
          </div>
          <div className="feature-footer"><span>18 SEPTEMBER / DETROIT</span><span>↗&nbsp; SOUND IN MOTION</span></div>
        </section>}
        <section className="running-order" aria-label="Festival running order">
          <div className="schedule-heading"><div><p className="eyebrow">18.09 &nbsp; / &nbsp; PROGRAMME</p><h2>Running order<span>.</span></h2></div><span className="schedule-count">{String(shows.length).padStart(2, '0')}<br/><small>SETS</small></span></div>
          <div className="utilities">
            <div className="search-box"><SearchIcon/><input data-testid="search" type="search" aria-label="Search artists" placeholder="Find an artist" value={search} onChange={event => setSearch(event.target.value)} /><button data-testid="clear" type="button" className="clear-button" aria-label="Reset search" onClick={() => setSearch('')}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></button></div>
            <button type="button" data-testid="saved" className="saved-filter" aria-pressed={savedOnly} onClick={() => setSavedOnly(value => !value)}><Bookmark filled={savedOnly}/><span>Saved <span className="saved-count">{savedCount}</span></span></button>
          </div>
          <div className="table-heading" aria-hidden="true"><span>TIME</span><span>ARTIST / SOUND</span><span>STAGE</span><span></span></div>
          <div className="schedule-rows">
            {visible.length ? visible.map(show => {
              const active = show.id === feature?.id;
              const isSaved = saved.includes(show.id);
              return <div className={`schedule-row${active ? ' selected' : ''}`} key={show.id} data-testid={`row-${show.id}`}>
                <span className="row-time">{show.time}</span>
                <button type="button" className="artist-button" data-testid={`pick-${show.id}`} aria-pressed={active} onClick={() => setSelected(show.id)}><span className="row-artist">{show.artist}</span><span className="row-genre">{show.genre}</span></button>
                <span className={`stage stage-${show.stage.toLowerCase()}`}><i aria-hidden="true"/>{show.stage}</span>
                <button type="button" data-testid={`save-${show.id}`} className="save-button" aria-label={`${isSaved ? 'Remove' : 'Save'} ${show.artist}${isSaved ? ' from saved shows' : ''}`} aria-pressed={isSaved} onClick={() => toggleSave(show.id)}><Bookmark filled={isSaved}/></button>
              </div>;
            }) : <div className="empty-state" data-testid="empty" role="status">{savedOnly ? 'No saved artists match your search.' : 'No artists match your search.'}</div>}
          </div>
          <div className="schedule-footer"><span><i className="stage-key atrium"/> ATRIUM</span><span><i className="stage-key foundry"/> FOUNDRY</span><span className="local-time">ALL TIMES LOCAL / ET</span></div>
        </section>
      </main>
      <footer className="site-footer"><span>SIGNAL — DETROIT, MICHIGAN</span><span>INDEPENDENT FREQUENCIES. SHARED SPACE.</span></footer>
    </div>
  );
}

const styles = `
  .signal { --ink: #F3F1E8; --sub: #A7AAA1; --ground: #171916; --border: #3A3E36; background: var(--ground); color: var(--ink); min-height: 100vh; max-width: 100%; padding: 0 clamp(16px, 4vw, 64px); font-family: Geist, 'Helvetica Neue', Arial, sans-serif; font-size: 15px; line-height: 1.3; display: flex; flex-direction: column; }
  .signal *, .signal *::before, .signal *::after { box-sizing: border-box; }
  .signal { box-sizing: border-box; }
  .signal button, .signal input { font: inherit; color: inherit; }
  .signal button { cursor: pointer; }
  .signal button:focus-visible, .signal input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; z-index: 2; }
  .signal-header, .signal-main, .site-footer { width: 100%; max-width: 1380px; margin: 0 auto; }
  .signal-header { display: flex; min-height: 104px; gap: 24px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--border); }
  .brand { display: flex; align-items: center; gap: 9px; flex-shrink: 0; font-size: clamp(30px,4.4vw,58px); font-weight: 900; letter-spacing: -.085em; line-height: .94; }
  .brand svg, .brand-dot { color: #DDFB55; }
  .brand-caption { border-left: 1px solid var(--border); padding-left: 24px; font-size: 12px; font-weight: 500; color: #C4C7B9; line-height: 1.35; }
  .date-lockup { display: flex; flex-direction: column; align-items: flex-end; margin-left: auto; font-family: Mono, 'Courier New', monospace; font-size: 11px; line-height: 1.3; color: var(--sub); }
  .date-lockup strong { color: var(--ink); font-weight: 700; font-size: clamp(22px, 3vw, 35px); letter-spacing: -.07em; white-space: nowrap; }
  .date-stop { color: #DDFB55; margin-left: 3px; }
  .signal-main { display: flex; align-items: flex-start; gap: clamp(22px, 3.5vw, 54px); padding: 30px 0 32px; flex: 1; }
  .feature-panel { flex: 1 1 43%; min-width: 0; background: #242720; }
  .feature-bar, .feature-footer { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 13px 17px; color: #C5C8BA; font-family: Mono, 'Courier New', monospace; font-size: 10px; letter-spacing: .025em; line-height: 1.45; }
  .feature-bar > span:first-child { display: inline-flex; gap: 8px; align-items: center; }
  .live-dot { display: inline-block; background: var(--accent); width: 8px; height: 8px; border-radius: 50%; }
  .signal-art { position: relative; isolation: isolate; overflow: hidden; background: var(--accent); height: clamp(250px,32vw,410px); }
  .art-image { display: block; width: 100%; height: 100%; animation: imprint .48s cubic-bezier(.18,.8,.2,1) both; }
  @keyframes imprint { from { transform: scale(1.14) rotate(-2deg); opacity: .38; } to { transform: scale(1) rotate(0); opacity: 1; } }
  .art-overline, .art-bottom { position: absolute; left: 16px; right: 16px; display: flex; justify-content: space-between; color: #1B1D17; font: 700 10px/1.15 Mono,'Courier New',monospace; letter-spacing: .02em; pointer-events: none; }
  .art-overline { top: 12px; }
  .art-overline span, .art-bottom span { background: var(--accent); padding: 2px 4px; }
  .art-bottom { bottom: 14px; align-items: flex-end; }
  .art-bottom span:last-child { text-align: right; }
  .art-bottom .art-index { font: 900 clamp(32px,5vw,64px)/.8 Geist,Arial,sans-serif; letter-spacing: -.08em; }
  .feature-title { background: #242720; padding: clamp(16px,2.4vw,30px); }
  .feature-genre { margin: 0 0 9px; font: italic 17px/1.2 News, Georgia, serif; color: #D6D7CA; }
  .feature-title h1 { overflow-wrap: anywhere; font-size: clamp(41px,5.1vw,81px); letter-spacing: -.07em; font-weight: 780; line-height: .95; color: var(--accent); background-color: #242720; margin: 0 0 23px; }
  .feature-details { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 22px; color: #F3F1E8; font-size: 19px; font-weight: 570; }
  .feature-time { font: 600 clamp(27px,3vw,44px)/1 Mono,'Courier New',monospace; letter-spacing: -.055em; }
  .detail-label { display: block; margin-bottom: 3px; color: var(--sub); font: 10px/1.1 Mono,'Courier New',monospace; letter-spacing: .06em; }
  .feature-footer { border-top: 1px solid #494D43; flex-wrap: wrap; }
  .running-order { flex: 1 1 57%; min-width: 0; }
  .schedule-heading { display: flex; justify-content: space-between; gap: 10px; align-items: flex-end; margin: 2px 0 22px; }
  .eyebrow { margin: 0 0 9px; color: #B8BBAE; font: 11px/1.3 Mono,'Courier New',monospace; letter-spacing: .05em; }
  .schedule-heading h2 { font-size: clamp(31px,4vw,59px); letter-spacing: -.075em; line-height: .95; font-weight: 760; margin: 0; overflow-wrap: anywhere; }
  .schedule-heading h2 span { color: #DDFB55; }
  .schedule-count { text-align: right; color: #DDFB55; font: 600 27px/.85 Mono,'Courier New',monospace; letter-spacing: -.07em; }
  .schedule-count small { font-size: 10px; color: var(--sub); letter-spacing: .04em; }
  .utilities { display: flex; align-items: stretch; flex-wrap: wrap; gap: 9px; margin-bottom: 24px; }
  .search-box { flex: 1 1 170px; display: flex; align-items: center; gap: 9px; min-width: 0; border: 1px solid #53584B; background: #20231D; padding-left: 13px; color: #CED0C6; }
  .search-box > svg { flex-shrink: 0; }
  .search-box input { min-width: 0; flex: 1 1 0; border: none; background: transparent; padding: 10px 0; color: var(--ink); height: 44px; border-radius: 0; appearance: none; }
  .search-box input::placeholder { color: #A7AAA1; opacity: 1; }
  .search-box input::-webkit-search-cancel-button { display: none; }
  .clear-button { flex: 0 0 44px; min-height: 44px; padding: 0; display: flex; align-items: center; justify-content: center; background: transparent; border: 0; color: #C5C8BA; }
  .clear-button:hover { background: #35392F; }
  .saved-filter { min-height: 46px; background: #242720; border: 1px solid #53584B; padding: 0 13px; display: flex; flex: 0 0 auto; align-items: center; justify-content: center; gap: 8px; font-weight: 650; }
  .saved-filter[aria-pressed='true'] { color: #171916; background: #DDFB55; border-color: #DDFB55; }
  .saved-filter[aria-pressed='true']:focus-visible { outline-color: #F3F1E8; }
  .saved-filter:hover:not([aria-pressed='true']) { border-color: #DDFB55; }
  .saved-count { font-size: 13px; font-family: Mono,'Courier New',monospace; padding-left: 3px; }
  .table-heading { display: flex; color: #A7AAA1; align-items: center; font: 10px/1.25 Mono,'Courier New',monospace; letter-spacing: .045em; gap: 10px; padding: 0 10px 9px; border-bottom: 1px solid #666B5D; }
  .table-heading span:nth-child(1), .row-time { flex: 0 0 clamp(54px,6vw,79px); }
  .table-heading span:nth-child(2), .artist-button { flex: 1 1 0; min-width: 0; }
  .table-heading span:nth-child(3), .stage { flex: 0 0 85px; }
  .table-heading span:nth-child(4), .save-button { flex: 0 0 44px; }
  .schedule-row { position: relative; display: flex; align-items: center; gap: 10px; min-height: 64px; border-bottom: 1px solid #40443B; padding: 3px 10px; }
  .schedule-row.selected { background: #292E23; box-shadow: inset 3px 0 0 var(--accent); }
  .row-time { color: #D0D3C6; font: 500 clamp(14px,1.45vw,20px)/1.3 Mono,'Courier New',monospace; letter-spacing: -.045em; }
  .artist-button { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; background: transparent; border: 0; text-align: left; min-height: 52px; padding: 5px 0; overflow-wrap: anywhere; }
  .row-artist { font-size: clamp(17px,1.65vw,23px); font-weight: 690; line-height: 1.1; letter-spacing: -.035em; max-width: 100%; }
  .artist-button:hover .row-artist { text-decoration: underline; text-underline-offset: 3px; }
  .selected .row-artist, .selected .row-time { color: var(--accent); }
  .row-genre { color: #B8BBAE; font-size: 12px; margin-top: 4px; max-width: 100%; }
  .stage { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #D1D3C8; overflow-wrap: anywhere; }
  .stage i,.stage-key { width: 8px; height: 8px; background: #98E5D7; flex-shrink: 0; display: inline-block; border-radius: 50%; }
  .stage-foundry i, .stage-key.foundry { background: #FF9F70; border-radius: 0; transform: rotate(45deg) scale(.8); }
  .save-button { height: 44px; width: 44px; display: flex; align-items: center; justify-content: center; border: 1px solid transparent; padding: 0; background: transparent; color: #C6C9BA; }
  .save-button:hover { color: #DDFB55; background: #3A3E36; }
  .save-button[aria-pressed='true'] { color: #DDFB55; }
  .empty-state { padding: 32px 12px; border-bottom: 1px solid #40443B; color: #D1D3C8; }
  .schedule-footer { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; margin-top: 14px; color: #B8BBAE; font: 10px/1.3 Mono,'Courier New',monospace; letter-spacing: .025em; }
  .schedule-footer span { display: flex; align-items: center; gap: 6px; }
  .local-time { margin-left: auto; }
  .site-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 16px 0 20px; border-top: 1px solid var(--border); color: #A7AAA1; font: 10px/1.35 Mono,'Courier New',monospace; letter-spacing: .035em; }
  @media (min-width: 1450px) { .schedule-row { min-height: 70px; } }
  @media (max-width: 940px) { .signal-main { flex-direction: column; gap: 36px; } .feature-panel, .running-order { flex: 0 0 auto; width: 100%; } .feature-panel { display: flex; flex-wrap: wrap; } .feature-bar,.feature-footer { width: 100%; } .signal-art { flex: 1 1 48%; height: auto; min-height: 285px; } .feature-title { flex: 1 1 45%; min-width: 0; display: flex; flex-direction: column; justify-content: center; } .art-image { position: absolute; inset: 0; } .feature-title h1 { font-size: clamp(44px,7vw,74px); } }
  @media (max-width: 560px) { .signal-header { min-height: 78px; gap: 8px; } .brand { font-size: 38px; gap: 6px; } .brand svg { width: 35px; height: 29px; } .brand-caption { display: none; } .date-lockup strong { font-size: 24px; } .signal-main { padding-top: 18px; gap: 28px; } .feature-panel { display: block; } .signal-art { height: clamp(220px,70vw,340px); min-height: 0; } .feature-title { min-width: 0; padding: 19px; } .feature-title h1 { font-size: clamp(40px,11vw,65px); margin-bottom: 16px; } .feature-genre { margin-bottom: 5px; } .feature-footer { display: none; } .feature-bar { padding: 10px 13px; } .schedule-heading { margin-bottom: 17px; } .utilities { margin-bottom: 20px; } .table-heading, .schedule-row { gap: 7px; padding-left: 7px; padding-right: 2px; } .table-heading span:nth-child(1), .row-time { flex-basis: 48px; } .table-heading span:nth-child(3), .stage { flex-basis: 64px; } .stage { gap: 4px; font-size: 11px; } .stage i { width: 6px; height: 6px; } .row-artist { font-size: 17px; } .local-time { margin-left: 0; } }
  @media (max-width: 335px) { .brand { font-size: 30px; } .brand svg { width: 25px; } .date-lockup strong { font-size: 21px; } .schedule-row { flex-wrap: wrap; } .table-heading { display: none; } .table-heading span:nth-child(1), .row-time { flex-basis: 47px; } .artist-button { flex-basis: calc(100% - 95px); } .stage { margin-left: 54px; flex: 1 1 0; padding: 0 0 8px; } .save-button { margin-left: auto; margin-bottom: 4px; } .feature-details { gap: 16px; } .art-overline { font-size: 9px; } }
  @media (prefers-reduced-motion: reduce) { .signal *, .signal *::before, .signal *::after { animation: none !important; transition: none !important; } }
`;
