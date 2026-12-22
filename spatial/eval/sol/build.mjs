import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const folder = 'eval/sol';
export async function signal() {
  await mkdir('dist', { recursive: true });
  const css = (await readFile('site/site.css', 'utf8')).split('* {')[0];
  const hashes = {};
  for (const name of ['river', 'glass', 'pulse']) {
    const file = folder + '/' + name + '.tsx';
    const contents = await readFile(file, 'utf8');
    hashes[name] = createHash('sha256').update(contents).digest('hex');
    const js =
      'import {createRoot} from "react-dom/client";import App from "./' +
      file +
      '"; import shows from "./eval/sol/data.json";const root=createRoot(document.getElementById("app"));const render=data=>root.render(<App shows={data}/>);render(shows);if(location.search==="?test")window.fixture={render,shows,dispose:()=>root.unmount()}';
    const bundle = await build({
      stdin: { contents: js, resolveDir: process.cwd(), loader: 'tsx' },
      jsx: 'automatic',
      bundle: true,
      write: false,
      minify: true,
      define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [
        {
          name: 'observe-sdk',
          setup(b) {
            b.onLoad(
              {
                filter:
                  /[\\/]lib[\\/](layout|debug|type|palette|decisions|verify|theme|react|motion)\.js$/,
              },
              async ({ path }) => {
                const source = await readFile(path, 'utf8');
                return {
                  contents: source.replace(
                    /export function (\w+)\([^)]*\) \{/g,
                    (start, key) =>
                      start +
                      'if(globalThis.sdkCalls) globalThis.sdkCalls["' +
                      key +
                      '"]=(globalThis.sdkCalls["' +
                      key +
                      '"]||0)+1;',
                  ),
                };
              },
            );
          },
        },
      ],
    });
    await writeFile(
      'dist/signal-' + name + '.js',
      bundle.outputFiles[0].contents,
    );
    await writeFile(
      'dist/signal-' + name + '.html',
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIGNAL · Detroit</title><style>' +
        css +
        'body{margin:0}</style><div id="app"></div><script type="module" src="./signal-' +
        name +
        '.js"></script></html>',
    );
  }
  return hashes;
}
