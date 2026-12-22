// Reuses the frozen ORBIT memory submission’s illustrations and timeline.
import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { useArrangement } from '@design-theory/spatial/react';
import standard from '../../eval/orbit/revision.json';

type Target = {
  id: string;
  name: string;
  window: string;
  altitude: number;
  kind: string;
  mag: number;
};
type Screen = 'tonight' | 'atlas' | 'object' | 'saved' | 'session';
const navigation: { id: Screen; label: string; icon: string }[] = [
  { id: 'tonight', label: 'Tonight', icon: 'sun' },
  { id: 'atlas', label: 'Atlas', icon: 'grid' },
  { id: 'object', label: 'Object', icon: 'cross' },
  { id: 'saved', label: 'Saved', icon: 'bookmark' },
  { id: 'session', label: 'Session', icon: 'clock' },
];

function Icon({ name }: { name: string }) {
  const symbols: Record<string, React.ReactNode> = {
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l4 4m8 8 4 4M4 20l4-4m8-8 4-4" />
      </>
    ),
    grid: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3v18M6 6l12 12M18 6L6 18" />
      </>
    ),
    cross: (
      <>
        <circle cx="12" cy="12" r="6" />
        <path d="M12 1v5m0 12v5M1 12h5m12 0h5" />
      </>
    ),
    bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    arrow: <path d="M3 12h17m-7-7 7 7-7 7" />,
    check: <path d="m4 12 5 5L20 6" />,
  };
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {symbols[name]}
    </svg>
  );
}

