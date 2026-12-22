import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workflow, memoryStore, tools } from '../lib/workflow.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
const brief = { intent: 'Print', seed: '#ff715c', column: 275 };
const row = {
  id: 'one',
  height: 740,
  top: 600,
  bottom: 706,
  crossAxisFits: true,
  reach: true,
  minTarget: 44,
  overflow: 0,
  fg: 'rgb(255, 255, 255)',
  bg: '#101010',
};
function fixture() {
  let m = { revision: 'v1', min: 44, rows: [{ ...row }] };
  const adapter = {
    required: ['one'],
    revision: () => m.revision,
    read: () => m,
  };
  const run = workflow(memoryStore(), adapter);
  const plan = run('design_plan', brief);
  return {
    m,
    run,
    adapter,
    plan,
    measure: () => run('design_measure', { ref: plan.ref }),
  };
}
test('layout replay invalidates only changed domains and never reuses geometry evidence', () => {
  const { run, plan, measure } = fixture();
  const layout = run('design_explore', { ref: plan.ref });
  assert.ok(layout.viable > 100);
  assert.deepEqual(layout.handoff.columns, [1, 2, 3]);
  const brand = run('design_refine', {
    ref: layout.ref,
    change: { seed: 'rose' },
  });
  assert.equal(brand.reusedLayout, true);
  assert.ok(brand.colors);
  const resized = run('design_explore', {
    ref: brand.ref,
    change: { widths: [170] },
  });
  assert.equal(resized.reusedColor, true);
  assert.equal(resized.handoff, null);
  assert.deepEqual(
    run('design_inspect', { ref: resized.ref, section: 'history' }),
    [resized.ref, brand.ref, layout.ref, plan.ref],
  );
  const ref = run('design_refine', {
    ref: measure().ref,
    change: { title: 56 },
  }).ref;
  assert.throws(() => run('design_verify', { ref }), /Measure/);
  assert.throws(() => run('design_plan', { ref: 'dt:bad', seed: 'rose' }));
  assert.throws(() =>
    run('design_measure', { ref: plan.ref, path: 'outside' }),
  );
});
test('missing, extra, duplicate, changed, blocked and unknown measurements fail closed', () => {
  for (const edit of [
    (r) => (r.minTarget = 42),
    (r) => (r.search = false),
    (r) => (r.bg = 'transparent'),
    (r) => (r.fg = r.bg),
    (r) => (r.reach = false),
    (r) => (r.overflow = 2),
    (r) => (r.crossAxisFits = false),
    (r) => (r.id = 'another'),
    (r) => (r.bottom = 800),
  ]) {
    const { m, run, measure } = fixture();
    edit(m.rows[0]);
    const r = measure();
    assert.equal(r.pass, false);
    assert.equal(run('design_verify', { ref: r.ref }).pass, false);
    assert.ok(
      run('design_inspect', { ref: r.ref, section: 'failures' }).length,
    );
  }
  const { m, measure, run, adapter } = fixture();
  const result = measure();
  assert.equal(result.pass, true);
  m.rows[0].top++;
  assert.throws(() => run('design_verify', { ref: result.ref }), /Stale/);
  m.rows.push({ ...row });
  assert.throws(measure);
  adapter.revision = () => 'other';
  assert.throws(measure, /Stale/);
});
test('weighted adjustment returns an actionable delta, never a renderer pass', () => {
  const { run, m, measure } = fixture();
  m.rows[0].bottom = 770;
  const r = measure();
  const fixed = run('design_refine', {
    ref: r.ref,
    cases: [
      {
        id: 'one',
        controls: [{ id: 'hero', current: 120, min: 80, influence: 1 }],
      },
    ],
  });
  assert.equal(fixed.pass, false);
  assert.deepEqual(fixed.proposals[0].values, [{ id: 'hero', value: 90 }]);
  assert.equal(
    run('design_inspect', { ref: r.ref, section: 'drawing' })[0].slack,
    -30,
  );
});
test('real stdio discovery, immutable persistent refs, failure isolation and changed source', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dt-mcp-'));
  const revision = createHash('sha256').update('x').digest('hex');
  await mkdir(join(dir, 'final'));
  await writeFile(join(dir, 'file'), 'x');
  await writeFile(
    join(dir, 'final/metrics.json'),
    JSON.stringify({ revision, min: 44, rows: [row] }),
  );
  const session = async (persist, task) => {
    const client = new Client({ name: 'test', version: '1' });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [resolve('lib/mcp.js')],
        cwd: dir,
        env: {
          DT_BROWSER: JSON.stringify({ required: ['one'], sources: ['file'] }),
          ...(persist ? { DT_STORE: '.state' } : {}),
        },
      }),
    );
    try {
      const list = await client.listTools();
      assert.deepEqual(
        list.tools.map((t) => t.name),
        Object.keys(tools),
      );
      const guide = await client.readResource({ uri: 'design://guide' });
      assert.match(guide.contents[0].text, /design_plan/);
      await task(async (name, args, error = false) => {
        if (name === 'drawing') {
          const image = await client.readResource({
            uri: 'design://drawing/' + args.ref.slice(3) + '/0',
          });
          assert.match(
            Buffer.from(image.contents[0].blob, 'base64').toString(),
            /Slack 34.0/,
          );
          return;
        }
        const r = await client.callTool({
          name: 'design_' + name,
          arguments: args,
        });
        assert.equal(!!r.isError, error);
        assert.equal(r.structuredContent, undefined);
        assert.equal(r.content.length, 1);
        return error ? r.content[0].text : JSON.parse(r.content[0].text);
      });
    } finally {
      await client.close();
    }
  };
  try {
    let ref;
    await session(true, async (call) => {
      const p = await call('plan', { ...brief, surface: 'atlas' });
      assert.equal(p.browser, 'receipts');
      const l = await call('explore', { ref: p.ref });
      ref = (await call('measure', { ref: l.ref })).ref;
    });
    await session(false, async (call) =>
      assert.match(await call('verify', { ref }, true), /Unknown/),
    );
    await session(true, async (call) => {
      assert.equal((await call('verify', { ref })).pass, true);
      await call('drawing', { ref });
      const reopened = await call('plan', { surface: 'atlas' });
      assert.equal(reopened.reusedLayout, true);
      assert.match(
        await call('verify', { ref: reopened.ref }, true),
        /Measure/,
      );
      await writeFile(join(dir, 'file'), 'y');
      assert.match(await call('verify', { ref }, true), /Stale/);
      await call('inspect', { ref: '../../file', section: 'rows' }, true);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('long brief text has a separate bound from case identifiers', () => {
  const run = workflow();
  assert.ok(
    run('design_plan', { ...brief, intent: 'Make this tactile. '.repeat(20) })
      .ref,
  );
  assert.throws(() =>
    run('design_plan', { ...brief, intent: 'x'.repeat(1201) }),
  );
});
