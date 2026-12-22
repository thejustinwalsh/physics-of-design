import { root, ask, read, save } from './model.mjs';
import { briefs, prompt } from '../forge/briefs.mjs';
import { capture } from '../forge/capture.mjs';
import { join, resolve } from 'node:path';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const [id, arm] = process.argv.slice(3);
const b = briefs[id];
if (!b || !['bare', 'guided'].includes(arm))
  throw Error('expected brief and arm');
const base = join(root, id, arm);
const first = join(base, 'first');
mkdirSync(base, { recursive: true });
const env = { DT_FIT: resolve('fit-host.mjs'), DT_STORE: join(base, 'store') };
const names = ['phone', 'tablet', 'desktop'];
const toml = (value) => JSON.stringify(value);
const config = () =>
  '{command=' +
  toml(process.execPath) +
  ',args=[' +
  toml(resolve('lib/mcp.js')) +
  '],cwd=' +
  toml(base) +
  ',env={' +
  Object.entries(env)
    .map(([k, v]) => k + '=' + toml(v))
    .join(',') +
  '},required=true}';
for (const stage of ['first', 'final']) {
  const dir = join(base, stage);
  const revision = stage === 'final';
  let task = prompt(b);
  const images = [];
  if (revision) {
    const { revision: hash, rows } = read(join(first, 'audit.json'));
    const publicRows = rows.slice(0, 3);
    const observe = publicRows
      .filter((r) => Number.isFinite(r.top) && Number.isFinite(r.bottom))
      .map((r, i) => ({
        id: names[publicRows.indexOf(r)],
        height: r.h,
        top: r.top,
        bottom: r.bottom,
        crossAxisFits: !r.initial.overflow,
        reach: r.works,
        minTarget: r.initial.minTarget,
        overflow: r.initial.overflow,
        fg: r.applied?.ink ?? undefined,
        bg: r.applied?.background ?? undefined,
      }));
    save(join(first, 'metrics.json'), {
      revision: hash,
      min: 44,
      rows: observe,
    });
    env.DT_BROWSER = JSON.stringify({
      sources: ['first/App.tsx'],
      required: names,
    });
    task +=
      '\nReview your first implementation against these three screenshots and checks. Improve craft, hierarchy, responsive fit and usability. Preserve working behavior. Return the complete revised file only.\n' +
      JSON.stringify(publicRows) +
      '\n' +
      readFileSync(join(first, 'App.tsx'), 'utf8');
    images.push(...[360, 820, 1440].map((w) => join(first, w + '.png')));
  }
  if (arm === 'guided') {
    task = task.replace(
      'No environment access, tools, files or network.',
      'No environment access, files or network. Use only Design Theory MCP. You own art direction. Start design_plan with surface ' +
        id +
        (revision
          ? ' to restore your decisions. Call design_measure at stage first and use design_refine on deficits (case ids phone, tablet, desktop).'
          : ' and your own intent, seed, density and desired dimensions. Use design_explore for calculated options. Use useful values freely.') +
        ' Keep tool calls concise.',
    );
  }
  if (!existsSync(join(dir, 'App.tsx'))) {
    const code = await ask(
      dir,
      task,
      images,
      'gpt-6.1-sol',
      arm === 'guided' ? config() : null,
    );
    writeFileSync(join(dir, 'App.tsx'), code);
  }
  if (!existsSync(join(dir, 'audit.json'))) {
    await capture(dir, b);
    await capture(dir, b, true);
  }
  console.log(
    id,
    arm,
    stage,
    read(join(dir, 'usage.json')).lessCache,
    read(join(dir, 'tools.json')).map((t) => t.tool),
  );
}
