import { keys } from './build.mjs';
import { randomInt } from 'node:crypto';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
const root = process.argv[2];
const order = keys.slice();
for (let i = order.length - 1; i > 0; i--) {
  const j = randomInt(i + 1);
  [order[i], order[j]] = [order[j], order[i]];
}
mkdirSync(root + '/blind');
writeFileSync(root + '/order.json', JSON.stringify(order));
for (const [i, key] of order.entries()) {
  for (const sample of [
    '430-tonight',
    '430-object',
    '1536-atlas',
    '1536-tonight',
  ])
    copyFileSync(
      '.local/orbit/orbit-' + key + '-revision-final-' + sample + '.png',
      root + '/blind/' + (i + 1) + '-' + sample + '.png',
    );
}
