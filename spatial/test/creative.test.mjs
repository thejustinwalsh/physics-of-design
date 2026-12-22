import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { workflow } from '../lib/workflow.js';

test('default columns can shrink on small phones while explicit requirements stay binding', () => {
  const run = workflow();
  for (const [width, column, ok] of [
    [320, undefined, true],
    [280, undefined, true],
    [320, 300, false],
  ]) {
    const { ref } = run('design_plan', {
      widths: [width, 820, 1440],
      column,
      intent: 'Fair',
      seed: 'orange',
    });
    assert.equal(!!run('design_explore', { ref }).handoff, ok);
  }
});

test('six-tool MCP selection and reconsideration use current measured failures only', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dt-creative-'));
  const c = new Client({ name: 'integration', version: '1' });
  const fixture = join(dir, 'fixture.mjs');
  writeFileSync(
    fixture,
    `export function choose({content,rejected,plan}){
 const selected=['a','b','c'].find(id=>!rejected.includes(id));
 return {handoff:{id:selected},style:{weight:600},palette:{tokens:{},checks:[],pass:true},decisions:[{stage:'composition',selected,source:'fixture',tokens:0}],evidence:{content,excluded:rejected,tested:3,viable:3-rejected.length}};
 }`,
  );
  mkdirSync(join(dir, 'first'));
  writeFileSync(join(dir, 'App.tsx'), 'revision');
  const revision = createHash('sha256').update('revision').digest('hex');
  const receipt = (bottom) =>
    writeFileSync(
      join(dir, 'first/metrics.json'),
      JSON.stringify({
        revision,
        min: 44,
        rows: [
          {
            id: 'mobile',
            height: 740,
            top: 600,
            bottom,
            crossAxisFits: true,
            reach: true,
            minTarget: 44,
            overflow: 0,
            fg: '#ffffff',
            bg: '#000000',
          },
        ],
      }),
    );
  await c.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [resolve('lib/mcp.js')],
      cwd: dir,
      env: {
        DT_SYSTEM_ONE: fixture,
        DT_BROWSER: JSON.stringify({
          sources: ['App.tsx'],
          required: ['mobile'],
        }),
      },
    }),
  );
  const run = async (name, args) => {
    const response = await c.callTool({
      name: 'design_' + name,
      arguments: args,
    });
    if (response.isError) throw Error(response.content[0].text);
    return JSON.parse(response.content[0].text);
  };
  try {
    assert.equal((await c.listTools()).tools.length, 6);
    const plan = await run('plan', {
      surface: 'screen',
      intent: 'one',
      seed: 'blue',
    });
    const content = { heading: 'Title', copy: 'Copy', action: 'Buy' };
    const a = await run('explore', { ref: plan.ref, content });
    assert.equal(a.handoff.id, 'a');
    assert.equal((await run('plan', { surface: 'screen' })).ref, a.ref);
    assert.equal(
      (await run('inspect', { ref: a.ref, section: 'decisions' }))[0].source,
      'fixture',
    );
    receipt(720);
    const good = await run('measure', { ref: a.ref, stage: 'first' });
    const retry = (ref, override = content) =>
      run('explore', { ref, content: override, reconsider: true });
    await assert.rejects(() => retry(good.ref), /measured geometry/);
    receipt(810);
    await assert.rejects(() => retry(good.ref), /Stale/);
    const failed = await run('measure', { ref: a.ref, stage: 'first' });
    await assert.rejects(
      () => retry(failed.ref, { ...content, heading: 'Changed' }),
      /matching content/,
    );
    const b = await retry(failed.ref);
    assert.equal(b.handoff.id, 'b');
    assert.equal((await run('plan', { surface: 'screen' })).ref, b.ref);
    await assert.rejects(() => run('verify', { ref: b.ref }), /Measure/);
    const again = await run('measure', { ref: b.ref, stage: 'first' });
    assert.equal((await retry(again.ref)).handoff.id, 'c');
    const changed = await run('plan', { surface: 'screen', intent: 'new' });
    assert.equal(changed.handoff, undefined);
  } finally {
    await c.close();
  }
});
