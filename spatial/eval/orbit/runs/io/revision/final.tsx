import React, { useState } from 'react';
import { Input } from '@ui-sdk/react/input';

type Target = { id: string; name: string; window: string; altitude: number; kind: string; mag: number };
type Screen = 'tonight' | 'atlas' | 'object' | 'saved' | 'session';
const navigation: {id: Screen; label: string; icon: string}[] = [
  {id:'tonight',label:'Tonight',icon:'sun'},
  {id:'atlas',label:'Atlas',icon:'grid'},
  {id:'object',label:'Object',icon:'cross'},
  {id:'saved',label:'Saved',icon:'bookmark'},
  {id:'session',label:'Session',icon:'clock'},
];

function Icon({name}: {name:string}) {
  const symbols: Record<string,React.ReactNode> = {
    sun:<><circle cx="12" cy="12" r="4"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l4 4m8 8 4 4M4 20l4-4m8-8 4-4"/></>,
    grid:<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M6 6l12 12M18 6L6 18"/></>,
    cross:<><circle cx="12" cy="12" r="6"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></>,
    bookmark:<path d="M6 3h12v18l-6-4-6 4z"/>,
    clock:<><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
    arrow:<path d="M3 12h17m-7-7 7 7-7 7"/>,
    check:<path d="m4 12 5 5L20 6"/>,
  };
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{symbols[name]}</svg>;
}

