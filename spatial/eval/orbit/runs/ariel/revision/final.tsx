import React, { useState } from 'react';
import { Input } from '@ui-sdk/react/input';

type Celestial = { id: string; name: string; window: string; altitude: number; kind: string; mag: number };
type Screen = 'tonight' | 'atlas' | 'object' | 'saved' | 'session';
const pages: {id: Screen; label: string}[] = [
  {id:'tonight',label:'Tonight'}, {id:'atlas',label:'Atlas'}, {id:'object',label:'Object'}, {id:'saved',label:'Saved'}, {id:'session',label:'Session'},
];

function Glyph({ name }: {name: string}) {
  const shapes: Record<string,React.ReactNode> = {
    tonight: <><path d="M19 14a8 8 0 0 1-9-9 8.5 8.5 0 1 0 9 9Z"/><path d="M18 3v6M15 6h6"/></>,
    atlas: <><circle cx="12" cy="12" r="8"/><path d="M12 2v20M2 12h20M6 6l12 12M18 6 6 18"/></>,
    object:<><circle cx="12" cy="12" r="5"/><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></>,
    saved:<path d="M6 4h12v16l-6-4-6 4V4Z"/>,
    session:<><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2"/></>,
    arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
    search:<><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></>,
  };
  return <svg aria-hidden="true" className="glyph" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}

