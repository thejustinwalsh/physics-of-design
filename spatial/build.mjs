import { fieldResults } from './site/field-results.mjs';
import { coverPlans, printPlan } from './site/cover-plans.mjs';
import { staticExamples } from './site/static.mjs';
import { build } from 'esbuild';
import { transformAsync } from '@babel/core';
import stylex from '@stylexjs/babel-plugin';
import { execFileSync } from 'node:child_process';
import {
  appendFile,
  copyFile,
  readFile,
  readdir,
  mkdir,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
await mkdir('dist', { recursive: true });
for (const [file, as] of [
  ['node_modules/@pierre/highlights/LICENSE.md', 'LICENSE-highlights.txt'],
  ['node_modules/@pierre/highlights/NOTICE.md', 'NOTICE-highlights.txt'],
  ['site/copy.js', 'copy.js'],
  ['eval/prompt.txt', 'brief.txt'],
  ['eval/first.json', 'first.txt'],
  ['eval/results.json', 'results.txt'],
  ['site/index.html', 'index.html'],
  ['site/site.css', 'site.css'],
  ['site/prints.html', 'prints.html'],
  ['site/prints.css', 'prints.css'],
  ['site/Aster.png', 'Aster.png'],
  ['site/Dahlia.png', 'Dahlia.png'],
  ['site/Cosmos.png', 'Cosmos.png'],
  ['site/LICENSE-ui-sdk', 'LICENSE-ui-sdk.txt'],
  ['site/NOTICE.txt', 'NOTICE.txt'],
  ['node_modules/geist/LICENSE.txt', 'LICENSE-geist.txt'],
  [
    'node_modules/@fontsource-variable/newsreader/LICENSE',
    'LICENSE-newsreader.txt',
  ],
  [
    'node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2',
    'geist.woff2',
  ],
  [
    'node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2',
    'mono.woff2',
  ],
  [
    'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-italic.woff2',
    'news.woff2',
  ],
  ['README.md', 'README.txt'],
])
  await copyFile(file, 'dist/' + as);
const archive = execFileSync('npm', ['pack', '--silent'], {
  encoding: 'utf8',
}).trim();
await copyFile(archive, 'dist/' + archive);
// The type specimen needs the real fitter as soon as its markup is parsed.
// Keep the larger color, spacing and interaction bundle deferred.
const typeTrial = await build({
  entryPoints: ['site/theory-type.js'],
  write: false,
  bundle: true,
  minify: true,
  format: 'iife',
});
const samples = await staticExamples();
await build({
  entryPoints: ['site/theory.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/theory.js',
});
const bundle = await build({
  entryPoints: {
    app: 'site/App.tsx',
    prints: 'site/Prints.tsx',
    evidence: 'site/evidence.js',
    proof: 'site/proof.js',
    panel: 'site/panel.jsx',
  },
  bundle: true,
  outdir: 'dist',
  format: 'esm',
  splitting: true,
  chunkNames: '[name]-[hash]',
  metafile: true,
  entryNames: '[name]',
  minify: true,
  jsx: 'automatic',
  define: {
    __FIELD_RESULTS__: JSON.stringify(await fieldResults()),
    __PRINT_PLAN__: JSON.stringify(await printPlan()),
    __SAMPLES__: JSON.stringify(samples),
    __COVER_PLANS__: JSON.stringify(await coverPlans()),
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [
    {
      name: 'stylex',
      setup(b) {
        b.onLoad({ filter: /App\.tsx$/ }, async ({ path: filename }) => {
          const result = await transformAsync(
            await readFile(filename, 'utf8'),
            {
              filename: path.resolve(filename),
              babelrc: false,
              configFile: false,
              parserOpts: { plugins: ['jsx', 'typescript'] },
              plugins: [[stylex, { dev: false, runtimeInjection: true }]],
            },
          );
          return { contents: result.code, loader: 'tsx' };
        });
      },
    },
  ],
});
// Follow all static imports. Restrict the live lexer to the on-demand chunk.
const initial = new Set();
function visit(file) {
  if (initial.has(file)) return;
  initial.add(file);
  const output = bundle.metafile.outputs[file];
  if (
    Object.keys(output.inputs).some((name) =>
      name.includes('@pierre/highlights'),
    )
  )
    throw Error('Pierre must stay out of the initial graph');
  for (const edge of output.imports)
    if (edge.kind !== 'dynamic-import' && !edge.external) visit(edge.path);
}
visit('dist/app.js');
await mkdir('.local', { recursive: true });
await writeFile('.local/initial.json', JSON.stringify([...initial]));
initial.clear();
visit('dist/prints.js');
await writeFile('.local/print-modules.json', JSON.stringify([...initial]));
for (const key of ['evidence', 'proof', 'panel']) visit('dist/' + key + '.js');
for (const arm of ['base', 'plus'])
  await writeFile(
    'dist/' + arm + '.html',
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Specimen · ' +
      arm +
      '</title><style>body{margin:0}</style><div id="root"></div><script type="module" src="./panel.js"></script></html>',
  );
await import('./examples/react/build.mjs');
await import('./site/field-build.mjs');
await copyFile('dist/index.html', 'dist/cases.html');
// Sample the same damped motion available through design_explore at build time.
const { sampleMotion } = await import('./lib/math.js');
const curve = Array.from({ length: 32 }, (_, i) =>
  sampleMotion(
    {
      spring: { mass: 1, stiffness: 250, damping: 23 },
      coordinate: { unit: 'normalized', from: 0, to: 1 },
    },
    (i * 0.55) / 31,
  ).position.toFixed(5),
);
curve[31] = '1';
await appendFile(
  'dist/site.css',
  '\n@supports (animation-timing-function:linear(0,1)){:root{--unfurl:linear(' +
    curve.join(',') +
    ')}}\n',
);

// Put the initial faces in render-blocking stylesheets. Start decoding
// before the parser reaches static text, including for the KaTeX equations.
const mathFaces = [
  'KaTeX-Math-Italic',
  'KaTeX-Main-Regular',
  'KaTeX-Size2-Regular',
];
const fonts = new Map();
for (const name of ['geist', 'mono', 'news', ...mathFaces]) {
  const bytes = await readFile('dist/' + name + '.woff2');
  fonts.set(
    name,
    'url(data:font/woff2;base64,' + bytes.toString('base64') + ')',
  );
}
function embed(css) {
  return css.replace(
    /url\(([\w-]+)\.woff2\)/g,
    (url, name) => fonts.get(name) ?? url,
  );
}
for (const name of ['site', 'math']) {
  const file = 'dist/' + name + '.css';
  await writeFile(file, embed(await readFile(file, 'utf8')));
}
// Only start faces included in the sheet. Avoid downloading every KaTeX
// weight or variant for a page which uses three of them.
function startFaces() {
  for (const face of document.fonts) {
    if (
      face.family.startsWith('KaTeX') &&
      !(
        face.weight === '400' &&
        [
          'KaTeX_Main normal',
          'KaTeX_Math italic',
          'KaTeX_Size2 normal',
        ].includes(face.family + ' ' + face.style)
      )
    )
      continue;
    face.load().catch(() => {});
  }
}
const decode = '<script>(' + startFaces.toString() + ')()</script>';
// The study hosts use different font-weight ranges. Deduplicate identical
// declarations and keep their original customizations and frozen source.
const sheets = new Map();
for (const name of (await readdir('dist')).sort()) {
  if (!name.endsWith('.html')) continue;
  const file = 'dist/' + name;
  const html = await readFile(file, 'utf8');
  const block = html.match(/<style>\s*((?:@font-face\s*\{[^}]+\}\s*)+)/);
  if (block && block[1].includes('url(geist.woff2)')) {
    const css = block[1];
    if (!sheets.has(css)) {
      const sheet = 'type-' + sheets.size + '.css';
      sheets.set(css, sheet);
      await writeFile('dist/' + sheet, embed(css));
    }
    await writeFile(
      file,
      html.replace(
        block[0],
        '<link rel="stylesheet" href="./' +
          sheets.get(css) +
          '">' +
          decode +
          '<style>',
      ),
    );
  } else if (html.includes('<main class="book-page ')) {
    const page = html.replace('</head>', decode + '</head>');
    await writeFile(
      file,
      page.replace(
        '<!--type-trial-->',
        () => '<script>' + typeTrial.outputFiles[0].text + '</script>',
      ),
    );
  }
}
await import('./site/render-social.mjs');
