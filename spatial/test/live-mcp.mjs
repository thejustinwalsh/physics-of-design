import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { mkdirSync, copyFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
mkdirSync('.local', { recursive: true });
const cwd = resolve(mkdtempSync('.local/mcp-live-'));
for (const name of ['host.html', 'entry.tsx', 'browser.mjs', 'data.json'])
  copyFileSync('eval/orbit/' + name, cwd + '/' + name);
for (const name of ['geist', 'news', 'mono'])
  copyFileSync('dist/' + name + '.woff2', cwd + '/' + name + '.woff2');
copyFileSync('eval/orbit/runs/io/initial/final.tsx', cwd + '/App.tsx');
const required = ['phone', 'tablet', 'desktop'].flatMap((d) =>
  ['tonight', 'atlas', 'object', 'saved', 'session'].map((s) => d + '/' + s),
);
const client = new Client({ name: 'test', version: '1' });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [resolve('lib/mcp.js')],
    cwd,
    env: {
      DT_CAPTURE: 'browser.mjs',
      DT_BROWSER: JSON.stringify({
        sources: ['App.tsx', 'data.json'],
        required,
        search: required.filter((s) => s.endsWith('atlas')),
      }),
    },
  }),
);
try {
  const call = async (name, args) => {
    const r = await client.callTool({
      name: 'design_' + name,
      arguments: args,
    });
    assert.ok(!r.isError, r.content[0].text);
    return JSON.parse(r.content[0].text);
  };
  const plan = await call('plan', {
    intent: 'Search the sky',
    seed: '#d6ff38',
  });
  assert.equal(plan.browser,'capture');
  const layout = await call('explore', { ref: plan.ref });
  const measured = await call('measure', { ref: layout.ref, stage: 'first' });
  assert.equal(measured.tested, 15);
  const projection = await call('refine', { ref: measured.ref });
  assert.equal(projection.requiresMeasurement, true);
  const rows = await call('inspect', { ref: measured.ref, section: 'rows' });
  assert.equal(rows.length, 5);
  const verified = await call('verify', { ref: measured.ref });
  assert.equal(verified.passed, 15);
  assert.equal(verified.pass, true);
  assert.equal(
    JSON.parse(readFileSync(cwd + '/first/metrics.json')).rows.filter(
      (x) => x.search,
    ).length,
    3,
  );
  console.log(
    'MCP launched Chrome and verified 15 rows across five screens, including UI SDK search in three viewports',
  );
} finally {
  await client.close();
}
