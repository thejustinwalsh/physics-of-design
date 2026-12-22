import React, { useState } from 'react';
import { Input } from '@ui-sdk/react/input';

type SkyObject = { id: string; name: string; window: string; altitude: number; kind: string; mag: number };
type Screen = 'tonight' | 'atlas' | 'object' | 'saved' | 'session';
const routes: { id: Screen; label: string }[] = [
  { id: 'tonight', label: 'Tonight' }, { id: 'atlas', label: 'Atlas' },
  { id: 'object', label: 'Object' }, { id: 'saved', label: 'Saved' }, { id: 'session', label: 'Session' },
];

function Glyph({ type }: { type: string }) {
  const paths: Record<string, React.ReactNode> = {
    tonight: <><path d="M3 16.5h18M6 16.5a6 6 0 0 1 12 0M12 3v5M4 7l3 3m13-3-3 3"/><path d="M3 20h18"/></>,
    atlas: <><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4.5" ry="8"/><path d="M4 12h16M12 1v3m0 16v3"/></>,
    object: <><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></>,
    saved: <path d="M6 3h12v18l-6-4.5L6 21V3Z"/>,
    session: <><rect x="4" y="5" width="16" height="15" rx="1"/><path d="M8 2v6m8-6v6M4 10h16m-11 5 2 2 4-4"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    check: <path d="m4 12 5 5L20 6"/>,
    search: <><circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 6 6"/></>,
  };
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>;
}

function ObjectMark({ object, x = 0, y = 0, size = 1 }: { object: SkyObject; x?: number; y?: number; size?: number }) {
  const kind = object.kind.toLowerCase();
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" stroke="currentColor" strokeWidth="1.2">
    {kind.includes('galaxy') ? <g transform="rotate(-28)"><ellipse rx="25" ry="10"/><ellipse rx="18" ry="7"/><ellipse rx="9" ry="4"/><circle r="2" fill="currentColor"/><path d="M-23 5Q-5-15 20-3M23-5Q5 15-20 3"/></g>
      : kind.includes('planet') ? <g transform="rotate(-25)"><circle r="12"/><ellipse rx="25" ry="6"/><path d="M-11 5h22m-18 4h14" opacity=".6"/></g>
      : kind.includes('cluster') ? <>{[[-17,1],[-9,-15],[4,-4],[16,7],[1,16],[17,-13],[-10,11]].map(([a,b], i) => <g key={i} transform={`translate(${a} ${b})`}><circle r={i === 2 ? 3 : 1.4} fill="currentColor"/><path d="M-4 0h8m-4-4v8" opacity=".5"/></g>)}</>
      : <><path d="M-23 7 0-19 7-4 24-12 15 19-3 9-16 18Z"/><path d="M-16 7 0-11 6 2 17-5 10 12-2 4Z"/><circle r="2.2" fill="currentColor"/></>}
  </g>;
}