function SkyArt({
  object,
  compact = false,
}: {
  object: Target;
  compact?: boolean;
}) {
  const { name, id, kind, altitude, mag } = object;
  const offset = [...(id + name)].reduce((s, c) => s + c.charCodeAt(0), 0);
  const random = (n: number) => {
    const v = Math.sin(n * 112.789 + offset) * 43758.5453;
    return v - Math.floor(v);
  };
  const stars = Array.from({ length: 86 }, (_, i) => ({
    x: 25 + 550 * random(i + 2),
    y: 20 + 360 * random(i + 108),
    r: random(i + 210) * 1.6 + 0.3,
    opacity: 0.2 + random(i + 310) * 0.55,
  }));
  const center = { x: 300, y: 205 };
  const mark = {
    x: 300 + 135 * Math.cos((altitude * Math.PI) / 180),
    y: 205 - 135 * Math.sin((altitude * Math.PI) / 180),
  };
  const orientation = kind === 'Galaxy' ? -28 : 12;
  return (
    <div
      className={`sky-art ${compact ? 'compact' : ''}`}
      aria-label={`Illustration of ${name}, altitude ${altitude} degrees`}
      role="img"
    >
      <span className="art-label">
        FIELD PLOT <span> / </span> {kind.toUpperCase()}
      </span>
      <span className="art-index">ALT {altitude}°</span>
      <svg
        viewBox="0 0 600 410"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#ff715c" stopOpacity=".17" />
            <stop offset="1" stopColor="#ff715c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="core">
            <stop offset="0" stopColor="#fff0eb" />
            <stop offset=".2" stopColor="#ff715c" stopOpacity=".9" />
            <stop offset="1" stopColor="#ff715c" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="grain"
            width="37"
            height="37"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0H37V37"
              stroke="#c6b0a9"
              strokeOpacity=".12"
              strokeWidth=".7"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="600" height="410" fill="url(#grain)" />
        <circle cx="300" cy="205" r="178" fill="url(#halo)" />
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            opacity={s.opacity}
            fill={i % 7 === 0 ? '#ff715c' : '#eadbd7'}
          />
        ))}
        {[47, 91, 135, 177].map((r, i) => (
          <circle
            key={r}
            cx="300"
            cy="205"
            r={r}
            fill="none"
            stroke="#d9b3aa"
            strokeOpacity={i === 2 ? 0.45 : 0.2}
            strokeDasharray={i === 2 ? '3 5' : undefined}
          />
        ))}
        <path
          d="M55 205H545M300 15V395M173 78L427 332M173 332L427 78"
          stroke="#b79b94"
          strokeOpacity=".28"
          strokeWidth=".75"
        />
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i * Math.PI) / 24,
            r = i % 4 === 0 ? 165 : 172;
          return (
            <path
              key={i}
              d={`M${300 + r * Math.cos(a)} ${205 + r * Math.sin(a)} L${300 + 177 * Math.cos(a)} ${205 + 177 * Math.sin(a)}`}
              stroke="#c6a39b"
              opacity=".5"
            />
          );
        })}
        <path
          d={`M${center.x + 135} ${center.y} A135 135 0 0 0 ${mark.x} ${mark.y}`}
          fill="none"
          stroke="#ff715c"
          strokeWidth="2"
          className="orbit-sweep"
        />
        <path
          d={`M300 205L${mark.x} ${mark.y}`}
          stroke="#ff715c"
          strokeOpacity=".75"
          strokeDasharray="4 6"
        />
        <rect
          x={mark.x - 5}
          y={mark.y - 5}
          width="10"
          height="10"
          transform={`rotate(45 ${mark.x} ${mark.y})`}
          stroke="#ff715c"
          fill="#201716"
        />
        {kind === 'Galaxy' ? (
          <g transform={`translate(300 205) rotate(${orientation})`}>
            <ellipse rx="110" ry="47" fill="url(#halo)" opacity=".8" />
            {[1, 0.87, 0.7, 0.55, 0.4, 0.25].map((v, i) => (
              <ellipse
                key={i}
                rx={110 * v}
                ry={36 * v}
                fill="none"
                stroke="#ff715c"
                strokeWidth=".7"
                opacity={0.15 + i * 0.08}
                strokeDasharray={i % 2 === 0 ? '2 5' : undefined}
              />
            ))}
            {Array.from({ length: 140 }, (_, i) => {
              const a = random(i + 510) * Math.PI * 2;
              const r = Math.sqrt(random(i + 810));
              return (
                <circle
                  key={i}
                  cx={Math.cos(a) * r * 110}
                  cy={Math.sin(a) * r * 36}
                  r={0.4 + random(i + 910) * 1.05}
                  fill={i % 5 === 0 ? '#fff0eb' : '#c67e6c'}
                  opacity={0.2 + random(i + 1010) * 0.75}
                />
              );
            })}
            <ellipse rx="52" ry="21" fill="url(#core)" />
          </g>
        ) : kind === 'Planet' ? (
          <g transform="translate(300 205) rotate(-20)">
            <circle r="43" fill="#bd6857" stroke="#ff715c" />
            <path
              d="M-35-25H35M-43-5H43M-40 14H40M-22 35H22"
              stroke="#39221c"
              strokeOpacity=".5"
              strokeWidth="5"
            />
            {[66, 76, 89, 101].map((r) => (
              <ellipse
                key={r}
                rx={r}
                ry={r * 0.25}
                stroke="#ff715c"
                fill="none"
                opacity=".8"
              />
            ))}
          </g>
        ) : (
          <g transform="translate(300 205)">
            {Array.from({ length: kind === 'Cluster' ? 27 : 110 }, (_, i) => {
              const a = random(i + 1300) * Math.PI * 2,
                r = Math.sqrt(random(i + 1420)),
                x = Math.cos(a) * r * 96,
                y = Math.sin(a) * r * 75;
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r={
                      kind === 'Cluster'
                        ? 6 + random(i + 1520) * 13
                        : 8 + random(i + 1520) * 20
                    }
                    fill="url(#core)"
                    opacity={kind === 'Cluster' ? 0.9 : 0.18}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={kind === 'Cluster' ? 1.5 : 1}
                    fill="#ffddd4"
                    opacity=".8"
                  />
                </g>
              );
            })}
          </g>
        )}
        <path d="M280 205h40M300 185v40" stroke="#fff0eb" strokeWidth=".8" />
        <text
          x="300"
          y="18"
          textAnchor="middle"
          fill="#ccb4ae"
          fontFamily="Mono,monospace"
          fontSize="10"
        >
          ZENITH
        </text>
        <text
          x="443"
          y="197"
          fill="#ccb4ae"
          fontFamily="Mono,monospace"
          fontSize="9"
        >
          0° HORIZON
        </text>
        <path
          d="M93 62H53V102M507 62h40v40M53 308v40h40M547 308v40h-40"
          stroke="#a5877e"
          strokeWidth="1"
          fill="none"
        />
      </svg>
      <span className="art-caption">APPARENT MAG. {mag.toFixed(1)}</span>
      <span className="art-scale">
        <i></i> ALTITUDE ARC
      </span>
    </div>
  );
}

