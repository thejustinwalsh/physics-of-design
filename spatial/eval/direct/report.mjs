import { root, read, save } from './model.mjs';
import { briefs } from '../forge/briefs.mjs';
import { join } from 'node:path';
import { createHash, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const output = process.argv[3] ?? join(root, 'report');
mkdirSync(output, { recursive: true });
const file = join(output, 'run.json');
const runs = [];
const digest = (f) =>
  createHash('sha256').update(readFileSync(f)).digest('hex');
const arms = ['bare', 'guided'];
const order = existsSync(file)
  ? read(file).order
  : Object.fromEntries(
      Object.keys(briefs).map((id) => [
        id,
        randomInt(2) ? arms : arms.slice().reverse(),
      ]),
    );
for (const [id, b] of Object.entries(briefs))
  for (const stage of ['first', 'final'])
    for (const arm of arms) {
      const dir = join(root, id, arm, stage),
        target = join(output, id + '-' + stage + '-' + arm + '.tsx');
      const { revision, rows } = read(join(dir, 'audit.json'));
      assert.equal(revision, digest(join(dir, 'App.tsx')));
      assert.equal(read(join(dir, 'checks.json')).revision, revision);
      assert.deepEqual(
        rows.map((r) => r.w),
        [360, 820, 1440, 320, 1024],
      );
      const usage = read(join(dir, 'usage.json'));
      const calls = read(join(dir, 'tools.json')).map((t) => ({
        tool: t.tool,
        args: t.arguments,
        status: t.status,
        result: t.result?.content[0]?.text,
      }));
      assert.equal(arm === 'bare', calls.length === 0);
      copyFileSync(join(dir, 'App.tsx'), target);
      for (const row of rows) {
        row.functional =
          row.pass &&
          row.total !== false &&
          row.feedback.toLowerCase().includes(b.choices[1].toLowerCase()) &&
          [row.initial, row.changed].every((s) => Number.isFinite(s.minTarget));
        row.visible =
          row.top >= 0 && row.bottom <= row.h && !row.initial.overflow;
      }
      runs.push({
        id,
        stage,
        arm,
        revision,
        promptHash: digest(join(dir, 'prompt.txt')),
        usage,
        calls,
        rows,
        pass: rows.filter((r) => r.functional).length,
        visible: rows.filter((r) => r.visible).length,
      });
    }
const totals = [];
for (const arm of arms)
  for (const stage of ['first', 'final', 'both']) {
    const selected = runs.filter(
      (r) => arm === r.arm && (stage === 'both' || stage === r.stage),
    );
    const sum = (fn) => selected.reduce((s, r) => s + fn(r), 0);
    totals.push({
      arm,
      stage,
      input: sum((r) => r.usage.input_tokens),
      cached: sum((r) => r.usage.cached_input_tokens),
      output: sum((r) => r.usage.output_tokens),
      lessCache: sum((r) => r.usage.lessCache),
      calls: sum((r) => r.calls.length),
      failed: sum(
        (r) => r.calls.filter((t) => t.status !== 'completed').length,
      ),
      functional: sum((r) => r.pass),
      visible: sum((r) => r.visible),
      cases: sum((r) => r.rows.length),
    });
  }
save(file, { order, totals, runs });
console.table(totals);
