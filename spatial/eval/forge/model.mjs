import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { briefs, prompt } from './briefs.mjs';
export const root = resolve(process.argv[2]);
export const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
export const save = (file, v) =>
  writeFileSync(file, JSON.stringify(v, null, 2) + '\n');
export async function ask(folder, task, images = [], model = 'gpt-6.1-sol') {
  const dir = join(folder, 'empty');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(folder, 'prompt.txt'), task, { flag: 'wx' });
  const start = Date.now();
  const child = spawn(
    'codex',
    [
      'exec',
      '--ignore-user-config',
      '--ephemeral',
      '--skip-git-repo-check',
      '-s',
      'read-only',
      '-m',
      model,
      '-c',
      'model_reasoning_effort="medium"',
      '--json',
      ...images.flatMap((i) => ['-i', resolve(i)]),
      '-',
    ],
    { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] },
  );
  let log = '',
    err = '';
  child.stdout.on('data', (d) => {
    log += d;
    writeFileSync(join(folder, 'stream.jsonl'), log);
  });
  child.stderr.on('data', (d) => {
    err += d;
    writeFileSync(join(folder, 'stderr.log'), err);
  });
  child.stdin.end(task);
  const status = await new Promise((res, rej) => {
    child.on('error', rej);
    child.on('close', res);
  });
  const events = log
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  const turns = events.filter((e) => e.type === 'turn.completed');
  if (
    status !== 0 ||
    turns.length !== 1 ||
    events.some(
      (e) => e.item && !['reasoning', 'agent_message'].includes(e.item.type),
    )
  )
    throw Error(folder + ' invalid turn ' + log.slice(-350));
  const usage = turns[0].usage;
  save(join(folder, 'usage.json'), {
    model,
    ...usage,
    ms: Date.now() - start,
    lessCache:
      usage.input_tokens - usage.cached_input_tokens + usage.output_tokens,
  });
  return events
    .filter(
      (e) => e.item?.type === 'agent_message' && e.type === 'item.completed',
    )
    .at(-1)
    .item.text.trim()
    .replace(/^```\w*\s*/, '')
    .replace(/\s*```$/, '');
}
if (process.argv[3] === 'build') {
  const arm = process.argv[4];
  for (const [id, b] of Object.entries(briefs)) {
    const base = join(root, id, arm),
      folder = join(base, 'first');
    if (process.argv[5] && id !== process.argv[5]) continue;
    const task = prompt(
      b,
      arm === 'guided'
        ? read(join(root, id, 'selection.json')).handoff
        : undefined,
    );
    const code = await ask(folder, task);
    writeFileSync(join(folder, 'App.tsx'), code);
    console.log(id, arm, code.length);
  }
}