function Primary({
  children,
  onClick,
  pressed,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className="primary"
      data-action
      data-testid="primary"
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
      <Icon name={pressed ? 'check' : 'arrow'} />
    </button>
  );
}

function TargetList({
  items,
  onPick,
  empty,
}: {
  items: Target[];
  onPick: (id: string) => void;
  empty: string;
}) {
  return (
    <div className="target-list">
      {items.length === 0 ? (
        <p className="empty-message">{empty}</p>
      ) : (
        items.map((item, i) => (
          <button
            key={item.id}
            data-testid={`pick-${item.id}`}
            className="target-row"
            onClick={() => onPick(item.id)}
          >
            <span className="row-num">{String(i + 1).padStart(2, '0')}</span>
            <span className="row-title">
              {item.name}
              <small>
                {item.kind} / MAG {item.mag.toFixed(1)}
              </small>
            </span>
            <span className="row-window">{item.window}</span>
            <Icon name="arrow" />
          </button>
        ))
      )}
    </div>
  );
}

function SessionTimeline({ items, time }: { items: Target[]; time: string }) {
  const position = (value: string) => {
    const [hours, minutes] = value.split(':').map(Number);
    return (((hours + minutes / 60 + 12) % 24) / 24) * 100;
  };
  const marker = position(time);
  return (
    <div
      className="timeline"
      aria-label="Visibility windows on a local time axis"
    >
      <div className="timeline-axis">
        <span>12:00</span>
        <span>18:00</span>
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
      </div>
      <div className="timeline-track">
        <i
          className="timeline-marker"
          style={{ left: `${Number.isFinite(marker) ? marker : 0}%` }}
        />
        {items.length ? (
          items.map((item) => {
            const [start, end] = item.window
              .split(/[–—-]/)
              .map((t) => position(t.trim()));
            if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
            return (
              <div
                className="timeline-row"
                key={item.id}
                aria-label={`${item.name}: ${item.window}`}
              >
                {end >= start ? (
                  <i style={{ left: `${start}%`, width: `${end - start}%` }} />
                ) : (
                  <>
                    <i style={{ left: `${start}%`, right: 0 }} />
                    <i style={{ left: 0, width: `${end}%` }} />
                  </>
                )}
              </div>
            );
          })
        ) : (
          <div className="timeline-row timeline-empty" />
        )}
      </div>
      <div className="timeline-legend">
        <span>
          <i /> START TIME
        </span>
        <span>
          <b /> VISIBILITY WINDOW
        </span>
      </div>
    </div>
  );
}

function Stats({ object }: { object: Target }) {
  return (
    <dl className="stats">
      <div>
        <dt>OBSERVE</dt>
        <dd>{object.window}</dd>
      </div>
      <div>
        <dt>ALTITUDE</dt>
        <dd>{object.altitude}°</dd>
      </div>
      <div>
        <dt>MAG.</dt>
        <dd>{object.mag.toFixed(1)}</dd>
      </div>
    </dl>
  );
}

