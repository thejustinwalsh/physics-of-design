import React, {useEffect, useState} from 'react'

type Show = {id: string; artist: string; stage: string; time: string; genre: string}
const STORAGE_KEY = 'signal.saved-shows.v1'
const artworkColors = ['#fa603e', '#c4f375', '#8eaefc', '#ec9cea', '#fbbb5a', '#6ddfd4', '#b8a4ff', '#f96b88']

function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function SignalArt({index}: {index: number}) {
  const accent = artworkColors[index % artworkColors.length]
  const phase = index * .78
  // Each sleeve is a different view of an oscillating field, with a common print grid.
  const contours = Array.from({length: 31}, (_, ring) => {
    const radius = 16 + ring * 4.9
    return Array.from({length: 121}, (_, step) => {
      const angle = step / 120 * Math.PI * 2
      const ripple = Math.sin(angle * (3 + index % 3) + phase + radius * .014) * 9
      const displacement = radius + ripple
      const x = Math.cos(angle) * displacement * 1.44
      const y = Math.sin(angle) * displacement * .88 + Math.sin(angle * 2 + phase) * radius * .16
      return `${step === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
    }).join(' ') + ' Z'
  })
  return (
    <svg className="signal-art" viewBox="0 0 580 360" role="img" aria-label="Abstract oscillation artwork" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="signal-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="#728078" strokeOpacity=".24" strokeWidth=".8" />
        </pattern>
        <radialGradient id="signal-light">
          <stop stopColor={accent} stopOpacity=".2" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <clipPath id="signal-frame"><rect width="580" height="360" /></clipPath>
      </defs>
      <g clipPath="url(#signal-frame)">
        <rect width="580" height="360" fill="#202522" />
        <rect width="580" height="360" fill="url(#signal-grid)" />
        <g stroke="#979e8e" strokeWidth="1" opacity=".56" fill="none">
          <path d="M18 34V18H34M546 18H562V34M18 326V342H34M546 342H562V326" />
          <path d="M0 180H580M290 0V360" strokeDasharray="2 5" />
          <circle cx="290" cy="180" r="137" strokeDasharray="1 7" />
          <circle cx="290" cy="180" r="166" strokeDasharray="24 6 2 7" />
          <path d="M64 308h62m318 0h72M64 52h72m308 0h72" />
        </g>
        <g className="art-plate" style={{'--tone': accent} as React.CSSProperties}>
          <ellipse cx="290" cy="180" rx="245" ry="155" fill="url(#signal-light)" />
          <g transform={`translate(290 180) rotate(${-21 + index * 13 % 48})`}>
            {contours.map((path, ring) => <path key={ring} d={path} fill="none" stroke={ring % 7 === 0 ? '#f6f3df' : accent} strokeWidth={ring % 7 === 0 ? '1.7' : '1.1'} opacity={.53 + ring / 78} />)}
            <circle cx="0" cy="0" r="6" fill={accent} />
            <path d="M-18 0H18M0 -18V18" stroke="#f6f3df" strokeWidth="1.5" />
          </g>
        </g>
        <g fill={accent}>
          <rect x="31" y="74" width="6" height="6" />
          <rect x="543" y="74" width="6" height="6" />
          <rect x="31" y="280" width="6" height="6" />
          <rect x="543" y="280" width="6" height="6" />
          {Array.from({length: 25}, (_, n) => <rect key={n} x={42 + n * 4.3} y="323" height="7" width={n % 4 === 0 ? 2.8 : 1} />)}
          {Array.from({length: 13}, (_, n) => <rect key={n} x={516 + n * 2} y="320" height={n % 3 === 0 ? 12 : 8} width="1" />)}
        </g>
        <g fontFamily="monospace" fontSize="10" fill="#f6f3df" letterSpacing="1.3">
          <text x="42" y="41">SIGNAL / FIELD {String(index + 1).padStart(2, '0')}</text>
          <text x="538" y="41" textAnchor="end">42°19′ N</text>
          <text x="290" y="337" textAnchor="middle">DETROIT · 18 SEP</text>
        </g>
      </g>
    </svg>
  )
}

function Bookmark({filled}: {filled: boolean}) {
  return <svg width="19" height="23" viewBox="0 0 19 23" aria-hidden="true"><path d="M3 2H16V20L9.5 15.2 3 20V2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill={filled ? 'currentColor' : 'none'} /></svg>
}

export default function App({shows}: {shows: Show[]}) {
  const [selectedId, setSelectedId] = useState(shows[0]?.id)
  const [query, setQuery] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [saved, setSaved] = useState<string[]>(readSaved)
  const feature = shows.find(show => show.id === selectedId) ?? shows[0]
  const featureIndex = Math.max(0, shows.findIndex(show => show.id === feature?.id))
  const visible = shows.filter(show => show.artist.toLowerCase().includes(query.trim().toLowerCase()) && (!savedOnly || saved.includes(show.id)))
  const savedCount = shows.filter(show => saved.includes(show.id)).length

  useEffect(() => {
    try {localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))} catch { /* storage may be disabled */ }
  }, [saved])

  function toggleSaved(id: string) {
    setSaved(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  return (
    <div className="signal-page">
      <style>{styles}</style>
      <div className="signal-shell">
        <header className="masthead">
          <div className="masthead-primary">
            <h1 className="wordmark">SIGNAL<span aria-hidden="true">✳</span></h1>
          </div>
          <div className="masthead-details">
            <div className="festival-kind">Independent electronic music festival</div>
            <div className="date-location"><span>DETROIT, MI</span><span>18 SEPTEMBER</span></div>
          </div>
        </header>
        <main className="composition">
          {feature && <section className="feature" aria-label="Selected show">
            <div className="feature-top"><span><span className="indicator" /> SELECTED SHOW</span><span>{String(featureIndex + 1).padStart(2, '0')} / {String(shows.length).padStart(2, '0')}</span></div>
            <div className="feature-inner">
              <div className="poster" key={feature.id}><SignalArt index={featureIndex} /></div>
              <div className="feature-information">
                <div className="feature-name" aria-live="polite"><span className="feature-genre">{feature.genre}</span><h2 data-testid="feature">{feature.artist}</h2></div>
                <div className="feature-meta"><div><span className="meta-label">START</span><time>{feature.time}</time></div><div><span className="meta-label">STAGE</span><span className="feature-stage">{feature.stage}</span></div></div>
              </div>
            </div>
          </section>}
          <section className="schedule" aria-labelledby="schedule-title">
            <div className="schedule-heading"><h2 id="schedule-title">Running order<span>.</span></h2><span className="schedule-note">18 SEP<br />LOCAL TIME</span></div>
            <div className="controls">
              <label className="search-box"><svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7" /><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.7" /></svg><input data-testid="search" aria-label="Search artists" placeholder="Find an artist" type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
              <button className="reset-button" data-testid="clear" type="button" onClick={() => setQuery('')} aria-label="Reset search">Reset</button>
              <button className="saved-filter" data-testid="saved" type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(value => !value)}><Bookmark filled={savedOnly} /><span>Saved <span className="saved-count">{savedCount}</span></span></button>
            </div>
            <div className="table-heading" aria-hidden="true"><span>TIME</span><span>ARTIST / GENRE</span><span>STAGE</span><span>SAVE</span></div>
            <div className="rows">
              {visible.map(show => {
                const isSaved = saved.includes(show.id)
                const active = show.id === feature?.id
                return <div className={`schedule-row${active ? ' is-current' : ''}`} data-testid={`row-${show.id}`} key={show.id}>
                  <time className="row-time">{show.time}</time>
                  <button type="button" className="artist-button" data-testid={`pick-${show.id}`} aria-pressed={active} aria-label={`Select ${show.artist}`} onClick={() => setSelectedId(show.id)}><span className="artist-name">{show.artist}</span><span className="row-genre">{show.genre}</span></button>
                  <span className="row-stage"><span aria-hidden="true" className={`stage-mark ${show.stage.toLowerCase() === 'foundry' ? 'foundry' : ''}`} />{show.stage}</span>
                  <button type="button" className="save-button" data-testid={`save-${show.id}`} aria-pressed={isSaved} aria-label={`${isSaved ? 'Remove saved' : 'Save'} ${show.artist}`} onClick={() => toggleSaved(show.id)}><Bookmark filled={isSaved} /></button>
                </div>
              })}
              {visible.length === 0 && <div className="empty" data-testid="empty" role="status">{savedOnly && !query.trim() ? 'No saved shows yet. Save an artist to build your timetable.' : 'No artists match your search.'}</div>}
            </div>
            <footer className="schedule-footer"><span>{visible.length} / {shows.length} SHOWS</span><span><Bookmark filled={false} /> SAVE TO YOUR TIMETABLE</span></footer>
          </section>
        </main>
      </div>
    </div>
  )
}

const styles = `
.signal-page { --ink:#161819; --cream:#ede8dd; --orange:#fa603e; --muted:#605b53; background:var(--ink); color:#efece3; min-height:100vh; font-family:Geist, Arial, sans-serif; line-height:1.25; }
.signal-page *, .signal-page *::before, .signal-page *::after { box-sizing:border-box; }
.signal-page button,.signal-page input { font:inherit; }
.signal-page button { cursor:pointer; }
.signal-page button:focus-visible,.signal-page input:focus-visible { outline:3px solid #2153a6; outline-offset:3px; }
.signal-page button:focus-visible { position:relative; z-index:1; }
.signal-shell { max-width:1530px; margin:0 auto; padding:clamp(18px, 3.1vw, 52px); }
.masthead { display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:14px 36px; border-bottom:1px solid #64675e; padding-bottom:22px; margin-bottom:26px; }
.masthead-primary { min-width:0; }
.wordmark { font-size:clamp(65px, 8.7vw, 136px); font-weight:950; letter-spacing:-.112em; margin:0; line-height:.8; white-space:nowrap; }
.wordmark span { display:inline-flex; color:var(--orange); font-size:.47em; line-height:1; vertical-align:top; margin-left:.22em; letter-spacing:0; }
.masthead-details { display:flex; flex-direction:column; gap:11px; padding-bottom:1px; }
.festival-kind { font-size:clamp(14px,1.35vw,19px); max-width:360px; font-weight:500; }
.date-location { display:flex; flex-wrap:wrap; gap:10px 26px; font-family:Mono, 'Geist Mono', monospace; font-weight:600; font-size:11px; letter-spacing:.09em; color:#c7c7cf; }
.composition { display:flex; align-items:flex-start; gap:clamp(18px,2.4vw,36px); }
.feature { flex:0.86 1 0; min-width:0; }
.feature-top { display:flex; justify-content:space-between; align-items:center; gap:10px; min-height:35px; padding-bottom:14px; letter-spacing:.07em; font:500 11px Mono, 'Geist Mono',monospace; color:#c7c7cf; }
.feature-top span:first-child { display:flex; align-items:center; gap:9px; }
.indicator { width:8px; height:8px; background:var(--orange); display:inline-block; transform:rotate(45deg); flex:none; }
.feature-inner { border:1px solid #676d66; }
.poster { display:flex; aspect-ratio:580/360; overflow:hidden; background:#202522; border-bottom:1px solid #676d66; }
.signal-art { display:block; height:100%; width:100%; }
.art-plate { animation:field-in 620ms cubic-bezier(.18,.83,.35,1) both; transform-origin:290px 180px; transform-box:view-box; }
@keyframes field-in { from { opacity:.12; transform:rotate(18deg) scale(.84) } to { opacity:1; transform:rotate(0deg) scale(1) } }
.feature-information { background:#161819; min-width:0; }
.feature-name { padding:clamp(18px,2.2vw,34px); }
.feature-genre { font-family:News, Georgia,serif; font-size:clamp(16px,1.6vw,23px); font-style:italic; color:#c7c7cf; }
.feature-name h2 { color:#efece3; background:#161819; font-size:clamp(38px,5vw,76px); line-height:.94; letter-spacing:-.065em; font-weight:800; margin:13px 0 0; overflow-wrap:anywhere; }
.feature-meta { display:flex; align-items:stretch; flex-wrap:wrap; border-top:1px solid #676d66; }
.feature-meta > div { flex:1 1 130px; min-width:0; display:flex; flex-direction:column; gap:8px; padding:15px clamp(18px,2.2vw,34px) 20px; }
.feature-meta > div + div { border-left:1px solid #676d66; }
.meta-label { color:#c7c7cf; font:500 10px Mono,'Geist Mono',monospace; letter-spacing:.1em; }
.feature-meta time,.feature-stage { font-weight:650; font-size:clamp(24px,3.1vw,43px); letter-spacing:-.045em; overflow-wrap:anywhere; }
.feature-meta time { font-variant-numeric:tabular-nums; color:var(--orange); }
.schedule { flex:1.2 1 0; min-width:0; background:var(--cream); color:var(--ink); padding:clamp(17px,2.2vw,33px); }
.schedule-heading { display:flex; justify-content:space-between; align-items:flex-start; gap:14px; border-bottom:2px solid var(--ink); padding-bottom:15px; }
.schedule-heading h2 { margin:0; font-weight:850; font-size:clamp(30px,4.1vw,63px); letter-spacing:-.075em; line-height:1.01; overflow-wrap:anywhere; }
.schedule-heading h2 span { color:#b8411c; }
.schedule-note { font:600 10px/1.5 Mono,'Geist Mono',monospace; letter-spacing:.05em; text-align:right; flex:none; }
.controls { display:flex; flex-wrap:wrap; align-items:stretch; gap:8px; margin:17px 0 22px; }
.search-box { flex:1 1 135px; min-width:0; height:48px; display:flex; align-items:center; gap:9px; border:1px solid #77746a; padding:0 12px; background:#ede8dd; }
.search-box svg { flex:none; }
.search-box input { border:0; padding:0; outline:none; width:100%; height:100%; min-width:0; color:var(--ink); background:transparent; font-size:15px; }
.search-box input::placeholder { color:var(--muted); opacity:1; }
.search-box input:focus-visible { outline:none; }
.search-box:focus-within { outline:3px solid #2153a6; outline-offset:2px; }
.reset-button,.saved-filter { min-width:44px; min-height:48px; border:1px solid #77746a; background:transparent; color:var(--ink); padding:0 12px; font-size:13px !important; font-weight:650 !important; }
.saved-filter { display:flex; align-items:center; justify-content:center; gap:8px; }
.saved-filter svg { height:15px; width:14px; }
.saved-filter[aria-pressed=true] { background:var(--ink); color:var(--cream); border-color:var(--ink); }
.saved-count { display:inline-block; margin-left:3px; font-family:Mono, 'Geist Mono', monospace; font-variant-numeric:tabular-nums; }
.reset-button:hover,.save-button:hover,.artist-button:hover { background:#dcd7cc; }
.saved-filter:not([aria-pressed=true]):hover { background:#dcd7cc; }
.table-heading,.schedule-row { display:flex; align-items:center; gap:clamp(7px,1.2vw,17px); }
.table-heading { font:600 10px Mono,'Geist Mono',monospace; letter-spacing:.055em; padding:0 0 9px; color:var(--muted); }
.table-heading > :nth-child(1),.row-time { flex:0 0 58px; }
.table-heading > :nth-child(2),.artist-button { flex:1 1 0; min-width:0; }
.table-heading > :nth-child(3),.row-stage { flex:0 0 82px; min-width:0; }
.table-heading > :nth-child(4),.save-button { flex:0 0 44px; text-align:center; }
.rows { border-top:1px solid var(--ink); }
.schedule-row { border-bottom:1px solid #a8a396; min-height:65px; position:relative; }
.schedule-row.is-current::before { content:''; position:absolute; width:4px; background:#b8411c; left:-11px; top:8px; bottom:8px; }
.row-time { font-family:Mono,'Geist Mono',monospace; font-variant-numeric:tabular-nums; font-size:15px; font-weight:600; letter-spacing:-.055em; }
.artist-button { min-height:44px; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; gap:3px; border:0; padding:8px 2px; background:transparent; color:var(--ink); text-align:left; }
.artist-name { font-size:clamp(17px,1.75vw,25px); line-height:1.06; font-weight:750; letter-spacing:-.04em; overflow-wrap:anywhere; max-width:100%; }
.artist-button[aria-pressed=true] .artist-name { text-decoration:underline; text-decoration-color:#b8411c; text-underline-offset:4px; text-decoration-thickness:2px; }
.row-genre { font-size:12px; color:var(--muted); overflow-wrap:anywhere; max-width:100%; }
.row-stage { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; overflow-wrap:anywhere; }
.stage-mark { display:block; height:7px; width:7px; flex:none; border-radius:100%; background:#161819; }
.stage-mark.foundry { border-radius:0; background:none; border:1.5px solid var(--ink); transform:rotate(45deg); }
.save-button { display:grid; place-items:center; width:44px; height:44px; margin:0; border:1px solid transparent; color:var(--ink); background:transparent; padding:0; }
.save-button[aria-pressed=true] { color:var(--ink); background:#fa603e; }
.empty { min-height:136px; display:flex; align-items:center; justify-content:center; text-align:center; padding:24px; font-size:17px; font-weight:500; }
.schedule-footer { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; border-top:1px solid var(--ink); margin-top:18px; padding-top:13px; font:600 10px Mono,'Geist Mono',monospace; color:var(--muted); letter-spacing:.04em; }
.schedule-footer > span:last-child { display:flex; align-items:center; gap:7px; }
.schedule-footer svg { width:11px; height:14px; }
@media(max-width:1000px){
  .composition { flex-direction:column; align-items:stretch; }
  .feature-inner { display:flex; align-items:stretch; }
  .poster { flex:1.15 1 0; aspect-ratio:auto; min-height:245px; border-bottom:0; border-right:1px solid #676d66; }
  .feature-information { flex:1 1 0; display:flex; flex-direction:column; justify-content:space-between; }
  .feature-name h2 { font-size:clamp(38px,7vw,69px); min-height:1.88em; }
  .schedule { padding:clamp(18px,3.4vw,28px); }
  .artist-name { font-size:24px; }
}
@media(max-width:600px){
  .masthead { padding-bottom:15px; margin-bottom:16px; gap:14px; }
  .wordmark { font-size:clamp(48px,14vw,91px); }
  .masthead-details { gap:7px; }
  .feature-inner { display:block; }
  .poster { min-height:0; aspect-ratio:580/300; border-bottom:1px solid #676d66; border-right:0; }
  .signal-art { object-fit:cover; }
  .feature-name h2 { font-size:clamp(35px,10vw,56px); margin-top:7px; }
  .feature-meta > div { gap:5px; padding-top:12px; padding-bottom:12px; }
  .feature-meta time,.feature-stage { font-size:26px; }
  .schedule { padding:18px 14px; }
  .schedule-heading h2 { font-size:clamp(29px,8.3vw,43px); }
  .schedule-note { font-size:9px; }
  .schedule-row,.table-heading { gap:8px; }
  .table-heading > :nth-child(1),.row-time { flex-basis:46px; }
  .table-heading > :nth-child(3),.row-stage { flex-basis:59px; }
  .row-time { font-size:13px; }
  .row-stage { font-size:11px; gap:4px; }
  .stage-mark { width:5px;height:5px; }
  .artist-name { font-size:17px; }
  .row-genre { font-size:11px; }
  .controls { gap:6px; margin:13px 0 17px; }
  .reset-button,.saved-filter { padding:0 9px; }
  .search-box { flex-basis:120px; padding:0 8px; }
  .schedule-row.is-current::before { left:-8px; width:3px; }
}
@media(max-width:340px){
  .signal-shell { padding:12px; }
  .wordmark { font-size:14vw; }
  .table-heading > :nth-child(1),.row-time { flex-basis:39px; }
  .table-heading > :nth-child(3),.row-stage { flex-basis:49px; }
  .row-stage .stage-mark { display:none; }
  .schedule-row,.table-heading { gap:5px; }
  .schedule { padding:15px 10px; }
  .feature-meta > div { flex-basis:100px; padding-left:13px; }
}
@media(prefers-reduced-motion:reduce){ .art-plate {animation:none;} }
`
