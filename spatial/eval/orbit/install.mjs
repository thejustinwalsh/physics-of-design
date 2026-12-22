import { mkdirSync, copyFileSync, cpSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';
for (const key of ['io', 'rhea']) {
  const dir = resolve(process.argv[2], key);
  cpSync('lib', dir + '/server', { recursive: true });
  copyFileSync('eval/orbit/client.mjs', dir + '/dt.mjs');
  copyFileSync('eval/orbit/SKILL.md', dir + '/SKILL.md');
  for (const n of ['@modelcontextprotocol', 'zod', 'colorjs.io'])
    symlinkSync(
      resolve('node_modules/' + n),
      dir + '/node_modules/' + n,
      'dir',
    );
}
