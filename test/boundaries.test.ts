import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { parseState } from '../src/state.js';
import { NativeReceiptSchema, startNativeBridge } from '../src/native.js';
import { nativeMapping } from '../src/emission.js';

const hero = () =>
  parseState(JSON.parse(readFileSync('examples/hero.json', 'utf8')));
test(
  'native bridge requires authentication and binds receipts to state, platform and fonts',
  { timeout: 10000 },
  async () => {
    const server = await startNativeBridge(0, 'contract-token');
    try {
      const address = server.address();
      assert.ok(address && typeof address === 'object');
      const url = `http://127.0.0.1:${address.port}`;
      assert.equal((await fetch(`${url}/health`)).status, 401);
      const headers = {
          authorization: 'Bearer contract-token',
          'content-type': 'application/json',
        },
        state = hero();
      state.platform = 'native-ios';
      const created = await fetch(`${url}/jobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify(state),
      });
      assert.equal(created.status, 201);
      const { id } = (await created.json()) as { id: string };
      const job = await fetch(`${url}/next?platform=native-ios`, { headers });
      assert.equal(job.status, 200);
      const mismatch = {
        inputHash: 'wrong',
        engine: 'react-native/Text+Yoga',
        platform: 'native-ios',
        runtime: {
          reactNative: 'fixture',
          os: 'fixture',
          fontScale: 1,
          pixelRatio: 1,
        },
        loadedFonts: nativeMapping(state).blocks.map((b) => b.fontAlias),
        blocks: [],
      };
      assert.ok(NativeReceiptSchema.safeParse(mismatch).success);
      assert.equal(
        (
          await fetch(`${url}/jobs/${id}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(mismatch),
          })
        ).status,
        400,
      );
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((e) => (e ? reject(e) : resolve())),
      );
    }
  },
);
test(
  'MCP stdio exposes the same commands and an optional specimen resource',
  { timeout: 20000 },
  async () => {
    const client = new Client({
      name: 'physics-contract-tests',
      version: '1.0.0',
    });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: ['dist/cli.js', 'mcp'],
      cwd: process.cwd(),
      env: { ...process.env, DESIGN_MCP_PROFILE: 'full' },
      stderr: 'pipe',
    });
    try {
      await client.connect(transport);
      const tools = await client.listTools();
      assert.ok(tools.tools.some((t) => t.name === 'design_system_relax'));
      const result = await client.callTool({
        name: 'design_registry',
        arguments: {},
      });
      assert.ok(!result.isError);
      const bad = await client.callTool({
        name: 'design_font_inspect',
        arguments: { file: '/missing/physics-font.ttf' },
      });
      assert.equal(bad.isError, true);
      const resource = await client.readResource({
        uri: 'ui://physics-of-design/specimens.html',
      });
      assert.equal(resource.contents[0]!.mimeType, 'text/html;profile=mcp-app');
    } finally {
      await client.close();
    }
  },
);
test('CLI malformed input emits diagnostics only on stderr', () => {
  const result = spawnSync(
    process.execPath,
    ['dist/cli.js', 'font', 'inspect'],
    { input: '{broken', encoding: 'utf8' },
  );
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.ok(JSON.parse(result.stderr).error);
});