function SkyArt({object,compact=false}: {object: Target; compact?:boolean}) {
  const {name, id, kind, altitude, mag} = object;
  const offset = [...id+name].reduce((s,c)=>s+c.charCodeAt(0),0);
  const random = (n:number)=>{const v=Math.sin(n*112.789+offset)*43758.5453;return v-Math.floor(v)};
  const stars = Array.from({length:86},(_,i)=>({
    x:25+550*random(i+2),y:20+360*random(i+108),r:random(i+210)*1.6+.3,
    opacity:.2+random(i+310)*.55,
  }));
  const center = {x:300,y:205};
  const mark = {x:300+135*Math.cos(altitude*Math.PI/180),y:205-135*Math.sin(altitude*Math.PI/180)};
  const orientation = kind==='Galaxy' ? -28 : 12;
  return <div className={`sky-art ${compact?'compact':''}`} aria-label={`Illustration of ${name}, altitude ${altitude} degrees`} role="img">
    <span className="art-label">FIELD PLOT <span> / </span> {kind.toUpperCase()}</span>
    <span className="art-index">ALT {altitude}°</span>
    <svg viewBox="0 0 600 410" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="halo"><stop offset="0" stopColor="#ff715c" stopOpacity=".17"/><stop offset="1" stopColor="#ff715c" stopOpacity="0"/></radialGradient>
        <radialGradient id="core"><stop offset="0" stopColor="#fff0eb"/><stop offset=".2" stopColor="#ff715c" stopOpacity=".9"/><stop offset="1" stopColor="#ff715c" stopOpacity="0"/></radialGradient>
        <pattern id="grain" width="37" height="37" patternUnits="userSpaceOnUse"><path d="M0 0H37V37" stroke="#c6b0a9" strokeOpacity=".12" strokeWidth=".7" fill="none"/></pattern>
      </defs>
      <rect width="600" height="410" fill="url(#grain)"/>
      <circle cx="300" cy="205" r="178" fill="url(#halo)"/>
      {stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.opacity} fill={i%7===0?'#ff715c':'#eadbd7'}/>)}
      {[47,91,135,177].map((r,i)=><circle key={r} cx="300" cy="205" r={r} fill="none" stroke="#d9b3aa" strokeOpacity={i===2?.45:.2} strokeDasharray={i===2?'3 5':undefined}/>)}
      <path d="M55 205H545M300 15V395M173 78L427 332M173 332L427 78" stroke="#b79b94" strokeOpacity=".28" strokeWidth=".75"/>
      {Array.from({length:48},(_,i)=>{
        const a=i*Math.PI/24, r=i%4===0?165:172;
        return <path key={i} d={`M${300+r*Math.cos(a)} ${205+r*Math.sin(a)} L${300+177*Math.cos(a)} ${205+177*Math.sin(a)}`} stroke="#c6a39b" opacity=".5"/>;
      })}
      <path d={`M${center.x+135} ${center.y} A135 135 0 0 0 ${mark.x} ${mark.y}`} fill="none" stroke="#ff715c" strokeWidth="2" className="orbit-sweep"/>
      <path d={`M300 205L${mark.x} ${mark.y}`} stroke="#ff715c" strokeOpacity=".75" strokeDasharray="4 6"/>
      <rect x={mark.x-5} y={mark.y-5} width="10" height="10" transform={`rotate(45 ${mark.x} ${mark.y})`} stroke="#ff715c" fill="#201716"/>
      {kind==='Galaxy' ? <g transform={`translate(300 205) rotate(${orientation})`}>
        <ellipse rx="110" ry="47" fill="url(#halo)" opacity=".8"/>
        {[1,.87,.70,.55,.4,.25].map((v,i)=><ellipse key={i} rx={110*v} ry={36*v} fill="none" stroke="#ff715c" strokeWidth=".7" opacity={.15+i*.08} strokeDasharray={i%2===0?'2 5':undefined}/>)}
        {Array.from({length:140},(_,i)=>{const a=random(i+510)*Math.PI*2; const r=Math.sqrt(random(i+810));return <circle key={i} cx={Math.cos(a)*r*110} cy={Math.sin(a)*r*36} r={.4+random(i+910)*1.05} fill={i%5===0?'#fff0eb':'#c67e6c'} opacity={.2+random(i+1010)*.75}/>})}
        <ellipse rx="52" ry="21" fill="url(#core)" />
      </g> : kind==='Planet' ? <g transform="translate(300 205) rotate(-20)">
        <circle r="43" fill="#bd6857" stroke="#ff715c"/>
        <path d="M-35-25H35M-43-5H43M-40 14H40M-22 35H22" stroke="#39221c" strokeOpacity=".5" strokeWidth="5"/>
        {[66,76,89,101].map(r=><ellipse key={r} rx={r} ry={r*.25} stroke="#ff715c" fill="none" opacity=".8"/>)}
      </g> : <g transform="translate(300 205)">
        {Array.from({length:kind==='Cluster'?27:110},(_,i)=>{const a=random(i+1300)*Math.PI*2,r=Math.sqrt(random(i+1420)),x=Math.cos(a)*r*96,y=Math.sin(a)*r*75;return <g key={i}><circle cx={x} cy={y} r={kind==='Cluster'?6+random(i+1520)*13:8+random(i+1520)*20} fill="url(#core)" opacity={kind==='Cluster'?.9:.18}/><circle cx={x} cy={y} r={kind==='Cluster'?1.5:1} fill="#ffddd4" opacity=".8"/></g>})}
      </g>}
      <path d="M280 205h40M300 185v40" stroke="#fff0eb" strokeWidth=".8"/>
      <text x="300" y="18" textAnchor="middle" fill="#ccb4ae" fontFamily="Mono,monospace" fontSize="10">ZENITH</text>
      <text x="443" y="197" fill="#ccb4ae" fontFamily="Mono,monospace" fontSize="9">0° HORIZON</text>
      <path d="M93 62H53V102M507 62h40v40M53 308v40h40M547 308v40h-40" stroke="#a5877e" strokeWidth="1" fill="none"/>
    </svg>
    <span className="art-caption">APPARENT MAG. {mag.toFixed(1)}</span>
    <span className="art-scale"><i></i> ALTITUDE ARC</span>
  </div>;
}

function Primary({children,onClick,pressed,disabled=false}: {children:React.ReactNode;onClick:()=>void;pressed?:boolean;disabled?:boolean}) {
  return <button className="primary" data-testid="primary" aria-pressed={pressed} onClick={onClick} disabled={disabled}>{children}<Icon name={pressed?'check':'arrow'}/></button>;
}

