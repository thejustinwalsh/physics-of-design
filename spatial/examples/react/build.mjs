import { build } from 'esbuild';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const bundle = await build({
  entryPoints: ['examples/react/main.tsx'],
  jsx: 'automatic',
  minify: true,
  bundle: true,
  metafile: true,
  outfile: 'dist/night-signal.js',
  define: { 'process.env.NODE_ENV': '"production"' },
});
if (Object.keys(bundle.metafile.inputs).some((k) => k.includes('@ui-sdk/')))
  throw Error('Unexpected UI SDK dependency');
fs.writeFileSync(
  'dist/night-signal.html',
  fs
    .readFileSync('eval/orbit/host.html', 'utf8')
    .replace('Orbit • Observation planner', 'Night Signal · Observing club')
    .replace(
      '<style>',
      '<link rel="stylesheet" href="./night-signal.css"><style>',
    )
    .replace(
      '</html>',
      '<script type="module" src="./night-signal.js"></script></html>',
    ),
);
fs.copyFileSync('examples/react/app.css', 'dist/night-signal.css');
const result = fs.readFileSync('eval/orbit/react-followup.json');
const hash = createHash('sha256')
  .update(fs.readFileSync('dist/night-signal.js'))
  .update(fs.readFileSync('dist/night-signal.css'))
  .digest('hex');
const receipt = JSON.parse(result);
const current =
  receipt.sha256 === hash &&
  receipt.records.length === 2 &&
  receipt.records.every(
    (r) => r.cases.length === 30 && r.cases.every((c) => c.pass),
  );
fs.writeFileSync('dist/night-signal-results.txt', result);
if (!current) {
  const page = 'dist/evidence.html';
  fs.writeFileSync(
    page,
    fs
      .readFileSync(page, 'utf8')
      .replace(
        'The main action stayed reachable in all 30 stress cases in Chrome.',
        'The measurements below describe an earlier build. This version needs a fresh run.',
      ),
  );
}