function SkyArt({ object }: {object: Celestial}) {
  const seed = [...object.id].reduce((acc, character) => acc + character.charCodeAt(0), 0);
  const stars = Array.from({length: 99}, (_, i) => ({
    x: 14 + ((i * 161 + seed * 7) % 478),
    y: 13 + ((i * 93 + seed * 13) % 394),
    r: i % 11 === 0 ? 1.45 : i % 3 === 0 ? .90 : .48,
    opacity: .25 + ((i * 23) % 55) / 100,
  }));
  const galaxy = object.kind.toLowerCase().includes('galax');
  const planet = object.kind.toLowerCase().includes('planet');
  const cluster = object.kind.toLowerCase().includes('cluster');
  const angle = Math.max(0, Math.min(90, object.altitude));
  return <figure className="sky" aria-label={`${object.name} stylized sky illustration at ${object.altitude} degrees altitude`}>
    <svg className="sky-chart" viewBox="0 0 510 418" role="img" aria-label={`Celestial illustration for ${object.name}`}>
      <defs>
        <radialGradient id="sky-wash"><stop stopColor="#542e27" stopOpacity=".65"/><stop offset=".55" stopColor="#2e1e1d" stopOpacity=".45"/><stop offset="1" stopColor="#171414" stopOpacity="0"/></radialGradient>
        <radialGradient id="nucleus"><stop stopColor="#fff1e2"/><stop offset=".13" stopColor="#ffd2ba" stopOpacity=".9"/><stop offset=".38" stopColor="#ff715c" stopOpacity=".31"/><stop offset="1" stopColor="#ff715c" stopOpacity="0"/></radialGradient>
        <linearGradient id="planet-wash" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#dfab95"/><stop offset="1" stopColor="#49312b"/></linearGradient>
        <clipPath id="chart-disc"><circle cx="255" cy="209" r="174"/></clipPath>
      </defs>
      <rect x="0" y="0" width="510" height="418" fill="url(#sky-wash)"/>
      <g fill="none" stroke="#ba9890" strokeOpacity=".24" strokeWidth=".8">
        <circle cx="255" cy="209" r="174"/><circle cx="255" cy="209" r="147" strokeDasharray="1 4"/>
        <circle cx="255" cy="209" r="113"/><circle cx="255" cy="209" r="56" strokeDasharray="3 6"/>
        <path d="M32 209h446M255 20v378M130 84l250 250m0-250L130 334" strokeDasharray="2 7"/>
        {Array.from({length:72},(_,i) => {const a=i*Math.PI/36;return <line key={i} x1={255+Math.cos(a)*174} y1={209+Math.sin(a)*174} x2={255+Math.cos(a)*(i%6===0?184:179)} y2={209+Math.sin(a)*(i%6===0?184:179)}/>})}
      </g>
      <g className="constellation" fill="#f7ddd3">{stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.opacity}/>)}</g>
      <g stroke="#ff715c" fill="none">
        <path d="M255 35 A174 174 0 0 1 429 209" strokeOpacity=".9" strokeDasharray={`${object.altitude * 2.5} 400`} strokeWidth="2"/>
        <circle cx={255+174*Math.sin(angle*Math.PI/180)} cy={209-174*Math.cos(angle*Math.PI/180)} r="4" fill="#ff715c"/>
      </g>
      <g clipPath="url(#chart-disc)">
        {galaxy ? <g transform={`translate(255 209) rotate(${object.name.toLowerCase().includes('sombrero')?-12:-35})`}>
          <ellipse rx="147" ry="70" fill="url(#nucleus)" opacity=".76"/>
          {Array.from({length:17}, (_,i)=><ellipse key={i} cx={Math.sin(i*1.8)*5} cy={Math.cos(i*2)*3} rx={31+i*7.2} ry={11+i*2.5} fill="none" stroke={i%3===0?'#ffc1aa':'#be806e'} strokeWidth={i%4===0?1.4:.65} strokeDasharray={i%3===1?'28 11 59 5':'none'} opacity={.5-i*.017} transform={`rotate(${Math.sin(i)*8})`}/>)}
          {Array.from({length:156},(_,i)=>{const a=i*2.39996;const r=9+Math.sqrt(i/156)*131;return <circle key={i} cx={Math.cos(a)*r} cy={Math.sin(a)*(r*.34)+Math.sin(i*4)*4} r={i%9===0?1.2:.5} fill="#ffd2c2" opacity={.2+(i%7)*.07}/>})}
          <ellipse rx="44" ry="24" fill="url(#nucleus)"/><circle r="2.8" fill="#ffe3cc"/>
        </g> : planet ? <g transform="translate(255 209) rotate(-24)">
          <ellipse rx="137" ry="37" fill="#986b61" opacity=".28"/>
          {Array.from({length:10},(_,i)=><ellipse key={i} rx={76+i*7} ry={18+i*2} stroke="#e4a18d" fill="none" strokeWidth="1" opacity=".65"/>)}
          <circle r="61" fill="url(#planet-wash)"/><g fill="none" stroke="#422c29" opacity=".7"><ellipse rx="60" ry="18" cy="-15"/><ellipse rx="60" ry="27" cy="8"/></g><path d="M-137 0a137 37 0 0 0 274 0" fill="none" stroke="#f1bba6" strokeWidth="3"/>
        </g> : cluster ? <g transform="translate(255 209)">{Array.from({length:12},(_,i)=>{const a=i*2.4;const r=20+Math.sqrt(i)*26;const x=Math.cos(a)*r,y=Math.sin(a)*r;return <g key={i} transform={`translate(${x} ${y})`}><circle r={17+i%3*7} fill="url(#nucleus)" opacity=".7"/><path d="M-6 0h12M0-6v12" stroke="#ffcebc"/><circle r="2.3" fill="#ffebdc"/></g>})}</g> : <g transform="translate(255 209) rotate(28)">{Array.from({length:21},(_,i)=><ellipse key={i} rx={30+i*4.6} ry={15+i*3} transform={`translate(${Math.sin(i*.6)*40} ${Math.cos(i*.43)*54}) rotate(${i*7})`} fill={i%3===0?'url(#nucleus)':'none'} stroke="#dfa394" strokeWidth=".7" opacity=".36"/>)}<circle r="45" fill="url(#nucleus)"/><path d="M-10 0h20M0-10v20" stroke="#ffcebc"/></g>}
      </g>
      <g fill="none" stroke="#ffac9b" strokeWidth="1.2">
        <path d="M219 174h-13v13m85-13h13v13m-98 45v13h13m85-13v13h-13" opacity=".75"/>
        <path d="M312 207h39l22 17h82" opacity=".55"/>
      </g>
      <g fontSize="10" fontFamily="Mono, monospace" fill="#d4b7ae" letterSpacing="1"><text x="255" y="17" textAnchor="middle">N</text><text x="255" y="408" textAnchor="middle">S</text><text x="23" y="213" textAnchor="middle">W</text><text x="487" y="213" textAnchor="middle">E</text><text x="455" y="218" textAnchor="end" fill="#ff715c">{object.altitude}° ALT</text></g>
    </svg>
    <figcaption><span><i className="signal"/> {object.kind} / target</span><span>MAG {object.mag.toFixed(1)}</span></figcaption>
  </figure>;
}