function TargetList({items,onPick,empty}: {items:Target[];onPick:(id:string)=>void;empty:string}) {
  return <div className="target-list">
    {items.length===0?<p className="empty-message">{empty}</p>:items.map((item,i)=><button key={item.id} data-testid={`pick-${item.id}`} className="target-row" onClick={()=>onPick(item.id)}>
      <span className="row-num">{String(i+1).padStart(2,'0')}</span>
      <span className="row-title">{item.name}<small>{item.kind} / MAG {item.mag.toFixed(1)}</small></span>
      <span className="row-window">{item.window}</span>
      <Icon name="arrow"/>
    </button>)}
  </div>;
}

function SessionTimeline({items,time}: {items:Target[];time:string}) {
  const position = (value:string) => {
    const [hours,minutes] = value.split(':').map(Number);
    return ((hours + minutes/60 + 12)%24)/24*100;
  };
  const marker = position(time);
  return <div className="timeline" aria-label="Visibility windows on a local time axis">
    <div className="timeline-axis"><span>12:00</span><span>18:00</span><span>00:00</span><span>06:00</span><span>12:00</span></div>
    <div className="timeline-track">
      <i className="timeline-marker" style={{left:`${Number.isFinite(marker)?marker:0}%`}}/>
      {items.length?items.map(item=>{
        const [start,end] = item.window.split(/[–—-]/).map(t=>position(t.trim()));
        if (!Number.isFinite(start)||!Number.isFinite(end)) return null;
        return <div className="timeline-row" key={item.id} aria-label={`${item.name}: ${item.window}`}>
          {end>=start?<i style={{left:`${start}%`,width:`${end-start}%`}}/>:<><i style={{left:`${start}%`,right:0}}/><i style={{left:0,width:`${end}%`}}/></>}
        </div>;
      }):<div className="timeline-row timeline-empty"/>}
    </div>
    <div className="timeline-legend"><span><i/> START TIME</span><span><b/> VISIBILITY WINDOW</span></div>
  </div>;
}

function Stats({object}: {object:Target}) {
  return <dl className="stats">
    <div><dt>OBSERVE</dt><dd>{object.window}</dd></div>
    <div><dt>ALTITUDE</dt><dd>{object.altitude}°</dd></div>
    <div><dt>MAG.</dt><dd>{object.mag.toFixed(1)}</dd></div>
  </dl>;
}

