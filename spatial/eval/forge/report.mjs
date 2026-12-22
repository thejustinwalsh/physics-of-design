import { root, read, save } from './model.mjs';
import { briefs, prompt } from './briefs.mjs';
import { join } from 'node:path';
import { existsSync, mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const out = process.argv[3] || join(root, 'results');
mkdirSync(out, { recursive: true });
const digest = (f) =>
  createHash('sha256').update(readFileSync(f)).digest('hex');
const arms = ['bare', 'guided'],
  stages = ['first', 'final'];
const runs = [],
  reviews = [],
  selectors = [];
function usage(dir) {
  const u = read(join(dir, 'usage.json'));
  const trace = readFileSync(join(dir, 'stream.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(trace.filter((e) => e.type === 'turn.completed').length, 1);
  const recorded = trace.at(-1).usage;
  for (const [k, v] of Object.entries(recorded)) assert.equal(u[k], v);
  assert.equal(
    u.input_tokens - u.cached_input_tokens + u.output_tokens,
    u.lessCache,
  );
  return u;
}
for (const [id, b] of Object.entries(briefs)) {
  const dir = join(root, id);
  const selection = read(join(dir, 'selection.json')),
    replay = read(join(dir, 'replay.json'));
  assert.deepEqual(replay.handoff, selection.handoff);
  assert.ok(
    replay.decisions.every((d) => d.source === 'replay' && d.tokens === 0),
  );
  assert.ok(
    selection.decisions.every(
      (d) =>
        d.source === 'semif' &&
        d.tokens > 0 &&
        d.options.some((o) => o.id === d.selected),
    ),
  );
  selectors.push({
    id,
    ms: selection.ms,
    replayMs: replay.ms,
    tokens: selection.decisions.reduce((s, d) => s + d.tokens, 0),
    passes: selection.decisions.reduce((s, d) => s + d.prompts.length, 0),
  });
  save(join(out, id + '-path.json'), {
    ...selection,
    replay: {
      ms: replay.ms,
      ref: replay.ref,
      sources: replay.decisions.map((d) => d.source),
    },
  });
  for (const stage of stages) {
    const blind = join(dir, 'blind', stage);
    const key = read(join(blind, 'key.json'));
    assert.deepEqual(key.slice().sort(), arms);
    const votes = [0, 1].map((i) => {
      const folder = join(blind, String(i));
      const vote = read(join(folder, 'votes.json'));
      const order = [key[i], key[1 - i]];
      for (const [n, arm] of order.entries())
        for (const w of [360, 820, 1440])
          assert.equal(
            digest(join(folder, (n ? 'Y' : 'X') + w + '.png')),
            digest(join(dir, arm, stage, w + '.png')),
          );
      const winner =
        vote.winner === 'tie' ? 'tie' : order[vote.winner === 'X' ? 0 : 1];
      return { order, vote, winner, usage: usage(folder) };
    });
    reviews.push({
      id,
      stage,
      winner: votes[0].winner === votes[1].winner ? votes[0].winner : 'split',
      votes,
    });
    for (const arm of arms) {
      const build = join(dir, arm, stage);
      const task = readFileSync(join(build, 'prompt.txt'), 'utf8');
      const base = prompt(b, arm === 'guided' ? selection.handoff : undefined);
      assert.ok(stage === 'first' ? task === base : task.startsWith(base));
      const source = join(build, 'App.tsx');
      const { revision, rows } = read(join(build, 'audit.json'));
      assert.equal(digest(source), revision);
      assert.equal(read(join(build, 'checks.json')).revision, revision);
      assert.equal(rows.length, 5);
      const code = readFileSync(source, 'utf8');
      const s = selection.handoff;
      const adherence =
        arm === 'guided'
          ? {
              heading: rows
                .slice(0, 3)
                .map(
                  ({ initial }, i) =>
                    initial.font.includes(s.heading.family) &&
                    parseFloat(initial.px) === s.heading.px[i] &&
                    Number(initial.weight) === s.heading.weight,
                ),
              actionColor:
                rows[0].applied?.background ===
                'rgb(' +
                  s.colors.action
                    .slice(1)
                    .match(/../g)
                    .map((x) => parseInt(x, 16))
                    .join(', ') +
                  ')',
              curveInSource: code.replace(/\s/g, '').includes(s.motion.easing),
            }
          : undefined;
      const checked = rows.map((r) => ({
        width: r.w,
        bottom: r.bottom,
        fold: r.bottom <= r.h,
        passed:
          r.pass &&
          r.feedback?.toLowerCase().includes(b.choices[1].toLowerCase()) &&
          r.total !== false,
        feedback: r.feedback,
        player: r.player,
        total: r.total,
        target: Math.min(r.initial.minTarget, r.changed.minTarget),
        overflow: Math.max(r.initial.overflow, r.changed.overflow),
        moving: r.moving,
        overset: r.initial.overset,
        clipping: r.initial.clipping,
        errors: r.errors,
      }));
      runs.push({
        id,
        stage,
        arm,
        revision,
        usage: usage(build),
        adherence,
        checks: checked,
        pass: checked.filter((r) => r.passed).length,
        fold: checked.filter((r) => r.fold).length,
      });
      const to = join(out, id + '-' + arm + '-' + stage);
      mkdirSync(to, { recursive: true });
      copyFileSync(source, join(to, 'App.tsx'));
      for (const w of [360, 820, 1440])
        copyFileSync(join(build, w + '.png'), join(to, w + '.png'));
    }
  }
}
function aggregate(list) {
  const sum = (k) => list.reduce((s, v) => s + v[k], 0);
  return Object.fromEntries(
    [
      'input_tokens',
      'cached_input_tokens',
      'output_tokens',
      'reasoning_output_tokens',
      'lessCache',
      'ms',
    ].map((k) => [k, sum(k)]),
  );
}
const totals = {};
for (const arm of arms)
  for (const stage of [...stages, 'both']) {
    const subset = runs.filter(
      (r) => r.arm === arm && (r.stage === stage || stage === 'both'),
    );
    totals[arm + '-' + stage] = {
      ...aggregate(subset.map((r) => r.usage)),
      pass: subset.reduce((s, r) => s + r.pass, 0),
      fold: subset.reduce((s, r) => s + r.fold, 0),
    };
  }
totals.reviews = aggregate(reviews.flatMap((r) => r.votes.map((v) => v.usage)));
const follow = join(root, 'signal/followup');
if (existsSync(join(follow, 'verified.json'))) {
  const followup = {
    ...read(join(follow, 'selected.json')),
    ...read(join(follow, 'verified.json')),
  };
  assert.equal(
    digest(join(follow, 'App.tsx')),
    read(join(follow, 'audit.json')).revision,
  );
  save(join(out, 'followup.json'), followup);
  copyFileSync(join(follow, 'App.tsx'), join(out, 'followup.tsx'));
}
save(join(out, 'run.json'), { totals, selectors, reviews, runs });
console.log(
  totals,
  selectors,
  reviews.map((r) => [r.id, r.stage, r.winner]),
  runs.map((r) => [r.id, r.arm, r.stage, r.adherence, r.pass, r.fold]),
);
