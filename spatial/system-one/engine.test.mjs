import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decide } from './index.mjs';
import { proof } from './proof.mjs';
import { workflow, explore } from '../lib/workflow.js';
test('cache binds stage, checkpoint, predecessors and actual frontier', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dt-cache-'));
  let calls = 0;
  const args = {
    dir,
    identity: ['model'],
    question: 'type',
    stage: 'type',
    state: { composition: 'a' },
    options: [
      { id: 'x', description: 'ink' },
      { id: 'y', description: 'water' },
    ],
    select: async () => {
      calls++;
      return { selected: 'y', tokens: 314 };
    },
  };
  const first = await decide(args);
  assert.equal(first.source, 'semif');
  const replay = await decide(args);
  assert.equal(replay.tokens, 0);
  assert.equal(replay.source, 'replay');
  for (const change of [
    { identity: ['changed'] },
    { state: { composition: 'b' } },
    { stage: 'other' },
    { options: [...args.options].reverse() },
  ])
    assert.equal((await decide({ ...args, ...change })).source, 'semif');
  assert.equal(
    (await decide({ ...args, options: args.options.slice(0, 1) })).source,
    'forced',
  );
  assert.equal(calls, 5);
  await assert.rejects(() => decide({ ...args, options: [] }), /feasible/);
  await assert.rejects(
    () =>
      decide({ ...args, dir: null, select: async () => ({ selected: 'bad' }) }),
    /Unknown/,
  );
  writeFileSync(join(dir, first.key + '.json'), '{}');
  await assert.rejects(() => decide(args), /Invalid selector replay/);
});
test('real measurements remove a layout and preserve a feasible alternative', async () => {
  const run = workflow();
  const { ref } = run('design_plan', {
    seed: 'red',
    intent: 'ticket',
    title: 60,
    widths: [320, 820, 1440],
  });
  const plan = run('design_inspect', { ref, section: 'plan' });
  const grid = explore(plan).alternatives;
  assert.ok(grid.length);
  const content = {
    heading: 'Signal Press',
    copy: 'An afternoon at the print fair',
    action: 'Reserve pass',
  };
  const result = await proof(plan, content, grid);
  const min = Math.min(...result.viable.map((c) => c.metrics[0].bottom));
  const tight = await proof(
    plan,
    { ...content, heights: [min + 2, 900, 900] },
    grid,
  );
  assert.ok(tight.rejected.height > 0 && tight.viable.length);
  assert.deepEqual(
    [...new Set(tight.viable.map((c) => c.structure.id))],
    ['margin'],
  );
  const none = await proof(
    plan,
    { ...content, heading: 'W'.repeat(100) },
    grid,
  );
  assert.equal(none.viable.length, 0);
  assert.ok(none.rejected.overflow > 0);
  console.log({
    tested: result.tested,
    limit: min + 2,
    viable: tight.viable.length,
    rejected: tight.rejected,
    unbreakable: none.rejected,
  });
});
