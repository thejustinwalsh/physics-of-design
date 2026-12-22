import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const root = resolve(process.argv[2]);
export const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
export const save = (file, v) =>
  writeFileSync(file, JSON.stringify(v, null, 2) + '\n');
export async function ask(
  folder,
  task,
  images = [],
  model = 'gpt-6.1-sol',
  tools = null,
) {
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
      ...(tools ? ['-c', 'mcp_servers.design-theory=' + tools] : []),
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
  const calls = events
    .filter(
      (e) => e.type === 'item.completed' && e.item?.type === 'mcp_tool_call',
    )
    .map((e) => e.item);
  save(join(folder, 'tools.json'), calls);
  const turns = events.filter((e) => e.type === 'turn.completed');
  if (
    status !== 0 ||
    turns.length !== 1 ||
    events.some(
      (e) =>
        e.item &&
        !['reasoning', 'agent_message'].includes(e.item.type) &&
        !(
          tools &&
          e.item.type === 'mcp_tool_call' &&
          e.item.server === 'design-theory'
        ),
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
