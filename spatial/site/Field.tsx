import { useState, useRef, useEffect } from 'react';
import { projectFold } from '../src/layout';
import { useWidth } from '../src/react';
import { Segments } from './Controls';

const projects = [
  {
    id: 'signal',
    title: 'Signal Press',
    action: 'Reserve pass',
    detail:
      'The ticket desk kept its oversized type and acid yellow ink. Sol tightened the pass options and the space around the price.',
  },
  {
    id: 'drift',
    title: 'Quiet Atlas',
    action: 'Save field note',
    detail:
      'Trimming the margins would never recover enough space. Sol moved the note editor ahead of the landscape on small screens.',
  },
];
function Preview({
  project,
  stage,
}: {
  project: (typeof projects)[number];
  stage: 'first' | 'final';
}) {
  const block = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null);
  const scale = Math.min(1, (useWidth(block) || 360) / 360);
  const [slack, set] = useState<number>();
  const [revision, load] = useState(0);
  useEffect(() => {
    const element = frame.current;
    const doc = element?.contentDocument;
    if (!element || !doc || !revision) return;
    let disposed = false;
    const measure = () => {
      if (disposed || element.contentDocument !== doc || !element.contentWindow)
        return;
      const action = doc.querySelector('[aria-label="' + project.action + '"]');
      if (!action) return;
      const box = action.getBoundingClientRect(),
        scroll = element.contentWindow.scrollY;
      if (!box.height) return;
      const result = projectFold({
        id: project.id,
        height: element.contentWindow.innerHeight,
        top: box.top + scroll,
        bottom: box.bottom + scroll,
        crossAxisFits: box.left >= 0 && box.right <= 360,
        controls: [],
      });
      set(Math.round(result.slack));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(doc.body);
    const mutations = new MutationObserver(measure);
    mutations.observe(doc.body, { childList: true, subtree: true });
    void doc.fonts.ready.then(measure);
    return () => {
      disposed = true;
      observer.disconnect();
      mutations.disconnect();
    };
  }, [revision, project]);
  const src = './case-' + project.id + '-' + stage + '.html';
  const label = stage === 'first' ? 'First pass' : 'Revised';
  return (
    <article className="field-pane">
      <div className="field-caption">
        <strong>{label}</strong>
        <a href={src} target="_blank" rel="noopener">
          Open app ↗
        </a>
      </div>
      <div ref={block} className="field-window" style={{ height: 740 * scale }}>
        <iframe
          ref={frame}
          title={project.title + ' ' + label}
          src={src}
          loading="lazy"
          width="360"
          height="740"
          style={{ transform: 'scale(' + scale + ')' }}
          onLoad={() => load((n) => n + 1)}
        />
      </div>
      <output data-slack={slack}>
        {slack === undefined
          ? 'Measuring…'
          : Math.abs(slack) +
            'px ' +
            (slack < 0 ? 'below' : 'above') +
            ' the fold'}
      </output>
    </article>
  );
}
export function Field() {
  const [title, set] = useState(projects[0].title);
  const project = projects.find((p) => p.title === title)!;
  return (
    <section id="field">
      <div className="division">
        <span>Live React builds</span>
        <div />
        <span>360 × 740</span>
      </div>
      <div className="field-layout">
        <div className="field-copy">
          <h2>
            Keep the art.
            <br />
            <em>Reach the action.</em>
          </h2>
          <Segments
            label="Example app"
            options={projects.map((p) => p.title)}
            value={title}
            set={set}
          />
          <p>{project.detail}</p>
          <p>
            Try <strong>{project.action}</strong> in each build. The number
            under each screen comes from the live button position.
          </p>
          <details>
            <summary>How the agent used MCP</summary>
            <p>
              Sol built both versions. It checked color pairs on the first pass.
              After seeing screenshots, it called <code>design_measure</code>{' '}
              for the shortfall and <code>design_refine</code> for spacing
              options. It chose the edits. These frames run the submitted React
              code.
            </p>
            <a href="./evidence.html#direct">Read the results ↗</a>
          </details>
        </div>
        <div className="field-frames" key={project.id}>
          <Preview project={project} stage="first" />
          <Preview project={project} stage="final" />
        </div>
      </div>
    </section>
  );
}
