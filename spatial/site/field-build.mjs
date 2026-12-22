import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { briefs } from '../eval/forge/briefs.mjs';
const study = JSON.parse(
  await readFile('eval/direct/results/run.json', 'utf8'),
);
const host = await readFile('eval/orbit/host.html', 'utf8');
for (const row of study.runs.filter((r) => r.arm === 'guided')) {
  const id = 'case-' + row.id + '-' + row.stage;
  const path =
    'eval/direct/results/' + row.id + '-' + row.stage + '-guided.tsx';
  if (
    createHash('sha256')
      .update(await readFile(path))
      .digest('hex') !== row.revision
  )
    throw Error('Changed study source ' + path);
  await build({
    stdin: {
      contents:
        "import {createRoot} from 'react-dom/client';import App from './" +
        path +
        "';createRoot(document.querySelector('#app')).render(<App title={document.title}/>);",
      resolveDir: process.cwd(),
      loader: 'tsx',
    },
    jsx: 'automatic',
    bundle: true,
    minify: true,
    outfile: 'dist/' + id + '.js',
  });
  await writeFile(
    'dist/' + id + '.html',
    host
      .replace('Orbit • Observation planner', briefs[row.id].title)
      .replace('</html>', '<script src="' + id + '.js"></script></html>'),
  );
}
