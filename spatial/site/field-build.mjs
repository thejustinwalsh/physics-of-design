import { signalInk, signalAudit } from './signal-palette.mjs';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { briefs } from '../eval/forge/briefs.mjs';
const study = JSON.parse(
  await readFile('eval/direct/results/run.json', 'utf8'),
);
const host = await readFile('eval/orbit/host.html', 'utf8');
await writeFile(
  'dist/signal-palette.txt',
  JSON.stringify(signalAudit, null, 2) + '\n',
);
// Keep the original guided URLs. Each stage has its own independent baseline.
for (const row of study.runs) {
  const id =
    'case-' + row.id + '-' + row.stage + (row.arm === 'bare' ? '-bare' : '');
  const path =
    'eval/direct/results/' + row.id + '-' + row.stage + '-' + row.arm + '.tsx';
  if (
    createHash('sha256')
      .update(await readFile(path))
      .digest('hex') !== row.revision
  )
    throw Error('Changed study source ' + path);
  await build({
    // The original apps share storage keys but use different value formats.
    // Scope only the submitted module's storage access, leaving the frozen
    // files, React and the surrounding site untouched.
    define: {
      localStorage: 'caseStorage',
      'window.localStorage': 'caseStorage',
    },
    banner: {
      js: `const caseStorage = {
        getItem: key => localStorage.getItem("${id}:" + key),
        setItem: (key, value) => localStorage.setItem("${id}:" + key, value)
      };`,
    },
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
      .replace(
        '</style>',
        () =>
          '</style>' +
          (row.id === 'signal' && row.arm === 'guided' ? signalInk : ''),
      )
      .replace('</html>', '<script src="' + id + '.js"></script></html>'),
  );
}
