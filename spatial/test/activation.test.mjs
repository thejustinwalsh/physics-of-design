import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workflow } from '../lib/workflow.js';
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  mkdirSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
const first = {
  surface: 'ticket-page',
  intent: 'Museum tickets',
  seed: 'warm red',
};
const project = () => mkdtempSync(join(tmpdir(), 'dt-project-'));
test('a named revision returns its handoff and invalidates only the changed domains', () => {
  const run = workflow();
  const p = run('design_plan', first);
  const l = run('design_explore', { ref: p.ref });
  const again = run('design_plan', { surface: first.surface });
  assert.equal(again.ref, l.ref);
  assert.equal(again.resumed, true);
  assert.deepEqual(again.handoff, l.handoff);
  const recolor = run('design_plan', {
    surface: first.surface,
    seed: 'violet',
  });
  assert.ok(recolor.colors);
  assert.equal(recolor.reusedLayout, true);
  assert.deepEqual(recolor.handoff, l.handoff);
  const larger = run('design_plan', { surface: first.surface, min: 52 });
  assert.equal(larger.handoff, undefined);
  assert.equal(larger.reusedColor, true);
  assert.ok(run('design_explore', { ref: larger.ref }).tested > 0);
  assert.throws(
    () => run('design_plan', { surface: 'checkout' }),
    /New surface/,
  );
  assert.throws(() => run('design_plan', { surface: '../../ticket' }));
  assert.throws(() =>
    run('design_plan', { ref: l.ref, surface: first.surface }),
  );
  assert.throws(() => run('design_verify', { ref: again.ref }), /Measure/);
  const fresh = run('design_plan', { ...first, fresh: true });
  assert.equal(fresh.resumed, undefined);
  assert.equal(fresh.ref, p.ref);
});
test('real stdio reopens decisions after restart, without replaying browser evidence or leaking across projects', async () => {
  const cwd = project();
  const session = async (dir, env, fn) => {
    const c = new Client({ name: 'activation', version: '1' });
    await c.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [resolve('lib/mcp.js')],
        cwd: dir,
        env,
      }),
    );
    try {
      const list = await c.listTools();
      assert.equal(list.tools.length, 6);
      await fn(async (name, args, error = false) => {
        const r = await c.callTool({ name: 'design_' + name, arguments: args });
        assert.equal(Boolean(r.isError), error, r.content[0].text);
        return error ? r.content[0].text : JSON.parse(r.content[0].text);
      });
    } finally {
      await c.close();
    }
  };
  let layout;
  await session(cwd, {}, async (call) => {
    assert.equal(existsSync(join(cwd, '.design-theory')), false);
    const p = await call('plan', first);
    assert.equal(p.browser, 'external');
    layout = await call('explore', { ref: p.ref });
    assert.match(await call('measure', { ref: p.ref }, true), /adapter/);
  });
  assert.equal(
    readFileSync(join(cwd, '.design-theory/.gitignore'), 'utf8'),
    '*\n',
  );
  await session(cwd, {}, async (call) => {
    const r = await call('plan', { surface: first.surface, seed: 'violet' });
    assert.deepEqual(r.handoff, layout.handoff);
    assert.equal(r.reusedLayout, true);
  });
  for (const [dir, env] of [
    [project(), {}],
    [cwd, { DT_STORE: ':memory:' }],
  ])
    await session(dir, env, async (call) =>
      assert.match(
        await call('plan', { surface: first.surface }, true),
        /New surface/,
      ),
    );
});
test('setup refuses an unrelated working directory', () => {
  const cwd = project();
  const cli = resolve('lib/cli.js');
  mkdirSync(join(cwd, 'lib'));
  writeFileSync(join(cwd, 'lib/mcp.js'), '');
  mkdirSync(join(cwd, '.codex'));
  writeFileSync(
    join(cwd, '.codex/config.toml'),
    '[mcp_servers.design-theory]\ncommand="existing"\n',
  );
  const run = () =>
    execFileSync(process.execPath, [cli, 'init'], { cwd, stdio: 'pipe' });
  assert.throws(run, /containing the installed package/);
  assert.equal(existsSync(join(cwd, 'AGENTS.md')), false);
});
