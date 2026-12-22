import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const c = new Client({ name: 'fit', version: '1' });
await c.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [resolve('lib/mcp.js')],
    env: { DT_FIT: resolve('fit-host.mjs'), DT_STORE: ':memory:' },
  }),
);
async function run(name, args) {
  const r = await c.callTool({ name, arguments: args });
  assert.ok(!r.isError, r.content[0].text);
  return JSON.parse(r.content[0].text);
}
try {
  for (const face of ['Geist', 'News']) {
    const { ref } = await run('design_plan', {
      intent: 'Tight typography',
      seed: 'violet',
    });
    const fit = {
      face,
      text: 'Wildflowers of the Northern Hemisphere',
      widths: [40, 280, 740, 1440],
      min: 16,
      max: 110,
      lines: 2,
      maxHeight: 150,
    };
    const { results, fontHash } = await run('design_explore', { ref, fit });
    assert.equal(results[0].px, null);
    assert.equal(fontHash.length, 64);
    for (const r of results.slice(1)) {
      assert.ok(
        r.px >= fit.min && r.lines <= fit.lines && r.height <= fit.maxHeight,
      );
      assert.equal(r.px + 1, r.rejected.px);
      assert.ok(
        r.rejected.lines > 2 ||
          r.rejected.height > 150 ||
          r.rejected.width > r.width,
      );
    }
    assert.ok(results[2].px > results[1].px);
    console.log(
      face,
      results.map((r) => r.px),
    );
  }
} finally {
  await c.close();
}
