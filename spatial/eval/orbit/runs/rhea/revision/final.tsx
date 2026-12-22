import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@ui-sdk/react/input';

type SkyObject = { id: string; name: string; window: string; altitude: number; kind: string; mag: number };
type Screen = 'tonight' | 'atlas' | 'object' | 'saved' | 'session';

const NAV: { id: Screen; label: string }[] = [
  { id: 'tonight', label: 'Tonight' },
  { id: 'atlas', label: 'Atlas' },
  { id: 'object', label: 'Target' },
  { id: 'saved', label: 'Saved' },
  { id: 'session', label: 'Session' },
];

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    tonight: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/><circle cx="12" cy="12" r="4"/></>,
    atlas: <><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c-5 5-5 11 0 16m0-16c5 5 5 11 0 16"/></>,
    object: <><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/></>,
    saved: <path d="M7 3h10v18l-5-3.5L7 21V3Z"/>,
    session: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2M9 2h6"/></>,
    arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.3 15.3 5 5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
  };
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function seedFor(object: SkyObject) {
  return Array.from(object.name + object.id).reduce((sum, char) => (Math.imul(sum, 31) + char.charCodeAt(0)) >>> 0, 7);
}

function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function Mark({ object, large = false }: { object: SkyObject; large?: boolean }) {
  const random = seeded(seedFor(object));
  const isGalaxy = object.kind.toLowerCase().includes('galaxy');
  const isPlanet = object.kind.toLowerCase().includes('planet');
  const isCluster = object.kind.toLowerCase().includes('cluster');
  const count = large ? 360 : 55;
  const angle = (seedFor(object) % 29) - 39;
  const points = Array.from({ length: count }, (_, i) => {
    const turn = random() * Math.PI * 2;
    const r = Math.pow(random(), isGalaxy ? 1.55 : 0.7) * 96;
    const bend = isGalaxy ? turn + r / 23 : turn;
    const x = Math.cos(bend) * r * (isGalaxy ? 1.65 : 1);
    const y = Math.sin(bend) * r * (isGalaxy ? 0.48 : 0.87);
    const opacity = 0.3 + random() * 0.69;
    const size = 0.65 + Math.pow(random(), 5) * (isCluster ? 4.1 : 2.1);
    return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={size.toFixed(2)} opacity={opacity.toFixed(2)} fill={i % 7 === 0 ? '#fff2ec' : '#ff715c'}/>;
  });
  return <g transform={`rotate(${angle})`}>
    {isPlanet ? <g><circle cx="0" cy="0" r="43" fill="#1c1715" stroke="#ff715c" strokeWidth="1.5"/>
      {[-24, -11, 3, 17, 29].map(y => <path key={y} d={`M${-Math.sqrt(43**2-y**2)} ${y} Q0 ${y+8} ${Math.sqrt(43**2-y**2)} ${y}`} fill="none" stroke="#ff715c" opacity=".5"/>)}
      <ellipse rx="88" ry="23" stroke="#ff715c" strokeWidth="2" fill="none"/>
      <ellipse rx="101" ry="31" stroke="#ff715c" strokeWidth="1" fill="none" opacity=".5"/></g> :
      <g>
        {isGalaxy && [26, 50, 76, 104, 140].map(r => <ellipse key={r} rx={r} ry={r * .33} stroke="#ff715c" strokeWidth="0.9" fill="none" opacity={.38 - r / 600}/>)}
        {!isGalaxy && !isCluster && [34, 62, 87].map((r, i) => <path key={r} d={`M${-r} 0 C${-r} ${-r*1.2} ${r*0.8} ${-r} ${r} -12 S${r*.6} ${r} 0 ${r*.7} S${-r} ${r} ${-r} 0Z`} stroke="#ff715c" fill="none" opacity={.15 + i * .04}/>)}
        {points}
        {isGalaxy && <circle r="4.8" fill="#ffe0da"/>}
      </g>}
  </g>;
}