function NightSignal({ objects, brand }: { objects: Target[]; brand: string }) {
  const [screen, setScreen] = useState<Screen>('tonight');
  const [selected, setSelected] = useState(objects[0]);
  const [q, setQ] = useState('');
  const [saved, setSaved] = useState<Target[]>([]);
  const [time, setTime] = useState('21:30');
  const [confirmed, confirm] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const active = screen === 'tonight' ? objects[0] : selected;
  const included = saved.includes(active);
  const matches = objects.filter((o) =>
    o.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const names = {
    tonight: 'Tonight',
    atlas: 'Sky atlas',
    object: 'Target',
    saved: 'Saved',
    session: 'Session',
  };
  const heading =
    screen === 'object' || screen === 'tonight' ? active.name : names[screen];
  useArrangement(
    ref,
    JSON.stringify([
      screen,
      heading,
      saved.length,
      !!matches.length,
      !!time,
      confirmed,
    ]),
    ['panorama', 'field', 'compact'],
    48,
  );
  const focusHeading = useRef(false);
  React.useLayoutEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    ref.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [screen]);
  function go(s: Screen) {
    focusHeading.current = screen !== s;
    setScreen(s);
    window.scrollTo(0, 0);
  }
  function pick(id: string) {
    setSelected(objects.find((o) => o.id === id)!);
    go('object');
  }
  const targets = (items: Target[], empty: string) => (
    <TargetList items={items} onPick={pick} empty={empty} />
  );
  return (
    <div ref={ref} className="orbit-app">
      <header className="masthead" data-measure>
        <div className="brand">
          <span className="brand-symbol">
            <i />
          </span>
          {brand}
        </div>
        <span className="club-tag">OBSERVING CLUB</span>
      </header>
      <main className={'screen ' + screen} data-testid={'screen-' + screen}>
        <section className="brief" data-measure>
          <div className="eyebrow">
            {screen === 'tonight'
              ? 'Tonight · Featured galaxy'
              : screen === 'object'
                ? active.kind + ' · Field notes'
                : 'Night log · 0' +
                  (navigation.findIndex((n) => n.id === screen) + 1)}
          </div>
          <h1 data-testid="title" tabIndex={-1}>
            {heading}
          </h1>
          {(screen === 'tonight' || screen === 'object') && (
            <>
              <Stats object={active} />
              {screen === 'tonight' ? (
                <Primary onClick={() => go('atlas')}>Explore sky atlas</Primary>
              ) : (
                <Primary
                  pressed={included}
                  onClick={() =>
                    setSaved(
                      included
                        ? saved.filter((o) => o !== active)
                        : [...saved, active],
                    )
                  }
                >
                  {included ? 'Remove target' : 'Save target'}
                </Primary>
              )}
            </>
          )}
          {screen === 'atlas' && (
            <>
              <label htmlFor="lookup">Find a target</label>
              <input
                type="search"
                id="lookup"
                aria-label="Search sky"
                placeholder="Search sky"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <Primary
                disabled={!matches.length}
                onClick={() => pick(matches[0].id)}
              >
                View first target
              </Primary>
              <small aria-live="polite">{matches.length} matches</small>
            </>
          )}
          {screen === 'saved' && (
            <>
              <p>
                {saved.length} {saved.length === 1 ? 'target' : 'targets'} on
                your list
              </p>
              <Primary onClick={() => go('session')}>Plan session</Primary>
            </>
          )}
          {screen === 'session' && (
            <>
              <label htmlFor="time">Local start time</label>
              <input
                id="time"
                data-testid="time"
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  confirm('');
                }}
              />
              <Primary disabled={!time} onClick={() => confirm(time)}>
                Confirm session
              </Primary>
              {confirmed && (
                <p role="status" data-testid="confirmed">
                  Session set for {confirmed}
                </p>
              )}
            </>
          )}
        </section>
        <section className="detail">
          {(screen === 'tonight' || screen === 'object') && (
            <SkyArt object={active} />
          )}
          {screen === 'atlas' &&
            targets(matches, 'No matches. Try another name.')}
          {screen === 'saved' &&
            targets(saved, 'Find an object in the atlas and save it here.')}
          {screen === 'session' && (
            <>
              <SessionTimeline items={saved} time={time} />
              {targets(saved, 'Save targets to add their viewing windows.')}
            </>
          )}
        </section>
      </main>
      <nav aria-label="Screens" data-bottom-bar>
        {navigation.map((item) => (
          <button
            key={item.id}
            data-testid={'nav-' + item.id}
            onClick={() => go(item.id)}
            aria-current={screen === item.id ? 'page' : undefined}
          >
            <Icon name={item.icon} />
            {names[item.id]}
          </button>
        ))}
      </nav>
    </div>
  );
}
const params = new URLSearchParams(location.search);
const data = structuredClone(standard);
if (params.has('long')) {
  data.objects[0].name =
    'Andromeda and the Great Star Cloud through the Northern Spiral Arm';
  data.objects[1].name =
    'Orion Nebula and the Trapezium Cluster in the Winter Triangle';
}
const root = createRoot(document.querySelector('#app')!);
root.render(<NightSignal {...data} />);
if (params.has('test'))
  Object.assign(window, { dispose: () => root.unmount() });