function SkyPlot({ object }: { object: SkyObject }) {
  const degrees = Math.max(0, Math.min(90, object.altitude));
  const angle = degrees * Math.PI / 180;
  const [cx, cy, radius] = [186, 219, 157];
  const pos = (a: number, r: number) => [cx + Math.cos(a * Math.PI / 180) * r, cy - Math.sin(a * Math.PI / 180) * r];
  const x = cx + Math.cos(angle) * radius;
  const y = cy - Math.sin(angle) * radius;
  return <figure className="sky-plot" aria-label={`Altitude diagram of ${object.name}, ${object.altitude} degrees above the horizon`}>
    <figcaption><span>ALTITUDE / HORIZON</span><span>{object.kind.toUpperCase()}</span></figcaption>
    <svg viewBox="0 0 372 252" className="plot-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs><pattern id="stars" width="33" height="33" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".7" fill="#637066" opacity=".45"/></pattern></defs>
      <rect x="0" y="0" width="372" height="252" fill="url(#stars)" />
      {[radius/4,radius/2,radius*3/4,radius].map(r => <path key={r} d={`M${cx-r} ${cy}A${r} ${r} 0 0 1 ${cx+r} ${cy}`} stroke="#3c493d" strokeWidth=".8" fill="none"/>)}
      {[30,60,90,120,150].map(a => { const [px,py] = pos(a, radius); return <path key={a} d={`M${cx} ${cy}L${px} ${py}`} stroke="#303b32" strokeDasharray="3 5" fill="none"/>; })}
      <path d={`M16 ${cy}H356`} stroke="#a6b1a2" fill="none" strokeWidth="1"/>
      <path d={`M${cx} ${cy}H${cx+radius}A${radius} ${radius} 0 0 0 ${x} ${y}Z`} fill="#ff715c" opacity=".055" className="plot-sector"/>
      <path d={`M${cx+radius} ${cy}A${radius} ${radius} 0 0 0 ${x} ${y}`} stroke="#ff715c" fill="none" strokeWidth="2" strokeDasharray="3 3" className="plot-arc"/>
      <path d={`M${cx} ${cy}L${x} ${y}`} stroke="#ff715c" fill="none" strokeWidth="1"/>
      <circle cx={cx} cy={cy} r="3" fill="#ff715c"/>
      <circle cx={x} cy={y} r="29" fill="#18201a" stroke="#ff715c" strokeWidth=".8" strokeDasharray="2 4"/>
      <circle cx={x} cy={y} r="23" fill="#352622" stroke="#9f6358" strokeWidth=".6"/>
      <g color="#ff715c"><ObjectMark object={object} x={x} y={y} size={.68}/></g>
      {[0,30,60,90].map(a => { const nearMarker = Math.abs(a-degrees) < 13; const [px,py] = pos(a, radius + (nearMarker && a<60 ? -35 : nearMarker ? 34 : 13)); return <text key={a} x={px} y={py+(a===0?9:0)} textAnchor={a===0?'end':'middle'} fill="#a7b4a4" fontFamily="Mono" fontSize="9">{a}°</text>; })}
      <g transform={`translate(${cx+14} ${cy-11})`}><rect x="-4" y="-25" width="68" height="27" fill="#181e19"/><text x="0" y="-5" fill="#ff715c" fontFamily="Mono" fontWeight="600" fontSize="21">{object.altitude}°</text></g>
      <text x="16" y="238" fontFamily="Mono" fontSize="9" fill="#a7b4a4">HORIZON</text>
      <text x="356" y="238" textAnchor="end" fontFamily="Mono" fontSize="9" fill="#a7b4a4">SCHEMATIC</text>
    </svg>
  </figure>;
}

function Primary({ children, onClick, pressed, disabled }: { children: React.ReactNode; onClick: () => void; pressed?: boolean; disabled?: boolean }) {
  return <button data-testid="primary" className="primary" type="button" onClick={onClick} aria-pressed={pressed} disabled={disabled}><span>{children}</span><Glyph type={pressed ? 'check' : 'arrow'}/></button>;
}

function markIcon(object: SkyObject) {
  return <svg className="object-mark" viewBox="-32 -32 64 64" aria-hidden="true"><circle r="30" fill="none" stroke="#465044" strokeWidth="1" strokeDasharray="2 4"/><ObjectMark object={object} size={.84}/></svg>;
}

function List({ objects, onPick }: { objects: SkyObject[]; onPick?: (object: SkyObject) => void }) {
  return <ul className="target-list">{objects.map(o => <li key={o.id}>
    {onPick ? <button className="target-row" data-testid={`pick-${o.id}`} onClick={() => onPick(o)}>
      {markIcon(o)}<span className="target-name"><strong>{o.name}</strong><span>{o.kind}</span></span><time>{o.window}</time><Glyph type="arrow"/>
    </button> : <div className="target-row">{markIcon(o)}<span className="target-name"><strong>{o.name}</strong><span>{o.kind}</span></span><time>{o.window}</time></div>}
  </li>)}</ul>;
}

