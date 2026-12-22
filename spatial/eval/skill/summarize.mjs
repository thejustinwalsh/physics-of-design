// Only aggregate anonymized numerical measurements, after manual submission review.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const root = process.argv[2];
assert.ok(root, 'Pass the iteration directory');
const tasks = JSON.parse(
  await readFile('skills/design-theory/evals/evals.json'),
).evals;
const rows = [],
  excluded = [];
const partial = process.argv.includes('--partial');
const suffix = (await readFile('eval/skill/suffix.txt', 'utf8')).trimEnd();

for (const cohort of ['A', 'B', 'C'])
  for (const { name, prompt } of tasks) {
    if (partial) {
      const status = await Promise.all(
        ['without_skill', 'with_skill'].map(async (arm) => {
          try {
            return JSON.parse(
              await readFile(join(root, cohort, name, arm, 'timing.json')),
            ).exit;
          } catch (e) {
            if (e.code === 'ENOENT') return null;
            throw e;
          }
        }),
      );
      if (status.some((code) => code !== 0)) {
        const unsuccessful = [];
        for (const [i, code] of status.entries()) {
          if (code === null || code === 0) continue;
          const arm = ['without_skill', 'with_skill'][i];
          const read = (file) =>
            readFile(join(root, cohort, name, arm, file), 'utf8');
          const seconds = JSON.parse(await read('timing.json')).seconds;
          const attempts = (await read('transcript.jsonl.attempts.jsonl'))
            .trim()
            .split('\n').length;
          const total = (await read('transcript.jsonl'))
            .trim()
            .split('\n')
            .reduce((s, l) => s + (JSON.parse(l).part?.tokens?.total ?? 0), 0);
          unsuccessful.push({ arm, attempts, seconds, total });
        }
        excluded.push({ cohort, name, status, unsuccessful });
        continue;
      }
    }
    const prompts = [];
    for (const arm of ['without_skill', 'with_skill']) {
      const dir = join(root, cohort, name, arm);
      const read = (file) => readFile(join(dir, file), 'utf8');
      const timing = JSON.parse(await read('timing.json'));
      assert.equal(timing.exit, 0);
      const grade = JSON.parse(await read('grading.json'));
      assert.equal(
        grade.sha256,
        createHash('sha256')
          .update(await read('outputs/solution.mjs'))
          .digest('hex'),
      );
      prompts.push(await read('prompt.txt'));
      const parts = (await read('transcript.jsonl'))
        .trim()
        .split('\n')
        .map((s) => JSON.parse(s).part)
        .filter(Boolean);
      const tools = parts.filter((p) => p.tool);
      const skill = tools.some(
        (p) =>
          p.tool === 'read' &&
          p.state.status === 'completed' &&
          p.state.input.filePath.endsWith('SKILL.md'),
      );
      const tokens = parts
        .filter((p) => p.type === 'step-finish')
        .map((p) => p.tokens);
      assert.ok(tokens.length);
      const sum = (f) => tokens.reduce((a, t) => a + f(t), 0);
      const counts = {
        total: sum((t) => t.total),
        input: sum((t) => t.input),
        output: sum((t) => t.output),
        reasoning: sum((t) => t.reasoning),
        read: sum((t) => t.cache.read),
        write: sum((t) => t.cache.write),
      };
      assert.ok(Number.isFinite(counts.total) && counts.total > 0);
      const attempts = (await read('transcript.jsonl.attempts.jsonl'))
        .trim()
        .split('\n').length;
      rows.push({
        cohort,
        name,
        arm,
        skill,
        attempts,
        seconds: timing.seconds,
        steps: tokens.length,
        tools: tools.length,
        toolErrors: tools.filter((t) => t.state.status === 'error').length,
        ...counts,
        passed: grade.passed,
        checks: grade.total,
        failed: grade.expectations
          .filter((t) => !t.pass)
          .map((t) => t.engine + ' ' + t.id),
        calls: grade.calls,
        exploratory: grade.exploratory,
        sha256: grade.sha256,
      });
    }
    assert.equal(prompts[0], prompt + suffix);
    assert.equal(prompts[1], 'Read and use ./SKILL.md. ' + prompts[0]);
  }
const summarize = (arm) => {
  const group = rows.filter((r) => r.arm === arm);
  const totals = Object.fromEntries(
    [
      'seconds',
      'total',
      'input',
      'output',
      'reasoning',
      'read',
      'write',
      'attempts',
      'steps',
      'tools',
      'toolErrors',
      'passed',
      'checks',
    ].map((k) => [k, Number(group.reduce((s, r) => s + r[k], 0).toFixed(2))]),
  );
  return {
    ...totals,
    completed: group.length,
    firstAttemptPasses: group.filter(
      (r) => r.attempts === 1 && r.passed === r.checks,
    ).length,
    allPassed: group.filter((r) => r.passed === r.checks).length,
    readSkill: group.filter((r) => r.skill).length,
  };
};
const baseline = summarize('without_skill'),
  guided = summarize('with_skill');
const pairs = rows
  .filter((r) => r.arm === 'without_skill')
  .map((r, i) => {
    const g = rows[2 * i + 1];
    return {
      cohort: r.cohort,
      name: r.name,
      passDelta: g.passed - r.passed,
      tokenDelta: g.total - r.total,
      secondsDelta: Number((g.seconds - r.seconds).toFixed(2)),
    };
  });
const singleAttemptPairs = pairs.filter(
  (p, i) => rows[2 * i].attempts === 1 && rows[2 * i + 1].attempts === 1,
);
const result = { baseline, guided, pairs, rows, excluded, singleAttemptPairs };
console.log({ baseline, guided, pairs });
await writeFile(
  join(root, 'benchmark.json'),
  JSON.stringify(result, null, 2) + '\n',
);
