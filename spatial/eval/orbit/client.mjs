import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
const screens = ['tonight', 'atlas', 'object', 'saved', 'session'];
const devices = ['phone', 'tablet', 'desktop'];
const adapter = {
  sources: ['App.tsx', 'data.json'],
  required: devices.flatMap((d) => screens.map((s) => d + '/' + s)),
  search: devices.map((d) => d + '/atlas'),
};
const client = new Client({ name: 'orbit', version: '1' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [resolve('./server/mcp.js')],
  env: { DT_STORE: '.choices', DT_BROWSER: JSON.stringify(adapter) },
});
await client.connect(transport);
try {
  const [name, raw] = process.argv.slice(2);
  if (!name) {
    for (const t of (await client.listTools()).tools)
      console.log(t.name, t.description);
  } else {
    const args = JSON.parse(raw || '{}');
    const result = await client.callTool({
      name: 'design_' + name,
      arguments: args,
    });
    const text = result.content[0].text;
    console.log(text);
    appendFileSync(
      'calls.jsonl',
      JSON.stringify({
        name,
        args,
        bytes: Buffer.byteLength(text),
        error: !!result.isError,
        result: result.isError ? undefined : JSON.parse(text),
      }) + '\n',
    );
    if (result.isError) process.exitCode = 1;
  }
} finally {
  await client.close();
}