function Primary({children, onClick, pressed, disabled}: {children: React.ReactNode; onClick: () => void; pressed?: boolean; disabled?:boolean}) {
  return <button data-testid="primary" className="primary" onClick={onClick} aria-pressed={pressed} disabled={disabled}>{children}<Glyph name={pressed === undefined ? 'arrow' : 'saved'}/></button>;
}

function ObjectList({objects, onPick}: {objects:Celestial[];onPick:(id:string)=>void}) {
  return <div className="object-list">{objects.map((object,index)=><button className="object-row" key={object.id} data-testid={`pick-${object.id}`} onClick={()=>onPick(object.id)}>
    <span className="object-index">{String(index+1).padStart(2,'0')}</span><span className="row-name">{object.name}<small>{object.kind}</small></span><span className="row-time">{object.window}</span><Glyph name="arrow"/>
  </button>)}</div>;
}

export default function App({objects, brand}: {objects:Celestial[]; brand:string}) {
  const [screen,setScreen] = useState<Screen>('tonight');
  const [selected,setSelected] = useState(objects[0].id);
  const [saved,setSaved] = useState<string[]>([]);
  const [q,setQ] = useState('');
  const [time,setTime] = useState('21:30');
  const [confirmed,setConfirmed] = useState('');
  const target = objects.find(o=>o.id===selected) ?? objects[0];
  const found = objects.filter(o=>o.name.toLowerCase().includes(q.trim().toLowerCase()));
  const savedObjects = objects.filter(o=>saved.includes(o.id));
  const isSaved = saved.includes(target.id);
  const [hours, minutes] = time.split(':').map(Number);
  const timePercent = time ? (hours * 60 + minutes) / 1440 * 100 : 0;
  function go(next:Screen) {setScreen(next); window.scrollTo(0,0);}
  function pick(id:string) {setSelected(id);go('object');}
  return <><style>{css}</style><div className="app">
    <header className="shell-header">
      <div className="brand"><svg width="35" height="35" viewBox="0 0 35 35" fill="none" aria-hidden="true"><circle cx="17.5" cy="17.5" r="9" stroke="currentColor" strokeWidth="1.6"/><ellipse cx="17.5" cy="17.5" rx="16" ry="7" transform="rotate(-40 17.5 17.5)" stroke="currentColor" strokeWidth="1.6"/><circle cx="27.5" cy="8.5" r="2.7" fill="currentColor"/></svg><span>{brand}</span></div>
      <div className="header-label">FIELD NOTES <span> / </span> NIGHT SKY</div>
      <nav aria-label="Main navigation">{pages.map(page=><button key={page.id} data-testid={`nav-${page.id}`} aria-current={screen===page.id?'page':undefined} onClick={()=>go(page.id)}><Glyph name={page.id}/><span>{page.label}</span></button>)}</nav>
    </header>
    {screen==='tonight' ? <main data-testid="screen-tonight" className="feature screen">
      <div className="feature-head"><div className="eyebrow"><span className="live-dot"/> OBSERVING TONIGHT</div><h1 data-testid="title">Tonight <em>in view.</em></h1></div>
      <SkyArt object={objects[0]}/>
      <div className="feature-info"><div className="target-label"><span>FEATURED TARGET</span><span>01 / {String(objects.length).padStart(2,'0')}</span></div><h2>{objects[0].name}</h2><div className="target-data"><span>BEST WINDOW<strong>{objects[0].window}</strong></span><span>ALTITUDE<strong>{objects[0].altitude}°</strong></span></div><Primary onClick={()=>go('atlas')}>Explore the sky</Primary></div>
    </main> : screen==='atlas' ? <main data-testid="screen-atlas" className="screen sheet atlas">
      <header className="sheet-head"><div className="eyebrow">SKY CATALOGUE</div><h1 data-testid="title">The <em>atlas.</em></h1><p>Find your next target.</p></header>
      <div className="sheet-content"><label className="search-control"><Glyph name="search"/><Input aria-label="Search sky" value={q} onValueChange={setQ} placeholder="Search sky"/></label><Primary onClick={()=>found.length&&pick(found[0].id)} disabled={!found.length}>Open first result</Primary><div className="target-label results-label"><span>{found.length} {found.length===1?'OBJECT':'OBJECTS'} FOUND</span><span>LOCAL TIME</span></div>{found.length ? <ObjectList objects={found} onPick={pick}/> : <div className="empty"><p>No objects match “{q}”.</p><small>Try a different name, or clear the search to see the full catalogue.</small></div>}</div>
    </main> : screen==='object' ? <main data-testid="screen-object" className="screen feature detail">
      <div className="feature-head"><div className="eyebrow">TARGET PROFILE / {target.kind}</div><h1 data-testid="title">{target.name}</h1></div><SkyArt object={target}/><div className="feature-info"><div className="target-label"><span>OBSERVING WINDOW</span><span>VISUAL MAG {target.mag.toFixed(1)}</span></div><div className="target-data"><span>BEST WINDOW<strong>{target.window}</strong></span><span>ALTITUDE<strong>{target.altitude}°</strong></span></div><Primary onClick={()=>setSaved(items=>items.includes(target.id)?items.filter(id=>id!==target.id):[...items,target.id])} pressed={isSaved}>{isSaved?'Saved to your list':'Save this target'}</Primary></div>
    </main> : screen==='saved' ? <main data-testid="screen-saved" className="screen sheet saved">
      <header className="sheet-head"><div className="eyebrow">YOUR FIELD LIST</div><h1 data-testid="title">Keep <em>in sight.</em></h1><p>{savedObjects.length} {savedObjects.length===1?'target':'targets'} marked for observation.</p></header><div className="sheet-content"><Primary onClick={()=>go('session')}>Plan a session</Primary><div className="target-label results-label"><span>SAVED TARGETS</span><span>LOCAL TIME</span></div>{savedObjects.length ? <ObjectList objects={savedObjects} onPick={pick}/> : <div className="empty saved-empty"><Glyph name="saved"/><p>Nothing saved yet.</p><small>Visit an object profile and save a target for a future night.</small></div>}</div>
    </main> : <main data-testid="screen-session" className="screen sheet session">
      <header className="sheet-head"><div className="eyebrow">OBSERVATION PLAN</div><h1 data-testid="title">A night <em>out.</em></h1><p>Pick a time to begin observing.</p></header><div className="sheet-content"><label className="time-control"><span>START TIME <small>LOCAL</small></span><input data-testid="time" type="time" value={time} onChange={event=>setTime(event.target.value)} required/></label><Primary onClick={()=>setConfirmed(time)} disabled={!time}>Confirm session</Primary>{confirmed&&<p data-testid="confirmed" className="confirmed" role="status"><span className="live-dot"/> Session confirmed for {confirmed}</p>}<div className="time-scale" aria-hidden="true"><div className="time-track"><i style={{left:`${timePercent}%`}}/></div><div className="time-ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div><div className="target-label results-label"><span>SESSION TARGETS</span><span>{savedObjects.length} SAVED</span></div>{savedObjects.length?<ObjectList objects={savedObjects} onPick={pick}/>:<div className="empty"><p>Your target list is empty.</p><small>Saved objects will appear here as you build your observing plan.</small></div>}</div>
    </main>}
    <footer><span>{brand} / OBSERVATION COMPANION</span><span className="footer-note"><span className="signal"/> FIELD MODE</span></footer>
  </div></>;
}

