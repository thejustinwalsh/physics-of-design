import {
  readFileSync,
  copyFileSync,
  mkdirSync,
  renameSync,
  existsSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [, , base, key, step] = process.argv;
assert.ok(
  ['ariel', 'dione', 'rhea', 'io'].includes(key) &&
    ['initial', 'revision'].includes(step),
);
const dir = resolve(base, key);
const out = 'eval/orbit/runs/' + key + '/' + step;
const data = readFileSync(
  'eval/orbit/' + (step === 'initial' ? 'data' : 'revision') + '.json',
);
assert.deepEqual(data, readFileSync(dir + '/data.json'));
for (const f of ['entry.tsx', 'host.html', 'browser.mjs'])
  assert.deepEqual(
    readFileSync('eval/orbit/' + f),
    readFileSync(dir + '/' + f),
  );
assert.deepEqual(
  readFileSync(dir + '/App.tsx'),
  readFileSync(dir + '/final/App.tsx'),
);
assert.ok(!existsSync(out));
for (const stage of ['first', 'final']) {
  const metrics = JSON.parse(readFileSync(dir + '/' + stage + '/metrics.json'));
  const revision = createHash('sha256')
    .update(readFileSync(dir + '/' + stage + '/App.tsx'))
    .update(data)
    .digest('hex');
  assert.equal(metrics.revision, revision);
  assert.equal(metrics.rows.length, 15);
}
mkdirSync(out, { recursive: true });
for (const stage of ['first', 'final']) {
  copyFileSync(dir + '/' + stage + '/App.tsx', out + '/' + stage + '.tsx');
  copyFileSync(
    dir + '/' + stage + '/metrics.json',
    out + '/' + stage + '.json',
  );
  renameSync(dir + '/' + stage, dir + '/' + step + '-' + stage);
}
if (existsSync(dir + '/calls.jsonl')) {
  const calls = readFileSync(dir + '/calls.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  writeFileSync(out + '/mcp.json', JSON.stringify(calls, null, 2) + '\n');
  renameSync(dir + '/calls.jsonl', dir + '/' + step + '-calls.jsonl');
}
if (step === 'initial') {
  if (key === 'rhea' && existsSync(dir + '/.choices'))
    renameSync(dir + '/.choices', resolve(base, 'initial-rhea-choices'));
  copyFileSync('eval/orbit/revision.json', dir + '/data.json');
  copyFileSync('eval/orbit/revision.txt', dir + '/revision.txt');
  if (key === 'io') {
    const calls = JSON.parse(readFileSync(out + '/mcp.json'));
    const last = calls
      .filter((c) => c.name === 'verify' && c.result?.pass)
      .at(-1);
    if (last)
      writeFileSync(
        dir + '/revision.txt',
        '\nSaved Design Theory decision reference available from the previous implementation: ' +
          last.args.ref +
          '.\n',
        { flag: 'a' },
      );
  }
}
console.log(key, step, 'snapshots verified');
