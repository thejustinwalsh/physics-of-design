// Bundle only pure authoring functions, loaded on demand by the MCP server.
// Dependencies stay external. No project renderer, model or file-reading commands.
import { build } from 'esbuild';
await build({
  entryPoints: ['math.mjs'],
  platform: 'node',
  packages: 'external',
  bundle: true,
  format: 'esm',
  outfile: 'lib/math.js',
  target: 'node22',
});