const css = `
:root{color-scheme:dark;--sky:#161414;--paper:#f4ebe5;--muted:#bdb0aa;--line:#463b38;--accent:#ff715c;font-family:Geist,Arial,sans-serif;background:var(--sky);color:var(--paper);font-synthesis:none}
*,*::before,*::after{box-sizing:border-box}
body{min-width:0;background:radial-gradient(ellipse at 75% 35%,#251d1c 0%,#161414 54%);font-weight:400}
button,input{font:inherit;color:inherit;min-height:48px}
button{cursor:pointer}
button:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
button:disabled{cursor:default}
.primary:disabled{background:#66443e;color:#fff2ec}
.app{max-width:1660px;min-height:100dvh;display:flex;flex-direction:column;margin:auto;padding:0 clamp(26px,5vw,84px)}
.shell-header{display:flex;align-items:center;justify-content:space-between;min-height:92px;border-bottom:1px solid var(--line);gap:22px}
.brand{display:flex;align-items:center;gap:10px;color:var(--accent);font-size:1.65rem;font-weight:760;letter-spacing:.06em;white-space:normal;min-width:0;overflow-wrap:anywhere}
.header-label,.eyebrow,.target-label,.target-data>span,figcaption,footer,.object-index,.row-time,.time-control>span{font-family:Mono,monospace;letter-spacing:.055em;font-size:.72rem;font-weight:500}
.brand svg{flex:none}
.header-label{color:var(--muted);white-space:nowrap;margin-right:auto}
.header-label span{color:var(--accent)}
nav{display:flex;gap:12px;align-self:stretch;align-items:center;flex:none}
nav button{border:0;background:transparent;color:#c7b9b3;display:flex;align-items:center;gap:8px;justify-content:center;min-height:48px;min-width:60px;padding:10px;font-size:.83rem;font-weight:550;position:relative}
nav button .glyph{width:18px;height:18px}
nav button[aria-current]{color:var(--accent)}
nav button[aria-current]::after{content:'';height:2px;background:var(--accent);position:absolute;bottom:-22px;left:10px;right:10px}
nav button:hover{color:var(--paper)}
.screen{flex:1;min-width:0;margin:36px 0;animation:appear .2s ease-out both}
.feature{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.14fr);gap:22px clamp(36px,6.5vw,106px);align-content:center;grid-template-areas:'heading art' 'info art'}
.feature-head{grid-area:heading;align-self:end;min-width:0}
.eyebrow{color:var(--accent);display:flex;align-items:center;gap:9px;line-height:1.35;text-transform:uppercase}
.live-dot{height:7px;width:7px;display:inline-block;background:var(--accent);border-radius:50%;box-shadow:0 0 10px #ff715c70;flex:none}
h1{font-size:clamp(3.6rem,7.8vw,8rem);font-weight:550;letter-spacing:-.084em;line-height:.89;margin:.22em 0 0;text-wrap:balance;overflow-wrap:anywhere}
h1 em{color:#ffbba9;font-family:News,Georgia,serif;font-style:italic;font-weight:450;letter-spacing:-.055em;display:block}
.feature-info{grid-area:info;align-self:start;min-width:0;border-top:1px solid var(--line);padding-top:16px;margin-top:11px}
.target-label{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#c9b6ae;font-size:.69rem;line-height:1.5}
.target-label>span:first-child{color:var(--accent)}
.feature-info h2{font-size:clamp(1.65rem,3.2vw,3.5rem);line-height:1.1;letter-spacing:-.05em;margin:10px 0 14px;font-weight:550;overflow-wrap:anywhere}
.target-data{display:grid;grid-template-columns:1fr minmax(max-content,.65fr);gap:18px;align-items:center;margin:18px 0 24px}
.target-data>span{display:flex;flex-direction:column;gap:7px;color:var(--muted);line-height:1.25}
.target-data strong{font-family:Geist,Arial,sans-serif;letter-spacing:-.035em;font-size:clamp(1.15rem,calc(.8rem + 1vw),1.8rem);font-weight:550;color:var(--paper);overflow-wrap:anywhere}
.primary{width:100%;border:0;background:var(--accent);color:#171211;font-weight:720;letter-spacing:-.025em;font-size:1.05rem;display:flex;align-items:center;justify-content:space-between;text-align:left;gap:10px;padding:0 20px;min-height:58px;border-radius:2px;transition:background .16s ease,transform .16s ease}
.primary:hover:not(:disabled){background:#ff9e8d}
.primary:active:not(:disabled){transform:translateY(1px)}
.primary .glyph{flex:none}
.primary[aria-pressed=true] .glyph{fill:currentColor}
.sky{grid-area:art;margin:0;display:flex;flex-direction:column;align-self:center;min-width:0;min-height:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);position:relative}
.sky-chart{display:block;width:100%;height:auto;max-height:630px;overflow:visible}
figcaption{padding:14px 3px;display:flex;justify-content:space-between;gap:8px;text-transform:uppercase;color:#c5afa7;align-items:center}
.signal{width:6px;height:6px;display:inline-block;border-radius:100%;background:var(--accent);vertical-align:2px;margin-right:5px}
.detail h1{font-size:clamp(3rem,calc(1.5rem + 3vw),5.8rem);line-height:.98;letter-spacing:-.07em}
.sheet{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.25fr);gap:clamp(30px,7vw,120px);align-content:center;align-items:start}
.sheet-head{padding-top:12px;min-width:0}
.sheet-head h1{font-size:clamp(3.9rem,7.3vw,7.5rem)}
.sheet-head p{font-size:1.02rem;color:var(--muted);line-height:1.45;max-width:26ch;margin:24px 0 0}
.sheet-content{min-width:0;display:flex;flex-direction:column;gap:16px}
.search-control{position:relative;height:56px;display:flex;align-items:center;color:var(--muted);min-width:0}
.search-control>.glyph{position:absolute;z-index:1;left:15px;pointer-events:none}
.search-control input{width:100%;height:100%;border:1px solid #715752;background:#211a19;border-radius:2px;padding:0 16px 0 48px;outline-offset:3px;font-size:1.05rem}
.search-control input::placeholder{color:#cbbaaf}
.results-label{border-bottom:1px solid var(--line);padding-bottom:9px;margin-top:13px}
.object-list{margin-top:-16px}
.object-row{display:grid;grid-template-columns:34px minmax(0,1fr) max-content 20px;gap:12px;align-items:center;text-align:left;padding:11px 1px;min-height:68px;width:100%;background:none;border:0;border-bottom:1px solid var(--line)}
.object-row:hover{background:#302420}
.object-index{color:#bdaba4}
.row-name{font-size:1.11rem;font-weight:560;letter-spacing:-.03em;overflow-wrap:anywhere}
.row-name small{display:block;font-size:.74rem;color:#c0aca3;letter-spacing:0;font-weight:400;margin-top:2px}
.row-time{color:#e6d0c6;font-size:.8rem;white-space:nowrap;font-weight:400}
.object-row .glyph{width:17px;color:var(--accent)}
.empty{border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:8px;padding:28px 0 38px;color:var(--muted)}
.empty p{font-size:1.32rem;line-height:1.25;color:var(--paper);margin:0;overflow-wrap:anywhere;letter-spacing:-.03em}
.empty small{font-size:.91rem;line-height:1.45;max-width:38ch}
.saved-empty .glyph{color:var(--accent);width:52px;height:52px;stroke-width:1;margin-bottom:16px}
.time-control{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:76px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:10px 0}
.time-control>span{color:var(--accent);display:flex;flex-direction:column;gap:4px;line-height:1.4}
.time-control small{color:var(--muted);font-size:.66rem}
.time-control input{min-width:0;max-width:60%;border:1px solid #715752;background:#211a19;border-radius:2px;padding:0 12px;font-size:1.4rem;font-weight:500}
.time-scale{margin:6px 0 1px;padding-top:8px}.time-track{height:12px;position:relative;border-top:1px solid #92746b;background:repeating-linear-gradient(90deg,#82655e 0px,#82655e 1px,transparent 1px,transparent calc(100% / 24)),linear-gradient(90deg,#8d554a55 0 25%,#724e4640 25% 75%,#8d554a55 75%);clip-path:inset(-6px -7px -2px)}.time-track i{position:absolute;top:-5px;width:2px;height:20px;background:var(--accent);box-shadow:0 0 8px #ff715c70}.time-ticks{display:flex;justify-content:space-between;font-family:Mono,monospace;color:var(--muted);font-size:.7rem;margin-top:4px}
.confirmed{margin:0;display:flex;align-items:center;gap:8px;font-size:.91rem;color:#ffc0b2;line-height:1.4}
footer{border-top:1px solid var(--line);height:64px;display:flex;align-items:center;justify-content:space-between;gap:8px;color:#c2ada6;font-size:.65rem}
@keyframes appear{from{opacity:.35;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:1120px){.header-label{display:none}.shell-header{gap:12px}nav{gap:5px}nav button{padding:10px 7px}.feature{gap:16px 5vw}.screen{margin:30px 0}}
@media(max-width:700px){
.app{padding:0 20px 80px;min-height:100dvh}
.shell-header{min-height:62px;justify-content:space-between;gap:5px}
.brand{font-size:1.06rem;letter-spacing:.025em;gap:7px;min-width:0;white-space:nowrap}.brand svg{width:28px;height:28px;flex:none}
.header-label{display:block;font-size:.59rem;margin-right:0;letter-spacing:0;white-space:normal;text-align:right;max-width:125px;min-width:0}
nav{position:fixed;bottom:0;left:0;right:0;z-index:10;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;padding:0 8px max(env(safe-area-inset-bottom),5px);background:#1e1817;border-top:1px solid #614b45}
nav button{display:flex;flex-direction:column;gap:3px;padding:7px 0 5px;min-width:0;min-height:57px;font-size:.69rem}
nav button .glyph{width:20px;height:20px}
nav button[aria-current]::after{top:0;bottom:auto;left:20%;right:20%}
.screen{margin:19px 0 18px;display:flex;flex-direction:column;gap:0;flex:initial}
.feature-head{align-self:auto}
.eyebrow{font-size:.65rem;gap:7px}
h1,.sheet-head h1{font-size:clamp(2.5rem,12.4vw,4rem);letter-spacing:-.078em;line-height:.96;text-wrap:initial;margin:8px 0 0}
h1 em{display:inline;white-space:normal;letter-spacing:-.035em}
.sky{margin:15px 0 0;align-self:auto;border-top:0}
.sky-chart{height:clamp(145px,28vh,225px);width:100%}
figcaption{padding:7px 1px;font-size:.67rem}
.feature-info{margin-top:10px;padding:0;border:0;align-self:stretch}
.target-label{font-size:.67rem;gap:6px}
.feature-info h2{font-size:1.5rem;margin:7px 0 8px}
.target-data{gap:9px;margin:10px 0 14px;grid-template-columns:minmax(0,1fr) minmax(max-content,.52fr)}
.target-data>span{gap:4px;font-size:.67rem}.target-data strong{font-size:1.15rem}
.primary{min-height:54px;font-size:.98rem;padding:0 15px}
.detail h1{font-size:2.1rem;line-height:1.03}
.detail .sky{margin-top:8px}
.sheet-head{padding:0;margin:0 0 18px}.sheet-head p{font-size:.91rem;margin:9px 0 0;max-width:unset}
.sheet-content{gap:12px}
.search-control{height:51px}
.search-control input{font-size:1rem}
.results-label{margin-top:8px;padding-bottom:7px}
.object-list{margin-top:-12px}
.object-row{grid-template-columns:23px minmax(0,1fr) max-content 15px;gap:7px;padding:9px 0;min-height:58px}
.row-name{font-size:.99rem}.row-name small{font-size:.68rem}.row-time{font-size:.7rem;letter-spacing:-.01em}.object-index{font-size:.61rem}.object-row .glyph{width:15px}
footer{margin-top:auto;height:38px;font-size:.56rem;letter-spacing:0}
.empty{padding:22px 0 28px}.empty p{font-size:1.17rem}.empty small{font-size:.85rem}
.time-control{min-height:65px;padding:8px 0}
}
@media(max-width:700px) and (max-height:700px){.sky-chart{height:clamp(110px,24vh,172px)}.screen{margin-top:14px}.sky{margin-top:9px}.feature-info h2{margin-top:5px;margin-bottom:5px}.target-data{margin:7px 0 10px}.sheet-head{margin-bottom:13px}}
@media(max-width:700px) and (max-height:660px),(max-width:340px) and (max-height:740px){.feature-info{order:1}.sky{order:2}}
@media(max-width:700px) and (max-height:620px){.shell-header{min-height:54px}.screen{margin-top:12px}.sky-chart{height:clamp(90px,21vh,132px)}.sky{margin-top:5px}.feature-info{margin-top:7px}.primary{min-height:50px}.target-data{margin:5px 0 9px}.sheet-head{margin-bottom:10px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
