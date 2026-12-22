import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { briefs } from '../forge/briefs.mjs';
import { join } from 'node:path';
const dir = process.argv[2] ?? 'eval/direct/results',
  out = '.local/review';
const data = JSON.parse(readFileSync(join(dir, 'run.json')));
mkdirSync(out, { recursive: true });
for (const f of ['geist', 'news', 'mono'])
  copyFileSync('dist/' + f + '.woff2', out + '/' + f + '.woff2');
for (const f of ['LICENSE-geist.txt', 'LICENSE-newsreader.txt'])
  copyFileSync('dist/' + f, out + '/' + f);
const host = readFileSync('eval/orbit/host.html', 'utf8');
let sheet = {};
for (const [id, b] of Object.entries(briefs)) {
  sheet[id] = { title: b.title, alt: b.alt, intent: b.intent + ' ' + b.copy };
  for (const stage of ['first', 'final'])
    for (const [i, arm] of data.order[id].entries()) {
      const label = i ? 'B' : 'A',
        slug = id + '-' + stage + '-' + label;
      const r = data.runs.find(
        (r) => r.id === id && r.arm === arm && r.stage === stage,
      );
      const path = join(dir, id + '-' + stage + '-' + arm + '.tsx');
      assertHash(path, r.revision);
      sheet[id][stage] ??= {};
      sheet[id][stage][label] = {
        builder: arm === 'bare' ? 'Bare Sol' : 'Sol + direct MCP',
        tokens: r.usage.lessCache,
        pass: r.pass,
        visible: r.visible,
        rows: r.rows.map(({ w, h, bottom }) => ({ w, h, bottom })),
      };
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
        outfile: out + '/' + slug + '.js',
      });
      for (const [suffix, title] of [
        ['', b.title],
        ['-long', b.alt],
      ]) {
        writeFileSync(
          out + '/' + slug + suffix + '.html',
          host
            .replace('Orbit • Observation planner', title)
            .replace(
              '</html>',
              '<script src="' + slug + '.js"></script></html>',
            ),
        );
      }
    }
}
function assertHash(file, hash) {
  if (createHash('sha256').update(readFileSync(file)).digest('hex') !== hash)
    throw Error('Changed submission ' + file);
}
writeFileSync(
  out + '/index.html',
  readFileSync('eval/direct/review.html', 'utf8').replace(
    '/*DATA*/',
    JSON.stringify(sheet),
  ),
);