export default function App({ objects, brand }: { objects: SkyObject[]; brand: string }) {
  const [screen, navigate] = useState<Screen>('tonight');
  const [selected, setSelected] = useState(objects[0]?.id);
  const [q, setQ] = useState('');
  const [saved, setSaved] = useState<string[]>([]);
  const [time, setTime] = useState('21:30');
  const [confirmed, setConfirmed] = useState('');
  const object = objects.find(o => o.id === selected) || objects[0];
  const results = objects.filter(o => o.name.toLowerCase().includes(q.toLowerCase().trim()));
  const savedObjects = objects.filter(o => saved.includes(o.id));
  const pick = (o: SkyObject) => { setSelected(o.id); go('object'); };
  const isSaved = !!object && saved.includes(object.id);
  const go = (s: Screen) => { navigate(s); window.scrollTo(0,0); };
  const heading = (title: string, description?: string) => <div className="heading"><h1 data-testid="title">{title}</h1>{description && <p>{description}</p>}</div>;
  const windowInfo = (o: SkyObject) => <div className="window-info"><span>Observation window</span><strong>{o.window}</strong></div>;
  return <div className="orbit-app">
    <style>{styles}</style>
    <header className="site-header"><div className="header-inner">
      <div className="wordmark"><svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="1.5"/><ellipse cx="16" cy="16" rx="15" ry="5.5" transform="rotate(-39 16 16)" stroke="currentColor" strokeWidth="1.5"/><circle cx="26.6" cy="6.6" r="2" fill="currentColor"/></svg><span>{brand}</span></div>
      <nav aria-label="Main navigation" className="navigation">{routes.map(r => <button key={r.id} data-testid={`nav-${r.id}`} aria-current={screen === r.id ? 'page' : undefined} onClick={() => go(r.id)}><Glyph type={r.id}/><span>{r.label}</span>{r.id === 'saved' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}</button>)}</nav>
      <span className="field-label">FIELD ALMANAC</span>
    </div></header>

    {screen === 'tonight' && <main data-testid="screen-tonight" className="screen tonight">
      {heading('Tonight’s sky', `${objects.length} targets to explore`)}
      {objects[0] ? <section className="feature">
        <div className="feature-copy"><h2>{objects[0].name}</h2><p className="feature-kind"><span className="indicator"/> Featured target <span>·</span> {objects[0].kind} <span>·</span> magnitude {objects[0].mag.toFixed(1)}</p></div>
        <SkyPlot object={objects[0]}/>
        <div className="feature-details">{windowInfo(objects[0])}<div className="feature-action"><Primary onClick={() => go('atlas')}>Explore the atlas</Primary></div></div>
      </section> : <><p>No targets available tonight.</p><Primary onClick={() => go('atlas')}>Explore the atlas</Primary></>}
    </main>}

    {screen === 'atlas' && <main data-testid="screen-atlas" className="screen atlas">
      {heading('Sky atlas', 'Choose a target for your next observation.')}
      <div className="work-split"><section className="search-area">
        <label className="search-caption" htmlFor="sky-search">Find a target</label><div className="search-box"><Glyph type="search"/><Input id="sky-search" aria-label="Search sky" value={q} onValueChange={setQ} placeholder="Search sky"/></div>
        <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? 'target' : 'targets'} found</p>
        <Primary disabled={!results.length} onClick={() => results[0] && pick(results[0])}>Open first match</Primary>
      </section><section className="list-area"><div className="list-head"><h2>Targets</h2><span>OBSERVATION WINDOW</span></div>{results.length ? <List objects={results} onPick={pick}/> : <div className="empty-state"><h3>No matching targets</h3><p>Try another object name or clear your search.</p><button type="button" className="secondary" onClick={() => setQ('')}>Clear search</button></div>}</section></div>
    </main>}

    {screen === 'object' && <main data-testid="screen-object" className="screen object">
      {heading(object?.name || 'Object', object ? `${object.kind} · Magnitude ${object.mag.toFixed(1)}` : 'Select a target in the atlas.')}
      {object ? <section className="object-layout"><SkyPlot object={object}/><div className="object-info"><div className="measure">{windowInfo(object)}<div className="altitude-info"><span>Altitude</span><strong>{object.altitude}°</strong></div></div><Primary pressed={isSaved} onClick={() => setSaved(old => old.includes(object.id) ? old.filter(id => id !== object.id) : [...old, object.id])}>{isSaved ? 'Saved · Remove target' : 'Save target'}</Primary><p className="object-note">{isSaved ? 'This target is in your observing list.' : 'Add this target to your observing list.'}</p></div></section> : <Primary onClick={() => go('atlas')}>Explore the atlas</Primary>}
    </main>}

    {screen === 'saved' && <main data-testid="screen-saved" className="screen saved">{heading('Saved targets', `${savedObjects.length} ${savedObjects.length === 1 ? 'target' : 'targets'} in your observing list`)}
      <div className="work-split"><section className="saved-action"><p className="saved-guidance">Your saved targets carry through to your observing session.</p><Primary onClick={() => go('session')}>Plan an observing session</Primary></section><section className="list-area"><div className="list-head"><h2>Your list</h2><span>OBSERVATION WINDOW</span></div>{savedObjects.length ? <List objects={savedObjects}/> : <div className="empty-state"><svg viewBox="0 0 100 76" aria-hidden="true" className="empty-graphic" fill="none" stroke="currentColor"><circle cx="50" cy="38" r="30" strokeDasharray="3 5"/><path d="M42 21h16v32l-8-6-8 6Z"/><path d="M50 2v7m0 58v7M14 38h7m58 0h7"/></svg><h3>No saved targets yet</h3><p>Find an object in the atlas, then save it to collect targets here.</p><button className="secondary" onClick={() => go('atlas')}>Browse atlas <Glyph type="arrow"/></button></div>}</section></div>
    </main>}

    {screen === 'session' && <main data-testid="screen-session" className="screen session">{heading('Plan a session', 'Set your observing time and review your targets.')}
      <div className="work-split"><section className="session-action"><label htmlFor="session-time" className="search-caption">Session start time</label><div className="time-control"><input id="session-time" data-testid="time" type="time" value={time} onChange={e => setTime(e.target.value)}/><span>LOCAL TIME</span></div><Primary onClick={() => setConfirmed(time)} disabled={!time}>Confirm session</Primary>{confirmed && <p className="confirmation" data-testid="confirmed" role="status"><Glyph type="check"/> Session confirmed at {confirmed}</p>}</section><section className="list-area"><div className="list-head"><h2>Observing list</h2><span>{savedObjects.length} TARGETS</span></div>{savedObjects.length ? <List objects={savedObjects}/> : <div className="empty-state"><h3>Your observing list is empty</h3><p>You can set a time now, or save objects in the atlas before you head out.</p></div>}</section></div>
    </main>}
  </div>;
}

