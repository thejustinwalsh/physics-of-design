import { build } from 'esbuild';
import { transformAsync } from '@babel/core';
import stylex from '@stylexjs/babel-plugin';
import { execFileSync } from 'node:child_process';
import { copyFile, readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
await mkdir('dist', { recursive: true });
for (const [file, as] of [
  ['site/index.html', 'index.html'],
  ['site/site.css', 'site.css'],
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
await build({
  entryPoints: ['site/App.tsx'],
  bundle: true,
  outfile: 'dist/app.js',
  minify: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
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
