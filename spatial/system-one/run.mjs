// CLI transport for the same MCP client/server path used by coding agents.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const client = new Client({ name: 'design-theory-compose', version: '1' });
try {
  let raw = '';
  for await (const part of process.stdin) raw += part;
  const { content, ...plan } = JSON.parse(raw);
  if (!content) throw Error('Include content with heading, copy and action.');
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [file('../lib/mcp.js')],
      env: {
        DT_SYSTEM_ONE: file('index.mjs'),
        DT_STORE: process.env.DT_STORE || '.design-theory',
      },
    }),
  );
  const call = async (name, args) => {
    const result = await client.callTool({ name, arguments: args }, undefined, {
      resetTimeoutOnProgress: true,
      timeout: 900000,
      onprogress: (p) => console.error(p.message),
    });
    if (result.isError) throw Error(result.content[0].text);
    return JSON.parse(result.content[0].text);
  };
  const { ref } = await call('design_plan', plan);
  console.log(JSON.stringify(await call('design_explore', { ref, content })));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
