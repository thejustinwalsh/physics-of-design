// Post-study signal adapter. Deliberately separate from the frozen comparison.
import { root, read, save } from './model.mjs';
import { capture } from './capture.mjs';
import { briefs } from './briefs.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
const project = join(root, 'signal'),
  dir = join(project, 'followup');
const { measured, next, decisions } = read(join(dir, 'selected.json'));
if (decisions.find((d) => d.stage === 'composition').selected !== 'diptych')
  throw Error('This case study only maps the selected diptych.');
const source = readFileSync(join(project, 'guided/final/App.tsx'), 'utf8');
const client = new Client({ name: 'apply', version: '1' });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [resolve('lib/mcp.js')],
    cwd: dir,
    env: {
      DT_STORE: join(project, 'store'),
      DT_BROWSER: JSON.stringify({ sources: ['App.tsx'], required: ['phone'] }),
    },
  }),
);
const call = async (name, args) => {
  const r = await client.callTool({ name: 'design_' + name, arguments: args });
  if (r.isError) throw Error(r.content[0].text);
  return JSON.parse(r.content[0].text);
};
try {
  writeFileSync(join(dir, 'App.tsx'), source);
  const controls = [
    ['before', 19, 8],
    ['after', 17, 8],
    ['caption', 14, 6],
    ['event', 22, 10],
    ['booking', 16, 8],
  ].map(([id, current, min]) => ({ id, current, min, influence: 1 }));
  const refinement = await call('refine', {
    ref: measured.ref,
    cases: [{ id: 'phone', controls }],
  });
  const proposal = refinement.proposals[0];
  if (proposal.geometry !== 'adjust') throw Error('Unexpected projection');
  const values = Object.fromEntries(
    proposal.values.map((o) => [o.id, Math.floor(o.value)]),
  );
  const css = `
 @media (max-width:600px) {
  .heading-row {padding-block:${values.before}px ${values.after}px}
  .poster-caption {padding-block:${values.caption / 2}px}
  .event-line {padding-block:${values.event / 2}px}
  .booking {padding-top:${values.booking}px}
 }
 @media(min-width:800px){
  .shell{display:flex; flex-wrap:wrap; align-items:flex-start;column-gap:${next.handoff.gap}px}
  .shell>header,.shell>.details,.shell>footer{flex:0 0 100%}
  .poster{width:47%;order:2;align-self:stretch;display:flex;flex-direction:column;justify-content:center;position:relative}
  .poster .art-mobile{display:block}
  .poster .art-wide{display:none}
  .poster-caption{position:absolute;inset:auto 0 0}
  .task{order:1;flex:1;min-width:0}
  .task .booking{display:flex;flex-direction:column;align-items:stretch;gap:14px;padding-block:14px}
  .booking-intro{display:block}
  .details,footer{order:3}
  .event-line .mono{display:none}
 }`;
  const adapted = source
    .replace(
      '<div className="event-line">',
      '<div className="task"><div className="event-line">',
    )
    .replace(
      '<section className="details"',
      '</div><section className="details"',
    )
    .replace(/ +`\}<\/style>/, css + '`}</style>');
  writeFileSync(join(dir, 'App.tsx'), adapted);
  const rows = await capture(dir, briefs.signal, true);
  const r = rows.find((x) => x.w === 360);
  const { revision } = read(join(dir, 'audit.json'));
  mkdirSync(join(dir, 'final'), { recursive: true });
  save(join(dir, 'final/metrics.json'), {
    revision,
    min: 44,
    rows: [
      {
        id: 'phone',
        height: r.h,
        top: r.top,
        bottom: r.bottom,
        reach: r.works,
        minTarget: r.initial.minTarget,
        crossAxisFits: !r.initial.overflow,
        overflow: r.initial.overflow,
        bg: r.applied.background,
        fg: r.applied.ink,
      },
    ],
  });
  const receipt = await call('measure', { ref: next.ref, stage: 'final' });
  const verified = await call('verify', { ref: receipt.ref });
  save(join(dir, 'verified.json'), {
    refinement,
    values,
    receipt,
    verified,
    rows,
  });
  console.log(
    verified,
    rows.map((r) => [r.w, r.bottom, r.pass]),
  );
  if (!verified.pass || rows.some((r) => !r.pass))
    throw Error('Followup failed');
} finally {
  await client.close();
}
