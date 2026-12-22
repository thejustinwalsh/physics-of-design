import { build } from 'esbuild';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
export const keys = ['ariel', 'dione', 'rhea', 'io'];
export const labels = [
  'React + UI SDK',
  'Impeccable',
  'Design Theory MCP',
  'MCP + memory',
];
export const steps = ['initial', 'revision'];
export const read = (file) =>
  JSON.parse(fs.readFileSync('eval/orbit/' + file + '.json', 'utf8'));
export async function compile(key, step, stage) {
  const path = 'eval/orbit/runs/' + key + '/' + step + '/' + stage;
  const app = fs.readFileSync(path + '.tsx');
  const data = fs.readFileSync(
    step === 'initial' ? 'eval/orbit/data.json' : 'eval/orbit/revision.json',
  );
  const hash = createHash('sha256').update(app).update(data).digest('hex');
  if (JSON.parse(fs.readFileSync(path + '.json')).revision !== hash)
    throw Error('Source mismatch ' + path);
  const bundle = await build({
    entryPoints: ['eval/orbit/entry.tsx'],
    plugins: [
      {
        name: 'frozen',
        setup(b) {
          b.onResolve({ filter: /^\.\/App$/ }, () => ({
            path: process.cwd() + '/' + path + '.tsx',
          }));
          b.onResolve({ filter: /^\.\/data\.json$/ }, () => ({
            path:
              process.cwd() +
              '/eval/orbit/' +
              (step === 'initial' ? 'data' : 'revision') +
              '.json',
          }));
        },
      },
    ],
    bundle: true,
    jsx: 'automatic',
    minify: true,
    write: false,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const name = ['orbit', key, step, stage].join('-');
  const html = fs
    .readFileSync('eval/orbit/host.html', 'utf8')
    .replace('</html>', '<script src="' + name + '.js"></script></html>');
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/' + name + '.js', bundle.outputFiles[0].text);
  fs.writeFileSync('dist/' + name + '.html', html);
  return { name, hash };
}
