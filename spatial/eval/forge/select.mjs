import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve, join } from 'node:path';
import { briefs } from './briefs.mjs';
import { root, read, save } from './model.mjs';
for (const [id, b] of Object.entries(briefs)) {
  const dir = join(root, id),
    store = join(dir, 'store');
  const client = new Client({ name: 'forge', version: '1' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['lib/mcp.js'],
      env: { DT_SYSTEM_ONE: resolve('system-one/index.mjs'), DT_STORE: store },
    }),
  );
  const call = async (name, args) => {
    const r = await client.callTool(
      { name: 'design_' + name, arguments: args },
      undefined,
      { timeout: 900000 },
    );
    if (r.isError) throw Error(r.content[0].text);
    return JSON.parse(r.content[0].text);
  };
  try {
    const p = await call('plan', {
      surface: id,
      intent: b.intent,
      seed: b.seed,
      mode: b.mode,
      widths: [360, 820, 1440],
      title: 88,
      column: 280,
    });
    const t = Date.now();
    const s = await call('explore', {
      ref: p.ref,
      content: { heading: b.title, copy: b.copy, action: b.action },
    });
    const data = read(join(store, s.ref.slice(3) + '.json')).selection;
    const run = { ...data, ms: Date.now() - t, ref: s.ref };
    const replay = process.argv[3] === 'replay';
    save(join(dir, replay ? 'replay.json' : 'selection.json'), run);
    console.log(
      id,
      run.ms,
      s.decisions,
      run.evidence.viable,
      run.decisions.map((d) => d.tokens),
    );
  } finally {
    await client.close();
  }
}
