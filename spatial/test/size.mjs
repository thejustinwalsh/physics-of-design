import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
const sizes = [];
for (const [entry, name] of [
  ['layout', 'createLayout'],
  ['type', 'fitText'],
  ['palette', 'contrastRatio'],
  ['theme', 'createTheme'],
  ['react', 'useType'],
  ['motion', 'observeGrowth'],
  ['decisions', 'createDecisions'],
  ['verify', 'createVerification'],
  ['debug', 'inspectLayout'],
]) {
  const b = await build({
    stdin: {
      contents:
        'export {' + name + '} from "@design-theory/spatial/' + entry + '"',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    minify: true,
    format: 'esm',
    external: ['react'],
  });
  const content = b.outputFiles[0].contents;
  sizes.push({ name, bytes: content.length, gzip: gzipSync(content).length });
}
const app = JSON.parse(readFileSync('.local/initial.json')).map((file) =>
  readFileSync(file),
);
sizes.push({
  name: 'home initial scripts',
  bytes: app.reduce((sum, b) => sum + b.length, 0),
  gzip: app.reduce((sum, b) => sum + gzipSync(b).length, 0),
});
console.log(JSON.stringify(sizes, null, 2));
