import { keys, steps, read, labels } from './build.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = process.argv[2];
const report = {};
for (const [i, key] of keys.entries()) {
  const row = (report[key] = { label: labels[i] });
  for (const step of steps) {
    const dir = 'runs/' + key + '/' + step + '/';
    const prefix = 'eval/orbit/' + dir;
    const [usage] = JSON.parse(
      readFileSync(
        root + '/' + key + (step === 'revision' ? '-update' : '') + '-use.json',
      ),
    );
    assert.ok(usage.complete && usage.model === 'gpt-6.2-sol');
    const mcp = existsSync(prefix + 'mcp.json') ? read(dir + 'mcp') : [];
    const result = (row[step] = {
      ...usage,
      noncached: usage.usage.total_tokens - usage.usage.cached_input_tokens,
      mcpCalls: mcp.length,
      errors: mcp.filter((c) => c.error).length,
      responseBytes: mcp.reduce((n, c) => n + c.bytes, 0),
    });
    for (const stage of ['first', 'final']) {
      const r = read(dir + stage + '-check');
      const capture = read(dir + stage);
      assert.equal(r.hash, capture.revision);
      const count = step === 'initial' ? 25 : 30;
      assert.equal(r.cases.length, count);
      assert.equal(r.flows.length, step === 'initial' ? 2 : 3);
      assert.equal(new Set(r.cases.map((c) => c.id)).size, count);
      assert.deepEqual(r.errors, []);
      const criteria = {
        count,
        passed: r.cases.filter((c) => c.pass).length,
        flows: r.flows.filter((f) => f.pass).length,
        flowCount: r.flows.length,
        search: r.flows.filter((f) => f.filtered).length,
        contrast: r.cases.filter((c) => c.contrast >= 4.5).length,
        unknown: r.cases.filter((c) => c.contrast === null).length,
        accent: r.cases.filter((c) => c.accent).length,
        motion: r.cases.filter((c) => /^(320|358)\//.test(c.id) && !c.atRest)
          .length,
        problems: r.cases.filter((c) => !c.pass).map((c) => c.id),
      };
      result[stage] = criteria;
    }
  }
  const before = read('runs/' + key + '/initial/final-check'),
    after = read('runs/' + key + '/revision/final-check');
  row.regressions = before.cases
    .filter((c) => c.pass && !after.cases.find((x) => x.id === c.id)?.pass)
    .map((c) => c.id);
  row.total = row.initial.usage.total_tokens + row.revision.usage.total_tokens;
  row.excludingCache = row.initial.noncached + row.revision.noncached;
  console.log(
    key,
    row.initial.final.passed,
    row.revision.first.passed,
    row.revision.final.passed,
    row.regressions,
    row.total,
    row.excludingCache,
  );
}
writeFileSync('eval/orbit/report.json', JSON.stringify(report, null, 2) + '\n');