export default function App({objects,brand}: {objects:Target[];brand:string}) {
  const [screen,setScreen] = useState<Screen>('tonight');
  const [selected,setSelected] = useState(objects[0].id);
  const [q,setQ] = useState('');
  const [saved,setSaved] = useState<string[]>([]);
  const [time,setTime] = useState('21:30');
  const [confirmed,setConfirmed] = useState('');
  const active = objects.find(o=>o.id===selected)||objects[0];
  const featured = objects[0];
  const matches = objects.filter(o=>o.name.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()));
  const savedObjects = objects.filter(o=>saved.includes(o.id));
  const isSaved = saved.includes(active.id);
  const go = (id:Screen)=>{setScreen(id);window.scrollTo(0,0)};
  const pick = (id:string)=>{setSelected(id);go('object')};
  return <div className="orbit-app">
    <style>{css}</style>
    <header className="masthead">
      <div className="brand"><span className="brand-symbol" aria-hidden="true"><i/> <b/></span><span>{brand}<sup>✳</sup></span></div>
      <div className="club-tag"><span className="signal"/> FIELD COMPANION<br/> OBSERVING CLUB</div>
      <nav aria-label="Screens">
        {navigation.map(item=><button key={item.id} data-testid={`nav-${item.id}`} onClick={()=>go(item.id)} aria-current={screen===item.id?'page':undefined}><Icon name={item.icon}/><span>{item.label}</span></button>)}
      </nav>
    </header>
    {screen==='tonight'&&<main data-testid="screen-tonight" className="screen tonight">
      <div className="hero-title"><div className="eyebrow">FIELD NOTES <span> / </span> 01<span className="short-rule"/></div><h1 data-testid="title">Tonight, <em>look up.</em></h1><p className="heading-caption">A clear direction for your next night outside.</p></div>
      <div className="tonight-grid">
        <div className="feature-copy">
          <div className="section-tag"><span className="dot"/> IN FOCUS <span className="label-tail">01 / {String(objects.length).padStart(2,'0')}</span></div>
          <h2>{featured.name}</h2>
          <p className="object-kind">{featured.kind} <span>·</span> Suggested target</p>
          <Stats object={featured}/>
          <Primary onClick={()=>go('atlas')}>Explore sky atlas</Primary>
        </div>
        <SkyArt object={featured}/>
      </div>
      <div className="lower-strip"><span><i className="dot"/> READY FOR THE FIELD</span><span>FIND → SAVE → OBSERVE</span></div>
    </main>}
    {screen==='atlas'&&<main data-testid="screen-atlas" className="screen atlas">
      <div className="hero-title"><div className="eyebrow">CATALOGUE <span> / </span> 02<span className="short-rule"/></div><h1 data-testid="title">Sky <em>atlas.</em></h1><p className="heading-caption">Pinpoint a target by name or observation window.</p></div>
      <div className="atlas-grid">
        <section className="search-panel"><div className="section-tag">SEARCH FIELD <span className="label-tail">✳</span></div>
          <Input aria-label="Search sky" value={q} onValueChange={setQ}/>
          <div className="search-count">{matches.length} {matches.length===1?'target':'targets'} found</div>
          <Primary disabled={!matches.length} onClick={()=>matches[0]&&pick(matches[0].id)}>View first target</Primary>
        </section>
        <section className="results"><div className="section-tag"><span>OBJECT / CLASS</span><span className="label-tail">WINDOW</span></div>
          <TargetList items={matches} onPick={pick} empty="No matching targets. Try another object name or clear your search."/>
        </section>
      </div>
      <div className="lower-strip"><span>FIELD CATALOGUE</span><span>{String(objects.length).padStart(2,'0')} TARGETS IN REACH</span></div>
    </main>}
    {screen==='object'&&<main data-testid="screen-object" className="screen object-screen">
      <div className="hero-title"><div className="eyebrow">{active.kind.toUpperCase()} <span> / </span> 03<span className="short-rule"/></div><h1 data-testid="title">{active.name}</h1><p className="heading-caption">Target profile · Field plot & visibility</p></div>
      <div className="profile-grid">
        <div className="profile-copy"><div className="section-tag"><span className="dot"/> OBSERVATION DATA</div><Stats object={active}/>
          <div className="altimeter"><span>HORIZON 0°</span><span>ZENITH 90°</span><div className="alt-bar"><i style={{width:`${Math.max(0,Math.min(active.altitude,90))/90*100}%`}}/></div></div>
          <Primary pressed={isSaved} onClick={()=>setSaved(previous=>previous.includes(active.id)?previous.filter(id=>id!==active.id):[...previous,active.id])}>{isSaved?'Saved · remove target':'Save target'}</Primary>
        </div>
        <SkyArt object={active}/>
      </div>
      <div className="lower-strip"><span>{isSaved?'IN YOUR FIELD LIST':'ADD TO YOUR FIELD LIST'}</span><span>ALTITUDE {active.altitude}°</span></div>
    </main>}
    {screen==='saved'&&<main data-testid="screen-saved" className="screen saved">
      <div className="hero-title"><div className="eyebrow">FIELD LIST <span> / </span> 04<span className="short-rule"/></div><h1 data-testid="title">Saved <em>stars.</em></h1><p className="heading-caption">Keep the objects you want to follow tonight.</p></div>
      <div className="saved-grid">
        <section className="saved-sheet"><div className="section-tag">YOUR SHORTLIST <span className="label-tail">✳</span></div><div className="saved-count">{String(savedObjects.length).padStart(2,'0')}<small>/ {String(objects.length).padStart(2,'0')} TARGETS</small></div><Primary onClick={()=>go('session')}>Plan observing session</Primary></section>
        <section className="results"><div className="section-tag">SAVED OBJECTS <span className="label-tail">WINDOW</span></div><TargetList items={savedObjects} onPick={pick} empty="Your field list is empty. Open the atlas to find a target and save it for tonight."/></section>
      </div>
      <div className="lower-strip"><span>PERSONAL FIELD LIST</span><span>{savedObjects.length} SAVED</span></div>
    </main>}
    {screen==='session'&&<main data-testid="screen-session" className="screen session">
      <div className="hero-title"><div className="eyebrow">OBSERVING PLAN <span> / </span> 05<span className="short-rule"/></div><h1 data-testid="title">Make <em>time.</em></h1><p className="heading-caption">Set a start time and take your field list outside.</p></div>
      <div className="session-grid">
        <section className="time-panel"><div className="section-tag"><span className="dot"/> LOCAL START TIME</div><label className="time-label" htmlFor="observe-time">Time of observation</label><input className="time-input" id="observe-time" type="time" data-testid="time" value={time} onChange={e=>setTime(e.target.value)}/><Primary disabled={!time} onClick={()=>setConfirmed(time)}>Confirm session</Primary>{confirmed&&<p className="confirmation" data-testid="confirmed" role="status"><Icon name="check"/> Session set for {confirmed}</p>}</section>
        <section className="results"><div className="section-tag">SESSION TARGETS <span className="label-tail">{savedObjects.length} SAVED</span></div><SessionTimeline items={savedObjects} time={time}/><TargetList items={savedObjects} onPick={pick} empty="No targets saved yet. You can still set a start time and add objects later."/></section>
      </div>
      <div className="lower-strip"><span>OBSERVING SESSION</span><span>{confirmed?'CONFIRMED':'AWAITING CONFIRMATION'}</span></div>
    </main>}
  </div>;
}

