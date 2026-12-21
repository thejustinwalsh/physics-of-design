// Real client discovery and stdio replay. No model completion is implied by prompt rendering.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  mkdtempSync,
  realpathSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
export async function activation(cwd) {
  const node = (...args) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        ['node_modules/@design-theory/spatial/lib/cli.js', ...args],
        { cwd, encoding: 'utf8', stdio: 'pipe' },
      ),
    );
  const file = (p) => join(cwd, p);
  mkdirSync(file('.codex'));
  writeFileSync(
    file('.codex/config.toml'),
    '[mcp_servers.design-theory]\ncommand="existing"\n',
  );
  assert.throws(() => node('init'), /configuration differs/);
  assert.equal(existsSync(file('AGENTS.md')), false);
  writeFileSync(file('.codex/config.toml'), '# existing preferences\n');
  writeFileSync(file('AGENTS.md'), 'Keep the brand.\n');
  assert.throws(() => node('doctor'));
  assert.equal(node('init').updated.length, 3);
  assert.equal(node('init').updated.length, 0);
  assert.equal(node('doctor').ready, true);
  assert.match(readFileSync(file('AGENTS.md'), 'utf8'), /^Keep the brand/);
  assert.match(
    readFileSync(file('.codex/config.toml'), 'utf8'),
    /^# existing preferences/,
  );
  const home = mkdtempSync(join(tmpdir(), 'dt-home-'));
  const env = { ...process.env, CODEX_HOME: home };
  execFileSync('git', ['init', '-q'], { cwd });
  writeFileSync(
    join(home, 'config.toml'),
    '[projects.' +
      JSON.stringify(realpathSync(cwd)) +
      ']\ntrust_level="trusted"\n',
  );
  mkdirSync(file('src'));
  const hasCodex = spawnSync('codex', ['--version'], { env }).status === 0;
  const brief = readFileSync('eval/ACTIVATION.md', 'utf8');
  const requests = brief
    .split('\n')
    .filter((line) => /^(Positive prompt|Revision|Control):/.test(line))
    .map((line) => line.split(': ')[1]);
  assert.equal(requests.length, 3);
  let layout;
  for (const [i, request] of requests.entries()) {
    const folder = i === 0 ? cwd : file('src');
    const codex = (...args) =>
      execFileSync('codex', args, {
        cwd: folder,
        env,
        encoding: 'utf8',
        stdio: 'pipe',
        timeout: 30000,
      });
    let transport;
    if (hasCodex) {
      const conf = JSON.parse(codex('mcp', 'get', 'design-theory', '--json'));
      assert.ok(conf.enabled);
      transport = conf.transport;
      const input = codex('debug', 'prompt-input', request);
      assert.ok(input.includes(request));
      assert.match(input, /Start with design_plan before editing/);
      assert.match(input, /Skip unrelated tasks/);
      assert.match(input, /Use when building, styling, redesigning/);
      console.log('Codex prompt context includes route and skill:', request);
    } else {
      const str = readFileSync(file('.codex/config.toml'), 'utf8');
      transport = {
        command: 'node',
        args: JSON.parse(str.match(/^args = (.+)$/m)[1]),
      };
      console.log(
        'Codex discovery untested, replaying configured command only.',
      );
    }
    if (i === 2) continue;
    const c = new Client({ name: 'installed-project', version: '1' });
    await c.connect(
      new StdioClientTransport({
        command: transport.command,
        args: transport.args,
        cwd: folder,
      }),
    );
    try {
      const call = async (name, args) => {
        const r = await c.callTool({ name, arguments: args });
        assert.ok(!r.isError, r.content[0].text);
        return JSON.parse(r.content[0].text);
      };
      const surface = 'ticket-page';
      if (i === 0) {
        const plan = await call('design_plan', {
          surface,
          intent: request,
          seed: 'warm red',
        });
        layout = await call('design_explore', { ref: plan.ref });
        assert.ok(layout.handoff);
      } else {
        const revision = await call('design_plan', { surface, seed: 'violet' });
        assert.equal(revision.resumed, true);
        assert.deepEqual(revision.handoff, layout.handoff);
        assert.ok(revision.reusedLayout && revision.colors);
        assert.equal(existsSync(file('src/.design-theory')), false);
        console.log(
          'Nested project MCP resumed, handoff reused',
          layout.tested,
          'original candidates',
        );
      }
    } finally {
      await c.close();
    }
  }
  if (hasCodex) await hostCheck(realpathSync(file('src')), env, layout.handoff);
}

// Exercise Codex's actual MCP connection in an ephemeral, model-free thread.
// No turn is submitted. Tool selection below is scripted.
async function hostCheck(cwd, env, handoff) {
  const { spawn } = await import('node:child_process');
  const { createInterface } = await import('node:readline');
  const proc = spawn('codex', ['app-server'], {
    cwd,
    env,
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  const lines = createInterface({ input: proc.stdout })[Symbol.asyncIterator]();
  const timeout = setTimeout(() => proc.kill(), 25000);
  let id = 0;
  async function rpc(method, params) {
    proc.stdin.write(JSON.stringify({ id: ++id, method, params }) + '\n');
    while (true) {
      const next = await lines.next();
      if (next.done) throw Error('Codex closed during ' + method);
      const r = JSON.parse(next.value);
      if (r.id !== id) continue;
      assert.ok(!r.error, r.error?.message);
      return r.result;
    }
  }
  try {
    await rpc('initialize', {
      clientInfo: { name: 'design-theory-test', version: '1' },
      capabilities: { experimentalApi: true },
    });
    proc.stdin.write('{"method":"initialized","params":{}}\n');
    const threadId = (await rpc('thread/start', { cwd, ephemeral: true }))
      .thread.id;
    const server = 'design-theory';
    const inventory = await rpc('mcpServerStatus/list', {
      threadId,
      serverName: server,
    });
    const entry = inventory.data.find((s) => s.name === server);
    assert.equal(entry?.runtimeStatus, 'connected');
    assert.equal(Object.keys(entry.tools).length, 6);
    const response = await rpc('mcpServer/tool/call', {
      threadId,
      server,
      tool: 'design_plan',
      arguments: { surface: 'ticket-page' },
    });
    assert.ok(!response.isError, response.content[0].text);
    const restored = JSON.parse(response.content[0].text);
    assert.equal(restored.resumed, true);
    assert.deepEqual(restored.handoff, handoff);
    console.log(
      'Codex host connected to all six tools and restored the named layout.',
    );
  } finally {
    clearTimeout(timeout);
    proc.stdin.end();
    proc.kill();
  }
}