function SkyChart({ object }: { object: SkyObject }) {
  const random = seeded(seedFor(object) + 13);
  const stars = Array.from({ length: 87 }, (_, i) => <circle key={i} cx={25 + random() * 550} cy={25 + random() * 340} r={random() * 1.05 + .25} fill="#e9ddd6" opacity={random() * .38 + .1}/>);
  const altitude = Math.max(0, Math.min(90, object.altitude));
  const angle = altitude * Math.PI / 180;
  const heightX = 95 * Math.cos(angle), heightY = -95 * Math.sin(angle);
  return <figure className="sky-chart" aria-label={`Celestial schematic of ${object.name} and its ${object.altitude} degree altitude`}>
    <svg viewBox="0 0 600 402" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="sky-glow"><stop offset="0" stopColor="#ff715c" stopOpacity=".11"/><stop offset="1" stopColor="#ff715c" stopOpacity="0"/></radialGradient>
        <pattern id="grid" width="39" height="39" patternUnits="userSpaceOnUse"><path d="M39 0H0V39" fill="none" stroke="#c0ada5" strokeOpacity=".07"/></pattern>
      </defs>
      <rect width="600" height="402" fill="url(#grid)"/>
      {stars}
      <g transform="translate(300 193)">
        <circle r="158" fill="url(#sky-glow)"/>
        {[57, 105, 151].map(r => <circle key={r} r={r} fill="none" stroke="#beb2ac" opacity=".25" strokeWidth=".8" strokeDasharray={r === 151 ? '1 6' : undefined}/>)}
        {Array.from({length: 72}, (_, i) => <line key={i} transform={`rotate(${i*5})`} y1="-151" y2={i%6===0 ? '-158':'-154'} stroke="#beb2ac" opacity={i%6===0?'.5':'.25'}/>)}
        <path d="M-177 0H177M0-173V173" fill="none" stroke="#beb2ac" strokeWidth=".7" strokeDasharray="3 7" opacity=".4"/>
        <g className="celestial-body"><Mark object={object} large/></g>
        <path d="M-168 -168h18m-18 0v18M168 168h-18m18 0v-18" fill="none" stroke="#ff715c" strokeWidth="1.3"/>
        <path d="M-168 168h18m-18 0v-18M168-168h-18m18 0v18" fill="none" stroke="#ff715c" strokeWidth="1.3"/>
      </g>
      <g fontFamily="Mono, monospace" fontSize="11" fill="#bcb1ad">
        <text x="22" y="18">SCHEMATIC / {object.kind.toUpperCase()}</text>
        <text x="578" y="18" textAnchor="end">MAG {object.mag.toFixed(1)}</text>
        <text x="22" y="382">FIELD OF VIEW</text>
        <text x="578" y="382" textAnchor="end">ALT {object.altitude}°</text>
      </g>
      <g transform="translate(470 324)" opacity=".9">
        <path d="M0 0H99M0 0V-99" stroke="#9b8c85" strokeWidth=".7" fill="none"/>
        <path d="M72 0 A72 72 0 0 0 0 -72" stroke="#9b8c85" strokeWidth=".8" fill="none" strokeDasharray="2 4"/>
        <path d={`M0 0 L${heightX} ${heightY}`} stroke="#ff715c" strokeWidth="1.5"/>
        <circle cx={heightX} cy={heightY} r="3" fill="#ff715c"/>
      </g>
    </svg>
    <figcaption><span className="chart-label"><span className="signal"/> Celestial study</span><span>{object.name}</span></figcaption>
  </figure>;
}

function SmallMark({ object }: { object: SkyObject }) {
  return <span className="small-mark" aria-hidden="true"><svg viewBox="-160 -105 320 210"><circle r="98" stroke="#8c746d" strokeWidth="3" fill="none" strokeDasharray="4 12"/><Mark object={object}/></svg></span>;
}