const styles = `
:root{color-scheme:dark;--bg:#141816;--ink:#eeefe7;--muted:#aab3a5;--line:#3c473c;--coral:#ff715c;--panel:#222321;font-family:Geist,sans-serif;background:var(--bg);color:var(--ink);accent-color:var(--coral);scrollbar-color:#79645e var(--bg)}
*{box-sizing:border-box}body{margin:0}button,input{font:inherit}button{cursor:pointer;color:inherit}button:disabled{cursor:not-allowed}button:focus-visible,input:focus-visible{outline:2px solid var(--coral);outline-offset:3px}::selection{background:var(--coral);color:#1b1716}h1,h2,h3,p,figure{margin:0}h1,h2,strong{overflow-wrap:anywhere}button{-webkit-tap-highlight-color:transparent}svg{display:block;flex-shrink:0}.orbit-app{min-height:100dvh;display:flex;flex-direction:column}.site-header{border-bottom:1px solid var(--line)}.header-inner{max-width:1280px;margin:auto;min-height:82px;padding:0 36px;display:flex;align-items:center;justify-content:space-between;gap:20px}.wordmark{display:flex;align-items:center;gap:9px;color:var(--coral);font-size:1.5rem;font-weight:760;letter-spacing:-.04em;overflow-wrap:anywhere;min-width:0}.navigation{align-self:stretch;display:flex;gap:5px;flex-shrink:0}.navigation button{display:flex;align-items:center;justify-content:center;gap:8px;min-width:48px;min-height:48px;padding:0 17px;background:none;border:0;border-bottom:2px solid transparent;color:var(--muted);font-size:.9rem;font-weight:550}.navigation button:hover{background:#282b27;color:var(--ink)}.navigation button[aria-current=page]{color:var(--coral);border-color:var(--coral)}.nav-count{font-family:Mono;font-size:.75em;color:var(--coral)}.field-label{font-family:Mono;color:var(--muted);font-size:.7rem;letter-spacing:.08em;white-space:nowrap}
.screen{max-width:1280px;width:100%;margin:0 auto;padding:42px 36px 34px;flex:1;min-width:0}.heading{display:flex;align-items:baseline;justify-content:space-between;gap:24px;margin-bottom:34px;padding-bottom:20px;border-bottom:1px solid var(--line)}.heading h1{font-size:clamp(2.4rem,calc(1rem + 3.6vw),4.3rem);font-weight:580;line-height:1.03;letter-spacing:-.04em}.heading p{font-size:.95rem;line-height:1.5;color:var(--muted);text-align:right;max-width:32ch}.feature{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.11fr);grid-template-areas:'copy plot' 'details plot';grid-template-rows:1fr auto;column-gap:clamp(30px,5vw,88px);padding:24px 0 32px;align-items:start}.feature-copy{grid-area:copy;padding:20px 0;min-width:0}.feature-label{color:var(--muted);font-size:.85rem;display:flex;align-items:center;gap:9px;margin-bottom:17px}.indicator{width:8px;height:8px;border-radius:50%;background:var(--coral)}.feature h2{font-family:News,serif;font-weight:500;font-style:italic;font-size:clamp(2.5rem,5.4vw,5.25rem);letter-spacing:-.037em;line-height:.99;color:var(--ink)}.feature-kind{color:var(--muted);font-size:1rem;margin-top:22px}.feature-kind span:not(.indicator){padding:0 3px}.feature-kind .indicator{display:inline-block;vertical-align:middle;margin:0 5px 2px 0}.sky-plot{grid-area:plot;background:#1d211e;border:1px solid #484b44;min-width:0;display:flex;flex-direction:column;align-self:stretch;padding:20px 22px 16px;position:relative}.sky-plot figcaption{font-family:Mono;font-size:.72rem;line-height:1.3;letter-spacing:.05em;display:flex;justify-content:space-between;gap:12px;color:#b1bcab;border-bottom:1px solid #454842;padding-bottom:11px;overflow-wrap:anywhere}.plot-svg{width:100%;height:auto;max-height:420px;align-self:center;flex:1}.plot-arc{animation:arc-in .65s cubic-bezier(.19,1,.22,1) both}@keyframes arc-in{from{opacity:.55;stroke-dashoffset:55}to{opacity:1;stroke-dashoffset:0}}.feature-details{grid-area:details;display:flex;flex-direction:column;gap:22px;align-self:end}.window-info,.altitude-info{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line);padding-top:17px;min-width:0}.window-info span,.altitude-info span{color:var(--muted);font-size:.9rem}.window-info strong,.altitude-info strong{font-family:Mono;font-size:clamp(1.3rem,calc(1rem + 1.2vw),2rem);font-weight:500;line-height:1.1;color:var(--coral);letter-spacing:-.035em}.primary{display:flex;align-items:center;justify-content:space-between;gap:14px;text-align:left;width:100%;min-width:48px;min-height:58px;padding:14px 20px;color:#1b1716;background:var(--coral);border:1px solid var(--coral);font-size:1rem;font-weight:700;line-height:1.25;transition:background .18s ease,color .18s ease}.primary:hover{background:#ff917f}.primary[aria-pressed=true]{color:var(--coral);border:1px solid var(--coral);background:#33221f}.primary[aria-pressed=true]:hover{background:#422a25}.primary:disabled{background:#413937;color:#cac0bb;border-color:#655652}.work-split{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);gap:clamp(28px,5vw,76px);align-items:start}.search-area,.saved-action,.session-action{display:flex;flex-direction:column;gap:16px;min-width:0}.search-caption{color:var(--muted);font-size:.9rem;font-weight:550}.search-box{display:flex;align-items:center;gap:12px;border:1px solid #6e7067;padding:0 13px;background:#202420;color:var(--coral);min-width:0}.search-box:focus-within{border-color:var(--coral);outline:1px solid var(--coral)}.search-box input{width:100%;min-width:48px;height:52px;border:0;background:transparent;color:var(--ink);padding:12px 0;font-size:1rem;outline:none;box-shadow:none;caret-color:var(--coral)}.search-box input:focus-visible{outline:none}.search-box input::placeholder{color:#bbc5b2}.search-box>div{flex:1;min-width:0}.result-count{font-family:Mono;color:var(--muted);font-size:.8rem;line-height:1.4}.list-area{min-width:0}.list-head{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:1px solid var(--line);padding:0 2px 13px}.list-head h2{font-size:1.25rem;font-weight:580;letter-spacing:-.02em}.list-head span{font-family:Mono;color:var(--muted);font-size:.69rem;letter-spacing:.03em;text-align:right}.target-list{list-style:none;margin:0;padding:0}.target-list li{border-bottom:1px solid var(--line)}.target-row{display:flex;align-items:center;width:100%;min-width:0;gap:12px;background:none;border:0;text-align:left;padding:12px 3px;min-height:80px;color:var(--ink)}button.target-row:hover{background:#2a2623;color:var(--coral)}.object-mark{width:51px;height:51px;color:var(--coral);flex-shrink:0}.target-name{display:flex;flex:1;min-width:0;flex-direction:column;gap:5px}.target-name strong{font-size:1.05rem;font-weight:600;line-height:1.2}.target-name span{color:var(--muted);font-size:.81rem}.target-row time{font-family:Mono;color:var(--coral);font-size:.82rem;white-space:nowrap;flex-shrink:0}.target-row>svg:last-child:not(.object-mark){width:19px;color:var(--muted)}.empty-state{min-height:210px;padding:28px 4px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}.empty-graphic{width:82px;color:var(--coral);margin-bottom:5px}.empty-state h3{font-size:1.2rem;font-weight:600;line-height:1.25}.empty-state p,.object-note{color:var(--muted);font-size:.92rem;line-height:1.5;max-width:50ch}.secondary{border:1px solid #776963;color:var(--coral);background:transparent;display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:48px;min-width:48px;padding:10px 14px;margin-top:5px;font-weight:550;font-size:.92rem}.secondary:hover{background:#302724}.object-layout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:clamp(24px,5vw,76px);align-items:center}.object-layout .sky-plot{grid-area:auto}.object-info{display:flex;flex-direction:column;gap:24px;min-width:0}.measure{display:flex;flex-direction:column;gap:24px}.big-line{font-family:Geist;font-weight:550;font-size:clamp(1.8rem,3.6vw,3.2rem);letter-spacing:-.04em;line-height:1.08;margin:14px 0 9px}.big-line em{font-family:News;font-weight:500;color:var(--coral)}.time-control{display:flex;flex-direction:column;align-items:flex-start;gap:9px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:12px 0 15px;margin-bottom:7px}.time-control input{min-height:58px;max-width:100%;min-width:48px;font-family:Mono;font-size:clamp(1.3rem,4vw,2.8rem);font-weight:500;padding:9px 14px;border:1px solid #80736c;border-radius:0;background:#252622;color:var(--coral);line-height:1.1}.time-control span{font-family:Mono;color:var(--muted);font-size:.72rem}.confirmation{display:flex;align-items:center;gap:8px;color:var(--coral);font-size:.95rem;line-height:1.5}
.saved-guidance{font-size:1rem;color:var(--muted);line-height:1.55;max-width:36ch}
@media(min-width:741px){.atlas .work-split{display:flex;flex-direction:column;gap:28px}.atlas .search-area{width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,.38fr);grid-template-areas:'label count' 'search action';gap:10px 20px;align-items:center}.atlas .search-caption{grid-area:label}.atlas .search-box{grid-area:search}.atlas .result-count{grid-area:count;text-align:right}.atlas .primary{grid-area:action;min-height:54px}.atlas .list-area{width:100%}.atlas .target-row{min-height:74px}.atlas .target-row time{margin-right:10px}.saved .work-split{grid-template-columns:minmax(0,1.28fr) minmax(0,.72fr)}.saved .list-area{grid-column:1;grid-row:1}.saved .saved-action{grid-column:2;grid-row:1}}
@media(min-width:1000px){.screen{padding-top:52px}.feature{min-height:490px}.screen-foot{margin-top:16px}.object-layout .sky-plot{min-height:405px}}
@media(max-width:1050px){.field-label{display:none}.navigation button{padding:0 12px}.header-inner{padding:0 24px}.screen{padding-inline:24px}.work-split{gap:30px}}
@media(max-width:740px){.header-inner{min-height:60px;padding:10px 18px;gap:0}.wordmark{font-size:1.27rem;gap:7px}.wordmark svg{width:25px;height:25px}.navigation{position:fixed;z-index:20;left:0;right:0;bottom:0;padding:0 4px env(safe-area-inset-bottom,0px);background:#191d1a;border-top:1px solid #494c46;gap:0;display:flex;align-items:stretch}.navigation button{flex:1 1 0;min-width:48px;min-height:60px;padding:6px 0 7px;gap:4px;flex-direction:column;border-bottom:0;border-top:2px solid transparent;font-size:.68rem;position:relative;white-space:nowrap}.navigation button svg{width:20px;height:20px}.navigation button[aria-current=page]{border-color:var(--coral)}.nav-count{position:absolute;top:4px;left:calc(50% + 11px);font-size:9px;background:#191d1a}.screen{padding:19px 18px calc(88px + env(safe-area-inset-bottom,0px))}.heading{display:block;margin-bottom:16px;padding-bottom:14px}.heading h1{font-size:clamp(2rem,calc(1rem + 4vw),2.8rem);line-height:1.05}.heading p{font-size:.85rem;text-align:left;margin-top:7px;max-width:100%}.feature{display:flex;flex-direction:column;padding:3px 0 14px;gap:12px}.feature-copy{padding:0;width:100%}.feature-label{margin:0 0 8px;font-size:.76rem}.feature h2{font-size:clamp(2.25rem,9.9vw,3.3rem);line-height:1.01}.feature-kind{margin:8px 0 0;font-size:.85rem}.sky-plot{width:100%;padding:9px 12px 6px;align-items:stretch}.sky-plot figcaption{font-size:.62rem;padding-bottom:6px;line-height:1.3;letter-spacing:.01em}.plot-svg{max-height:195px;width:100%}.feature-details{width:100%;gap:12px}.window-info,.altitude-info{padding-top:9px;gap:5px}.window-info strong,.altitude-info strong{font-size:1.35rem}.window-info span,.altitude-info span{font-size:.8rem}.primary{min-height:52px;padding:12px 15px;font-size:.94rem}.screen-foot{font-size:.67rem;padding-top:12px;margin-top:2px}.work-split{display:flex;flex-direction:column;gap:24px}.search-area,.saved-action,.session-action,.list-area{width:100%;gap:11px}.search-caption{font-size:.82rem}.search-box input{height:49px;padding:10px 0}.list-head{padding-bottom:9px}.list-head h2{font-size:1.05rem}.list-head span{font-size:.61rem}.target-row{min-height:62px;padding:8px 0;gap:8px}.object-mark{width:39px;height:39px}.target-name strong{font-size:.96rem}.target-name span{font-size:.76rem}.target-row time{font-size:.72rem}.target-row>svg:last-child:not(.object-mark){width:15px}.object-layout{display:flex;flex-direction:column;gap:16px}.object-layout .sky-plot{max-width:none}.object-info{width:100%;gap:11px}.measure{flex-direction:row;gap:14px}.measure>.window-info{flex:1}.measure>.altitude-info{min-width:25%;flex-shrink:0}.object-note{font-size:.82rem}.big-line{margin:5px 0;font-size:1.95rem}.empty-state{padding:19px 1px;min-height:160px;gap:7px}.empty-graphic{width:67px}.time-control{gap:8px;padding:9px 0 12px;margin-bottom:2px}.time-control input{font-size:1.55rem;min-height:52px}.time-control span{font-size:.68rem}}
@media(max-width:380px){.screen{padding-inline:15px}.heading{margin-bottom:12px;padding-bottom:10px}.header-inner{min-height:54px}.plot-svg{max-height:170px}.feature{gap:10px}.target-row time{font-size:.68rem}.navigation button{font-size:.72rem}.object-mark{width:36px;height:36px}}
@media(max-height:680px) and (max-width:740px){.heading{margin-bottom:10px;padding-bottom:10px}.screen{padding-top:12px}.plot-svg{max-height:145px}.feature-label{margin-bottom:5px}.feature-kind{margin-top:4px}.feature{gap:8px}.feature-details{gap:8px}.screen-foot{display:none}.navigation button{min-height:53px}.header-inner{min-height:51px}}
@media(max-width:480px),(max-width:740px) and (max-height:740px){.feature-details{order:1}.feature .sky-plot{order:2}.object-info{order:-1}.feature h2{font-size:clamp(1.8rem,calc(1rem + 3.7vw),2.65rem)}.feature .sky-plot,.object-layout .sky-plot{margin-top:5px}}
@media(max-width:480px){
  .target-row{display:grid;grid-template-columns:36px minmax(0,1fr) 20px;grid-template-areas:'mark name arrow' 'mark time arrow';gap:7px 12px;padding-block:12px;min-height:74px}
  .target-row .object-mark{grid-area:mark;width:36px;height:36px}
  .target-row .target-name{grid-area:name}
  .target-name strong{font-size:1rem;line-height:1.3}
  .target-row time{grid-area:time;font-size:.8rem}
  .target-row>svg:last-child:not(.object-mark){grid-area:arrow;justify-self:end}
  .list-head span{max-width:14ch}
  .feature-kind{line-height:1.4}
  .navigation button{font-size:.72rem}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
