import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { join, resolve } from 'node:path';
import { mkdirSync, copyFileSync } from 'node:fs';
import { root, read, save } from './model.mjs';
import { capture } from './capture.mjs';
import { briefs } from './briefs.mjs';
const project = join(root, 'signal'),
  dir = join(project, 'followup');
mkdirSync(join(dir, 'first'), { recursive: true });
const previous = read(join(project, 'replay.json'));
copyFileSync(join(project, 'guided/final/App.tsx'), join(dir, 'App.tsx'));
const width = 360;
const receipt = async (stage) => {
  const rows = await capture(dir, briefs.signal, true);
  const r = rows.find((x) => x.w === width);
  const { revision } = read(join(dir, 'audit.json'));
  const row = {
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
  };
  mkdirSync(join(dir, stage), { recursive: true });
  save(join(dir, stage, 'metrics.json'), { revision, min: 44, rows: [row] });
  return row;
};
const before = await receipt('first');
const c = new Client({ name: 'measured-follow-up', version: '1' });
await c.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [resolve('lib/mcp.js')],
    cwd: dir,
    env: {
      DT_SYSTEM_ONE: resolve('system-one/index.mjs'),
      DT_STORE: join(project, 'store'),
      DT_BROWSER: JSON.stringify({ sources: ['App.tsx'], required: ['phone'] }),
    },
  }),
);
const call = async (name, args) => {
  const r = await c.callTool(
    { name: 'design_' + name, arguments: args },
    undefined,
    { timeout: 900000 },
  );
  if (r.isError) throw Error(r.content[0].text);
  return JSON.parse(r.content[0].text);
};
try {
  const measured = await call('measure', { ref: previous.ref, stage: 'first' });
  console.log('measured', before, measured);
  const next = await call('explore', {
    ref: measured.ref,
    content: previous.evidence.content,
    reconsider: true,
  });
  const data = read(
    join(project, 'store', next.ref.slice(3) + '.json'),
  ).selection;
  save(join(dir, 'selected.json'), {
    before,
    measured,
    next,
    decisions: data.decisions,
  });
  console.log('new path', next.decisions);
} finally {
  await c.close();
}