export default function App({ objects, brand }: { objects: SkyObject[]; brand: string }) {
  const [screen, setScreen] = useState<Screen>('tonight');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(objects[0]?.id);
  const [saved, setSaved] = useState<string[]>([]);
  const [time, setTime] = useState('21:30');
  const [confirmed, setConfirmed] = useState('');
  const first = objects[0];
  const current = objects.find(o => o.id === selected) || first;
  const matches = objects.filter(o => o.name.toLowerCase().includes(q.trim().toLowerCase()));
  const shortlist = objects.filter(o => saved.includes(o.id));
  const picked = current && saved.includes(current.id);
  const lastScreen = useRef(screen);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (lastScreen.current !== screen) {
      document.querySelector<HTMLElement>('[data-testid="title"]')?.focus({ preventScroll: true });
      lastScreen.current = screen;
    }
  }, [screen]);
  function open(object: SkyObject) { setSelected(object.id); setScreen('object'); }
  function toggle() {
    if (!current) return;
    setSaved(prev => prev.includes(current.id) ? prev.filter(id => id !== current.id) : [...prev, current.id]);
  }
  const primary = (label: string, action: () => void, options: { pressed?: boolean; disabled?: boolean; icon?: string } = {}) =>
    <button data-testid="primary" className="primary" type="button" onClick={action} aria-pressed={options.pressed} disabled={options.disabled}><span>{label}</span><Icon name={options.icon || 'arrow'}/></button>;
  const renderList = (items: SkyObject[], showPick: boolean) =>
    <div className="object-list">{items.map((o, i) => {
      const contents = <><SmallMark object={o}/><span className="list-name"><span>{o.name}</span><span className="meta">{o.kind} · {o.altitude}° altitude</span></span><span className="list-window">{o.window}</span>{showPick && <span className="list-arrow"><Icon name="arrow"/></span>}</>;
      return showPick ? <button type="button" key={o.id} data-testid={`pick-${o.id}`} className="list-row" onClick={() => open(o)}>{contents}</button> : <div key={o.id} className="list-row">{contents}</div>;
    })}</div>;
  return <div className="orbit">
    <style>{css}</style>
    <header className="top">
      <div className="top-inner">
        <div className="wordmark"><svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" fill="none"><circle cx="16" cy="16" r="8" stroke="currentColor" strokeWidth="1.8"/><ellipse cx="16" cy="16" rx="15" ry="6" stroke="currentColor" strokeWidth="1.7" transform="rotate(-37 16 16)"/><circle cx="25" cy="9" r="2.5" fill="currentColor"/></svg><span>{brand}</span></div>
        <nav className="navigation" aria-label="Screens">{NAV.map(item => <button type="button" key={item.id} data-testid={`nav-${item.id}`} className={screen === item.id ? 'nav-button active' : 'nav-button'} aria-current={screen === item.id ? 'page' : undefined} onClick={() => setScreen(item.id)}><Icon name={item.id}/><span>{item.label}</span></button>)}</nav>
        <div className="header-status"><span className="signal"/> FIELD GUIDE</div>
      </div>
    </header>
    {screen === 'tonight' && <main className="main tonight" data-testid="screen-tonight">
      <div className="heading"><div><div className="eyebrow"><span className="signal"/> THE OBSERVING FIELD</div><h1 tabIndex={-1} data-testid="title">Tonight<span>.</span></h1></div><p className="heading-aside">{objects.length} targets in the atlas</p></div>
      {first ? <div className="feature">
        <div className="briefing">
          <div className="eyebrow">FEATURED TARGET</div>
          <div className="hero-name">{first.name}</div>
          <p className="descriptor">{first.kind} · Magnitude {first.mag.toFixed(1)}</p>
          <div className="feature-stats">
            <div><span className="eyebrow">OBSERVING WINDOW</span><strong>{first.window}</strong></div>
            <div><span className="eyebrow">ALTITUDE</span><strong>{first.altitude}°</strong></div>
          </div>
          {primary('Explore the atlas', () => setScreen('atlas'))}
        </div>
        <SkyChart object={first}/>
      </div> : <div className="empty">No targets are available.{primary('Explore the atlas', () => setScreen('atlas'))}</div>}
    
    </main>}
    {screen === 'atlas' && <main className="main atlas" data-testid="screen-atlas">
      <div className="heading"><div><div className="eyebrow"><span className="signal"/> TARGET CATALOGUE</div><h1 tabIndex={-1} data-testid="title">Sky atlas<span>.</span></h1></div><p className="heading-aside">{objects.length} celestial {objects.length === 1 ? 'object' : 'objects'} to explore</p></div>
      <div className="atlas-toolbar">
        <label className="search"><Icon name="search"/><Input aria-label="Search sky" placeholder="Search sky" value={q} onValueChange={setQ}/></label>
        {primary('Open first match', () => matches[0] && open(matches[0]), {disabled: !matches.length})}
      </div>
      <div className="catalogue"><div className="section-header"><span>{matches.length} {matches.length === 1 ? 'RESULT' : 'RESULTS'}</span><span>OBSERVING WINDOW</span></div>{matches.length ? renderList(matches, true) : <div className="empty"><p>No sky objects match “{q}”.</p><p>Try a name like {first?.name || 'a different object'}.</p></div>}</div>
    </main>}
    {screen === 'object' && <main className="main object" data-testid="screen-object">
      <div className="heading"><div><div className="eyebrow"><span className="signal"/> SELECTED TARGET{current ? ' / ' + current.kind.toUpperCase() : ''}</div><h1 tabIndex={-1} data-testid="title">{current?.name || 'Target'}</h1></div></div>
      {current ? <div className="feature object-feature"><div className="briefing">
        <div className="eyebrow">BEST VIEWING WINDOW</div>
        <div className="hero-name observation-window">{current.window}</div>
        <div className="feature-stats"><div><span className="eyebrow">ALTITUDE</span><strong>{current.altitude}°</strong></div><div><span className="eyebrow">MAGNITUDE</span><strong>{current.mag.toFixed(1)}</strong></div></div>
        {primary(picked ? 'Saved — remove target' : 'Save to observing list', toggle, {pressed: !!picked, icon: picked ? 'check' : 'saved'})}
        <p className="quiet-note" aria-live="polite">{picked ? 'This target is in your observing list.' : 'Keep this target for your next observing session.'}</p>
      </div><SkyChart object={current}/></div> : <div className="empty">No target selected.{primary('Save target', toggle, {pressed: false, disabled: true})}</div>}
    </main>}
    {screen === 'saved' && <main className="main saved" data-testid="screen-saved">
      <div className="heading"><div><div className="eyebrow"><span className="signal"/> YOUR OBSERVING LIST</div><h1 tabIndex={-1} data-testid="title">Field notes<span>.</span></h1></div><p className="heading-aside">{shortlist.length} {shortlist.length === 1 ? 'target' : 'targets'} saved</p></div>
      <div className="saved-layout"><div className="saved-intro"><p className="hero-name">A night worth<br/>planning.</p><p className="descriptor">Take your favourite targets into the field and set a session time.</p>{primary('Plan a session', () => setScreen('session'))}</div><section className="saved-sheet"><div className="section-header"><span>YOUR TARGETS</span><span>{String(shortlist.length).padStart(2,'0')}</span></div>{shortlist.length ? renderList(shortlist, false) : <div className="empty empty-saved"><svg viewBox="0 0 90 90" width="72" height="72" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="45" cy="45" r="31" strokeDasharray="2 5"/><circle cx="45" cy="45" r="18"/><path d="M45 4v15M45 71v15M4 45h15M71 45h15M36 36l18 18M54 36 36 54"/></svg><p>Your sky list is clear.</p><p>Open the atlas, choose a target and save it to start an observing list.</p></div>}</section></div>
    </main>}
    {screen === 'session' && <main className="main session" data-testid="screen-session">
      <div className="heading"><div><div className="eyebrow"><span className="signal"/> OBSERVATION PLAN</div><h1 tabIndex={-1} data-testid="title">Night session<span>.</span></h1></div></div>
      <div className="session-layout">
        <section className="schedule"><div className="eyebrow">LOCAL START TIME</div><label className="time-label" htmlFor="start-time">When will you head out?</label><input type="time" id="start-time" data-testid="time" value={time} onChange={e => setTime(e.target.value)}/>{primary('Confirm session', () => setConfirmed(time), {disabled: !time, icon: 'check'})}<div className="confirmation" role="status">{confirmed ? <p data-testid="confirmed"><Icon name="check"/> Session confirmed for <b>{confirmed}</b></p> : <p>Choose a time to confirm your plan.</p>}</div></section>
        <section className="saved-sheet"><div className="section-header"><span>SESSION ITINERARY</span><span>{shortlist.length} {shortlist.length === 1 ? 'TARGET' : 'TARGETS'}</span></div>{shortlist.length ? renderList(shortlist, false) : <div className="empty"><p>No targets on the itinerary yet.</p><p>Saved sky objects will appear here with their individual observing windows.</p></div>}</section>
      </div>
    </main>}

  </div>
}

