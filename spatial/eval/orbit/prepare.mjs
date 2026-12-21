import {
  mkdirSync,
  copyFileSync,
  cpSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
} from 'node:fs';
import { resolve, join } from 'node:path';
const root = resolve(process.argv[2]);
const names = ['ariel', 'dione', 'rhea', 'io'];
for (const key of names) {
  const dir = join(root, key);
  mkdirSync(dir, { recursive: true });
  for (const f of [
    'data.json',
    'host.html',
    'browser.mjs',
    'entry.tsx',
    'brief.txt',
  ])
    copyFileSync('eval/orbit/' + f, join(dir, f));
  for (const f of ['geist.woff2', 'news.woff2', 'mono.woff2'])
    copyFileSync('dist/' + f, join(dir, f));
  mkdirSync(dir + '/node_modules', { recursive: true });
  for (const name of ['react', 'react-dom', '@ui-sdk', 'esbuild', 'playwright'])
    symlinkSync(
      resolve('node_modules/' + name),
      dir + '/node_modules/' + name,
      'dir',
    );
  if (key === 'dione') {
    copyFileSync('eval/orbit/brief.txt', dir + '/PRODUCT.md');
    const skill = resolve(
      '../artifacts/runtime/impeccable/.agents/skills/impeccable',
    );
    cpSync(skill, dir + '/impeccable', { recursive: true });
    const bin = dir + '/impeccable/scripts/bin/darwin-arm64';
    mkdirSync(bin, { recursive: true });
    copyFileSync(
      '../artifacts/runtime/impeccable-cache/bin/0.1.17/impeccable',
      bin + '/impeccable',
    );
  }
  if (key !== 'ariel')
    writeFileSync(
      dir + '/brief.txt',
      '\nRead and apply ./' +
        (key === 'dione' ? 'impeccable/SKILL.md' : 'SKILL.md') +
        '. Use the supplied brief as full interview answers. Do not delegate or edit project files beyond App.tsx.\n',
      { flag: 'a' },
    );
}
