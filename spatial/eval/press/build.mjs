import { repair } from './repair.mjs';
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
export const arms = ['sienna', 'umber', 'cobalt'];
export async function compile(key, stage) {
  const file =
    'eval/press/' + key + '-' + (stage === 'repair' ? 'final' : stage) + '.tsx';
  const contents = await readFile(file);
  const hash = createHash('sha256').update(contents).digest('hex');
  const data = JSON.parse(await readFile('eval/press/data.json'));
  const source =
    'import {createRoot} from "react-dom/client"; import App from "./' +
    file +
    '";const props=' +
    JSON.stringify(data) +
    ';const root=createRoot(document.querySelector("#app"));if(window.testTitle)props.title=window.testTitle;else if(location.search==="?long")props.title="Experimenting with Colour, Paper and Overprinted Botanical Forms";root.render(<App {...props}/>);if(location.search==="?test")window.dispose=()=>root.unmount()';
  const adapted = stage === 'repair';
  const bundle = await build({
    plugins: adapted
      ? [
          {
            name: 'reorder',
            setup(b) {
              b.onLoad({ filter: /cobalt-final\.tsx$/ }, (args) => ({
                contents: repair(contents.toString()),
                loader: 'tsx',
                resolveDir: args.path.slice(0, -'cobalt-final.tsx'.length),
              }));
            },
          },
        ]
      : [],
    stdin: { contents: source, loader: 'tsx', resolveDir: process.cwd() },
    jsx: 'automatic',
    bundle: true,
    write: false,
    minify: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const script = bundle.outputFiles[0].text;
  const host = await readFile('eval/press/host.html', 'utf8');
  const name = 'press-' + key + (stage === 'final' ? '' : '-' + stage);
  await mkdir('dist', { recursive: true });
  await writeFile(
    'dist/' + name + '.html',
    host.replace(
      '</html>',
      '<script type="module" src="./' + name + '.js"></script></html>',
    ),
  );
  await writeFile('dist/' + name + '.js', script);
  return {
    name,
    hash: adapted ? createHash('sha256').update(script).digest('hex') : hash,
  };
}