const css = `
:root{font-family:Geist,Arial,sans-serif;font-size:100%;color:#f3ece8;background:#121110;color-scheme:dark}
*{box-sizing:border-box}
body{overflow-x:hidden}
button,input{font:inherit}
button{cursor:pointer}
button:disabled{cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid #ff715c;outline-offset:3px;}
.orbit{--ink:#121110;--panel:#1d1918;--accent:#ff715c;--line:#514743;--muted:#bdb2ad;max-width:100%;min-height:100svh;display:flex;flex-direction:column}
.top{border-bottom:1px solid var(--line)}
.top-inner{max-width:1400px;margin:0 auto;padding:0 46px;min-height:82px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.wordmark{display:flex;align-items:center;color:var(--accent);gap:8px;min-width:0;flex:0 1 auto;font-size:1.5rem;letter-spacing:.07em;font-weight:800;overflow-wrap:anywhere}
.wordmark svg{flex-shrink:0}
.navigation{display:flex;align-self:stretch;align-items:stretch;gap:5px}
.nav-button{border:0;background:transparent;border-bottom:2px solid transparent;color:var(--muted);min-height:48px;min-width:70px;padding:0 17px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:520}
.nav-button:hover,.nav-button.active{color:var(--accent)}
.nav-button.active{border-bottom-color:var(--accent);background:linear-gradient(0deg,#ff715c10,transparent)}
.header-status,.eyebrow,.section-header,.meta,.bottom-note,.footer,.chart-label{font-family:Mono,monospace;font-size:.72rem;letter-spacing:.055em;font-weight:500}
.header-status{color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:8px}
.signal{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px #ff715c48;flex-shrink:0;vertical-align:middle}
.main{width:min(100%,1400px);margin:0 auto;padding:48px 46px 25px;flex:1;min-width:0}
.heading{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding-bottom:22px;margin-bottom:28px;}
.eyebrow{color:var(--muted);display:flex;align-items:center;gap:8px;line-height:1.55;text-transform:uppercase}
h1{font-size:clamp(3rem,6.4vw,6.4rem);line-height:.96;letter-spacing:-.07em;font-weight:580;margin:10px 0 0;overflow-wrap:anywhere}
h1 span{color:var(--accent)}
.object h1{font-size:4.6rem}
.heading-aside{color:var(--muted);margin:0 0 4px;font-size:1.12rem;flex-shrink:0;max-width:40%;text-align:right}
.heading-aside em{font-family:News,Georgia,serif;color:var(--accent);font-weight:600}
.feature{display:grid;grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr);min-height:470px;gap:24px}
.briefing{min-width:0;background:var(--panel);padding:clamp(24px,3vw,45px);border:1px solid var(--line);display:flex;flex-direction:column;justify-content:center}
.briefing>.eyebrow{color:var(--accent)}
.hero-name{font-family:News,Georgia,serif;font-style:italic;font-weight:450;letter-spacing:-.035em;font-size:clamp(2.05rem,4.4vw,4.5rem);line-height:1.03;margin:15px 0 5px;overflow-wrap:anywhere}
.descriptor{font-size:1rem;color:var(--muted);line-height:1.4;margin:10px 0 0}
.feature-stats{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:12px;margin:32px 0 0;border-top:1px solid var(--line);padding-top:20px}
.feature-stats strong{font-size:1.5rem;font-family:Geist,sans-serif;font-weight:550;letter-spacing:-.055em;display:block;margin-top:4px;overflow-wrap:anywhere}
.primary{width:100%;min-width:48px;min-height:58px;padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid transparent;background:#ff715c;color:#121110;font-weight:700;font-size:1rem;text-align:left;transition:background-color .18s,color .18s;line-height:1.25;}
.primary svg{flex-shrink:0}
.primary:hover{background:#ffa595}
.primary:active{background:#e95340}
.primary:disabled{background:#4a3531;color:#e0d4cd;border-color:#846359}
.briefing .primary{margin-top:30px}
.sky-chart{margin:0;min-width:0;align-self:stretch;background:#181514;display:flex;flex-direction:column;border:1px solid var(--line);position:relative}
.sky-chart>svg{width:100%;height:auto;flex:1;min-height:0;display:block}
.sky-chart figcaption{border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:.82rem;gap:12px;padding:13px 18px;}
.chart-label{display:flex;align-items:center;gap:8px;text-transform:uppercase;color:var(--accent)}
.bottom-note{display:flex;justify-content:space-between;gap:16px;color:var(--muted);margin:24px 0 0;padding:0 0 4px;}
.bottom-note span:last-child{letter-spacing:0;text-transform:none;font: .85rem Geist,sans-serif}
.atlas-toolbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,300px);gap:16px;margin-bottom:25px}
.search{min-width:0;display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--line);color:var(--muted);padding:0 14px;height:58px;}
.search svg{flex-shrink:0}
.search input{min-height:56px;width:100%;min-width:48px;border:0;color:#f3ece8;background:transparent;padding:0 8px;outline-offset:0}
.search input::placeholder{color:var(--muted)}
.search:focus-within{border-color:var(--accent)}
.catalogue,.saved-sheet{border-top:1px solid var(--line);min-width:0}
.section-header{color:var(--muted);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;background:#201a18;border-bottom:1px solid var(--line)}
.object-list{display:flex;flex-direction:column;min-width:0}
.list-row{width:100%;display:flex;align-items:center;gap:17px;padding:13px 15px;min-height:78px;background:transparent;color:#f3ece8;text-align:left;border:0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
button.list-row:hover{background:#29201e;color:var(--accent)}
.small-mark{width:54px;height:45px;display:grid;place-items:center;background:#211917;border:1px solid #4d3934;flex-shrink:0}
.small-mark svg{width:100%;height:100%}
.list-name{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0;font-size:1.2rem;font-weight:570;line-height:1.17}
.meta{font-size:.67rem;letter-spacing:0;color:var(--muted);line-height:1.2}
.list-window{font-family:Mono,monospace;font-size:.85rem;color:#e0d4cd;max-width:38%;text-align:right}
.list-arrow{color:var(--accent);display:flex;flex-shrink:0}
.observation-window{font-size:3.8rem}
.quiet-note{margin:16px 0 0;color:var(--muted);line-height:1.4;font-size:.85rem}
.saved-layout,.session-layout{display:grid;grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:32px}
.saved-intro,.schedule{min-width:0;padding:30px;background:var(--panel);border:1px solid var(--line)}
.saved-intro .hero-name{margin:0;font-size:clamp(2.3rem,4vw,4rem)}
.saved-intro .primary,.schedule .primary{margin-top:26px}
.empty{padding:25px 22px;border-bottom:1px solid var(--line);background:var(--panel);color:var(--muted);line-height:1.45;overflow-wrap:anywhere}
.empty p{margin:0 0 8px}
.empty p:first-of-type{color:#f3ece8;font-size:1.12rem;font-weight:550}
.empty p:last-child{margin:0}
.empty-saved{display:flex;flex-direction:column;align-items:flex-start;gap:10px;}
.empty-saved svg{color:var(--accent);margin-bottom:8px}
.schedule .eyebrow{color:var(--accent)}
.time-label{display:block;color:var(--muted);margin:12px 0;font-size:1rem}
.schedule input{min-height:58px;width:100%;background:#151312;border:1px solid var(--line);color:#f3ece8;padding:12px;letter-spacing:-.03em;font-family:Mono,monospace;font-size:clamp(1.35rem,3vw,2.6rem)}
.confirmation{font-size:.85rem;color:var(--muted);margin-top:16px;line-height:1.4}
.confirmation p{margin:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.confirmation svg,.confirmation b{color:var(--accent)}
.footer{margin:0 auto;width:min(100%,1400px);padding:16px 46px;display:flex;justify-content:space-between;gap:15px;border-top:1px solid var(--line);color:var(--muted)}
@media(min-width:1000px){.feature{min-height:485px}.celestial-body{animation:emerge 1.1s ease-out both}@keyframes emerge{from{transform:scale(.95)}to{transform:scale(1)}}}
@media(max-width:1050px){.top-inner{padding:0 24px;gap:12px}.nav-button{padding:0 12px}.header-status{display:none}.main{padding:32px 24px 24px}.footer{padding:16px 24px}.object h1{font-size:3.4rem}.feature{min-height:370px}.briefing{padding:25px}.hero-name{font-size:clamp(2rem,4.5vw,3.75rem)}.observation-window{font-size:2.5rem}}
@media(max-width:690px){
  html{scroll-padding-bottom:calc(76px + env(safe-area-inset-bottom))}
  .orbit{padding-bottom:calc(76px + env(safe-area-inset-bottom))}
  .top-inner{padding:12px 16px;min-height:62px}
  .wordmark{font-size:1.35rem}
  .wordmark svg{width:30px;height:30px}
  .navigation{position:fixed;z-index:10;bottom:0;left:0;right:0;display:flex;gap:0;background:#151312;border-top:1px solid var(--line);padding:0 4px env(safe-area-inset-bottom);justify-content:stretch}
  .nav-button{flex:1;min-width:48px;min-height:65px;padding:6px 2px 5px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.75rem;border-bottom:0;border-top:2px solid transparent;line-height:1}
  .nav-button.active{border-top-color:var(--accent);background:linear-gradient(180deg,#ff715c15,transparent)}
  .nav-button svg{width:20px;height:20px}
  .nav-button:focus-visible{outline-offset:-5px}
  .main{padding:21px 16px 20px}
  .heading{align-items:flex-end;display:flex;gap:8px;padding-bottom:16px;margin-bottom:16px}
  .heading>div{min-width:0}
  :is(.tonight,.atlas,.saved) .heading{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,36%);row-gap:4px;column-gap:10px}
  :is(.tonight,.atlas,.saved) .heading>div{display:contents}
  :is(.tonight,.atlas,.saved) .heading .eyebrow{grid-column:1/-1}
  :is(.tonight,.atlas,.saved) .heading h1{margin-top:4px}
  :is(.tonight,.atlas,.saved) .heading-aside{max-width:none}
  .heading-aside{flex:0 1 auto;max-width:40%;text-align:right;font-size:.77rem;margin:0;overflow-wrap:anywhere}
  h1,.object h1{font-size:2.4rem;line-height:1.01;margin-top:8px;letter-spacing:-.058em}
  .feature,.saved-layout,.session-layout{display:flex;flex-direction:column;gap:14px;min-height:auto}
  .briefing{padding:16px;justify-content:flex-start}
  .hero-name{font-size:clamp(1.8rem,8vw,2.65rem);margin:8px 0 0}
  .observation-window{font-size:1.95rem}
  .descriptor{font-size:.875rem;margin:7px 0 0}
  .feature-stats{margin-top:16px;padding-top:12px;gap:10px}
  .feature-stats strong{font-size:1.24rem;margin-top:2px}
  .eyebrow,.bottom-note,.section-header{font-size:.70rem}
  .primary{min-height:52px;padding:10px 14px}
  .briefing .primary{margin-top:16px}
  .sky-chart>svg{width:100%;height:auto;max-height:230px}
  .sky-chart text{font-size:19px}
  .sky-chart figcaption{font-size:.72rem;padding:9px 11px; gap:8px}
  .chart-label{font-size:.63rem}
  .bottom-note,.footer{display:none}
  .atlas-toolbar{grid-template-columns:1fr;gap:10px;margin-bottom:16px}
  .search{height:53px}
  .search input{min-height:51px}
  .section-header{padding:10px 8px}
  .list-row{min-height:58px;padding:9px 6px;gap:9px}
  .small-mark{width:35px;height:32px}
  .list-name{font-size:.93rem;gap:5px}
  .list-window{font-size:.71rem;max-width:40%;line-height:1.2}
  .list-arrow svg{width:15px;height:15px}
  .meta{font-size:.65rem}
  .saved-intro,.schedule{padding:16px}
  .saved-intro .hero-name{font-size:2rem}
  .saved-intro .primary,.schedule .primary{margin-top:16px}
  .quiet-note{margin-top:10px}
  .empty{padding:16px 12px;font-size:.85rem}
}
@media(max-width:355px){.nav-button{min-width:48px;font-size:.63rem}.main{padding-inline:12px}.briefing{padding:12px}.list-row{gap:6px}.small-mark{width:28px}.list-window{font-size:.59rem}}
@media(max-height:765px) and (max-width:690px){.sky-chart>svg{max-height:196px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