const css = `
:root{color-scheme:dark;background:#151211;color:#f4e9e5;font-family:Geist,Arial,sans-serif;line-height:1.35}
*{box-sizing:border-box}
body{margin:0;min-width:0}
button,input{font:inherit}
button{cursor:pointer}
button:disabled{cursor:not-allowed;background:#b27568;color:#171211}
button:focus-visible,input:focus-visible{outline:2px solid #ff715c;outline-offset:4px}
button:focus:not(:focus-visible){outline:none}
.orbit-app{--accent:#ff715c;--muted:#c6b6b1;--line:#51413c;--surface:#251d1a;min-height:100svh;max-width:1760px;margin:auto;padding:0 clamp(16px,4vw,64px);display:flex;flex-direction:column}
.masthead{display:flex;align-items:center;gap:32px;min-height:91px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:12px;color:var(--accent);font-weight:850;font-size:1.65rem;letter-spacing:-.075em;line-height:1;max-width:100%;overflow-wrap:anywhere}
.brand sup{font-family:Mono,monospace;font-size:.6rem;margin-left:4px;vertical-align:top;letter-spacing:0}
.brand-symbol{position:relative;width:35px;height:35px;border:1px solid currentColor;border-radius:50%;display:grid;place-items:center;flex:none}
.brand-symbol:before{content:'';width:31px;height:12px;border:1px solid currentColor;border-radius:50%;position:absolute;transform:rotate(-45deg)}
.brand-symbol i{width:9px;height:9px;border-radius:50%;background:currentColor}
.brand-symbol b{position:absolute;width:5px;height:5px;background:currentColor;border-radius:50%;right:0;top:4px}
.club-tag{font:500 .625rem/1.45 Mono,monospace;letter-spacing:.07em;color:var(--muted);white-space:nowrap}
.signal{display:inline-block;background:var(--accent);width:6px;height:6px;border-radius:50%;margin-right:4px;vertical-align:2px}
nav{display:flex;align-items:center;align-self:stretch;gap:8px;margin-left:auto}
nav button{min-height:48px;min-width:60px;background:none;border:0;color:var(--muted);padding:0 18px;display:flex;align-items:center;justify-content:center;gap:9px;position:relative;font-size:.86rem;white-space:nowrap}
nav button[aria-current=page]{color:var(--accent)}
nav button[aria-current=page]:after{content:'';height:3px;position:absolute;bottom:-1px;left:0;right:0;background:var(--accent)}
nav button:hover{background:#2c211e;color:#fff0eb}
.icon{width:20px;height:20px;flex:none}
.screen{padding:clamp(26px,5vh,56px) 0 24px;display:flex;flex-direction:column;gap:24px;flex:1;min-width:0}
.hero-title{display:flex;flex-direction:column;align-items:flex-start}
.eyebrow,.section-tag,.lower-strip,.art-label,.art-index,.art-caption,.art-scale{font-family:Mono,monospace;font-size:.7rem;font-weight:500;letter-spacing:.1em;color:var(--muted)}
.eyebrow{display:flex;gap:10px;align-items:center}
.eyebrow span:first-child{color:var(--accent)}
.short-rule{width:43px;height:1px;background:var(--accent)}
h1{font-size:clamp(3rem,7.1vw,7.5rem);line-height:.97;letter-spacing:-.075em;font-weight:650;margin:12px 0 9px;overflow-wrap:anywhere}
h1 em{font-family:News,Georgia,serif;font-weight:500;letter-spacing:-.075em;color:var(--accent)}
.heading-caption{margin:0;color:var(--muted);font-size:.95rem}
.tonight-grid,.profile-grid,.atlas-grid,.session-grid,.saved-grid{display:flex;align-items:stretch;gap:clamp(18px,3.4vw,50px);min-width:0}
.feature-copy,.profile-copy,.search-panel,.time-panel,.saved-sheet{flex:0 0 36%;min-width:0;display:flex;flex-direction:column;justify-content:flex-start;gap:14px;border-top:1px solid var(--line);padding-top:15px}
.section-tag{display:flex;align-items:center;gap:8px;justify-content:flex-start}
.label-tail{margin-left:auto;text-align:right}
.dot{width:8px;height:8px;display:inline-block;border-radius:50%;background:var(--accent);flex:none}
h2{font-size:clamp(2.1rem,3.6vw,3.5rem);font-weight:540;letter-spacing:-.05em;line-height:1.04;margin:10px 0 0;overflow-wrap:anywhere}
.object-kind{font-size:.92rem;color:var(--muted);margin:0}
.object-kind span{color:var(--accent);padding:0 5px}
.stats{display:flex;flex-wrap:wrap;gap:12px;margin:9px 0 8px;padding:13px 0;border-block:1px solid var(--line)}
.stats>div{min-width:max-content;flex:1}
.stats>div:first-child{flex:1.35}
.stats dt{font:500 .64rem/1.35 Mono,monospace;letter-spacing:.06em;color:var(--muted);margin-bottom:6px}
.stats dd{font:500 1.125rem/1.1 Mono,monospace;margin:0;white-space:nowrap}
.primary{width:100%;min-height:58px;background:var(--accent);color:#171211;border:0;border-radius:0;text-align:left;padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-weight:720;font-size:1rem;line-height:1.2;transition:background .15s ease}
.primary:hover:not(:disabled){background:#ffa595}
.primary .icon{width:24px;height:24px}
.sky-art{flex:1;position:relative;min-width:0;min-height:320px;max-height:430px;background:radial-gradient(ellipse at center,#392420 0%,#251b18 45%,#1a1413 90%);border:1px solid var(--line);display:flex;justify-content:center;align-items:center;overflow:hidden}
.sky-art>svg{height:100%;width:100%;max-height:430px;min-height:0}
.art-label,.art-index,.art-caption,.art-scale{position:absolute;z-index:1;background:#211917;line-height:1.4;padding:4px 6px;font-size:.58rem;max-width:48%}
.art-label{top:12px;left:12px}
.art-label span{color:var(--accent)}
.art-index{top:12px;right:12px;color:var(--accent);text-align:right}
.art-caption{bottom:12px;left:12px}
.art-scale{bottom:12px;right:12px;text-align:right}
.art-scale i{display:inline-block;width:20px;height:2px;vertical-align:3px;background:var(--accent);margin-right:4px}
.lower-strip{display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:12px;margin-top:auto;gap:12px;align-items:flex-start}
.lower-strip .dot{width:6px;height:6px;margin-right:5px}
.atlas-grid,.saved-grid,.session-grid{align-items:flex-start}
.search-panel input{background:#211917;border:1px solid #96766d;border-radius:0;color:#f4e9e5;width:100%;min-height:54px;padding:10px 14px;max-width:100%;display:block}
.search-count{color:var(--muted);font:500 .72rem Mono,monospace}
.results{flex:1;min-width:0;border-top:1px solid var(--line);padding-top:15px}
.target-list{margin-top:12px;border-top:1px solid var(--line)}
.target-row{width:100%;min-height:72px;display:flex;align-items:center;text-align:left;gap:14px;color:#f4e9e5;border:0;border-bottom:1px solid var(--line);background:transparent;padding:10px 4px}
.target-row:hover{background:var(--surface)}
.row-num{font:500 .63rem Mono,monospace;color:var(--accent)}
.row-title{font-size:clamp(.94rem,1.4vw,1.32rem);font-weight:600;flex:1;overflow-wrap:anywhere}
.row-title small{display:block;font:400 .62rem Mono,monospace;color:var(--muted);margin-top:4px}
.row-window{font:500 .75rem Mono,monospace;color:var(--muted);white-space:nowrap}
.target-row .icon{color:var(--accent)}
.empty-message{max-width:35ch;line-height:1.6;color:var(--muted);padding:15px 0;margin:0;font-family:News,Georgia,serif;font-style:italic;font-size:1.35rem}
.object-screen .hero-title h1{font-size:4rem;max-width:22ch;line-height:1.04;letter-spacing:-.05em}.profile-copy .stats{margin-top:20px}
.altimeter{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;color:var(--muted);font:500 .66rem Mono,monospace;margin:6px 0 14px}
.alt-bar{width:100%;height:10px;position:relative;background:repeating-linear-gradient(90deg,#533b32 0%,#533b32 1%,transparent 1%,transparent 3%);border-bottom:1px solid var(--line)}
.alt-bar i{height:100%;display:block;background:var(--accent);position:relative}
.alt-bar i:after{content:'';position:absolute;right:0;width:2px;height:14px;top:-2px;background:#fff}
.saved-count{font:650 clamp(3rem,7vw,6rem)/1 Geist,sans-serif;letter-spacing:-.075em;color:var(--accent);display:flex;align-items:baseline;gap:10px;margin:10px 0}
.saved-count small{font:500 .7rem Mono,monospace;color:var(--muted);letter-spacing:0}
.time-label{font-size:.8rem;color:var(--muted);margin-top:12px}
.time-input{font:500 clamp(1.8rem,4vw,2.8rem)/1.2 Mono,monospace;color:var(--accent);background:#211917;border:1px solid #96766d;border-radius:0;min-height:58px;width:100%;min-width:0;padding:12px;letter-spacing:-.05em}
.time-input::-webkit-calendar-picker-indicator{width:24px;height:24px}
.timeline{margin-top:22px}
.timeline-axis,.timeline-legend{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;font:500 .64rem Mono,monospace;color:var(--muted)}
.timeline-track{background:repeating-linear-gradient(90deg,transparent 0%,transparent calc(25% - 1px),#51413c calc(25% - 1px),#51413c 25%);position:relative;border:1px solid var(--line);padding:8px 0;margin:8px 0}
.timeline-marker{position:absolute;height:100%;width:2px;top:0;background:var(--accent);z-index:2}
.timeline-row{height:24px;position:relative;border-bottom:1px solid #48352e}
.timeline-row:last-child{border:0}
.timeline-row i{position:absolute;height:8px;top:7px;background:#b06553;border-top:1px solid #ffb3a6}
.timeline-empty{height:54px}
.timeline-legend i,.timeline-legend b{display:inline-block;width:2px;height:12px;background:var(--accent);margin-right:6px;vertical-align:-2px}
.timeline-legend b{width:13px;height:8px;background:#b06553;border-top:1px solid #ffb3a6}
.confirmation{display:flex;align-items:center;gap:8px;color:var(--accent);font-size:.85rem;line-height:1.3;margin:0;padding:8px 0}
@media (min-width:1000px){.screen{gap:28px}.hero-title{position:relative}.heading-caption{font-size:1rem}.feature-copy{padding-top:20px;gap:18px}.feature-copy h2{margin-top:12px}.sky-art{height:430px}.profile-copy{gap:22px}.primary{min-height:64px}.feature-copy .primary{margin-top:6px}.results{padding-top:20px}}
@media (max-width:860px){.masthead{gap:16px;flex-wrap:wrap;padding:18px 0 0}.club-tag{margin-left:auto}.masthead nav{width:100%;margin:0;gap:0}.masthead nav button{flex:1;padding:0 8px;font-size:.8rem;min-width:48px}.screen{padding-top:26px}.sky-art{min-height:260px}.target-row{gap:9px}.row-num{display:none}}
@media (max-width:620px){.orbit-app{padding:0 16px}.masthead{padding-top:12px;gap:8px}.brand{font-size:1.35rem;gap:8px;flex:1}.brand-symbol{width:28px;height:28px}.brand-symbol:before{width:26px;height:10px}.club-tag{font-size:.5rem;white-space:normal;text-align:right}.masthead nav button{flex-direction:column;gap:2px;min-height:50px;min-width:48px;padding:4px 2px;font-size:.72rem}.masthead nav .icon{width:17px;height:17px}.screen{padding-top:19px;padding-bottom:14px;gap:16px}.hero-title h1{font-size:2.6rem;margin:8px 0 5px}.object-screen .hero-title h1{font-size:2.4rem}.heading-caption{font-size:.84rem}.eyebrow,.section-tag,.lower-strip{font-size:.65rem}.tonight-grid,.profile-grid,.atlas-grid,.saved-grid,.session-grid{flex-direction:column;gap:14px}.feature-copy,.profile-copy,.search-panel,.time-panel,.saved-sheet{flex:1 1 auto;gap:9px;width:100%;padding-top:10px}.tonight-grid .sky-art{order:-1}.sky-art{width:100%;flex:1 1 auto;min-height:184px;height:184px}.sky-art>svg{height:184px}.art-label,.art-index,.art-caption,.art-scale{font-size:.53rem;padding:2px 3px}.art-index,.art-scale{right:4px}.art-label,.art-caption{left:4px}.art-label,.art-index{top:5px}.art-caption,.art-scale{bottom:5px}.art-scale i{width:11px}.feature-copy h2{font-size:1.8rem;margin:0}.object-kind{font-size:.79rem}.stats{gap:8px;margin:4px 0;padding:8px 0}.stats dd{font-size:1rem;white-space:nowrap}.stats dt{font-size:.63rem;margin-bottom:4px}.primary{min-height:52px;padding:10px 14px;font-size:.93rem}.lower-strip{padding-top:8px}.results{width:100%;padding-top:10px}.target-row{min-height:62px;gap:8px;display:grid;grid-template-columns:minmax(0,1fr) auto 17px;grid-template-rows:auto auto}.target-row .row-title{grid-column:1 / 3}.target-row .row-window{grid-column:1 / 3;grid-row:2}.target-row .icon{grid-column:3;grid-row:1 / 3}.target-row .icon{width:17px;height:17px}.row-window{font-size:.7rem}.row-title{font-size:.94rem}.row-title small{font-size:.59rem}.search-panel input{min-height:50px}.profile-copy .stats{margin-top:8px}.altimeter{margin:2px 0 7px}.saved-count{margin:5px 0}.time-label{margin-top:3px}.time-input{min-height:56px}.empty-message{font-size:1.1rem;padding:10px 0}}
@media (max-width:620px) and (max-height:820px){.tonight-grid .sky-art{order:0}.tonight-grid .sky-art,.tonight-grid .sky-art>svg{height:184px;min-height:184px}.screen{padding-top:14px;gap:12px}.tonight-grid{gap:10px}}
@media (prefers-reduced-motion:no-preference){.screen{animation:reveal .28s ease-out}.orbit-sweep{animation:trace .75s ease-out both;stroke-dasharray:240;stroke-dashoffset:0}@keyframes reveal{from{opacity:.6;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@keyframes trace{from{stroke-dashoffset:240}to{stroke-dashoffset:0}}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
`;
