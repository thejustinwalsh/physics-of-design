import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { projectFold, inspectFolds, planStack } from '../lib/layout.js';
const a = { id: 'art', current: 200, min: 100, influence: 1 };
const g = { id: 'gap', current: 24, min: 8, influence: 2, cost: 2 };
const row = {
  id: 'phone',
  height: 640,
  top: 600,
  bottom: 670,
  crossAxisFits: true,
  controls: [a, g],
};
test('weighted projection preserves authored lower bounds and stationary columns', () => {
  const p = projectFold({
    ...row,
    controls: [a, g, { ...a, id: 'aside', influence: 0 }],
  });
  assert.deepEqual(
    p.values.map((v) => v.value),
    [190, 14, 200],
  );
  assert.equal(p.predicted.bottom, 640);
  assert.equal(p.requiresMeasurement, true);
  assert.equal(p.status, 'adjust');
  const q = projectFold({ ...row, insetBottom: 18.5 });
  assert.deepEqual(
    q.values.map((v) => v.value),
    [183.5, 8],
  );
  assert.equal(q.predicted.bottom, 621.5);
  assert.equal(projectFold({ ...row, bottom: 640 }).status, 'fits');
  assert.equal(projectFold({ ...row, bottom: 640.001 }).status, 'adjust');
});
test('insufficient capacity, blocked axes and insets require a new layout', () => {
  for (const override of [
    { top: -5 },
    { top: 0, bottom: 770 },
    { insetTop: 601 },
    { controls: [] },
    { crossAxisFits: false },
    { controls: [{ ...a, influence: 0 }] },
  ]) {
    const p = projectFold({ ...row, ...override });
    assert.equal(p.status, 'reflow');
    assert.equal(p.values, null);
  }
  for (const override of [
    { height: 0 },
    { bottom: 600 },
    { insetTop: 641 },
    { bottom: NaN },
    { controls: [a, a] },
    { controls: [{ ...g, min: 25 }] },
    { controls: [{ ...a, cost: 0 }] },
    { crossAxisFits: null },
  ]) {
    assert.throws(() => projectFold({ ...row, ...override }));
  }
});
test('weighted active set matches an independent grid oracle', () => {
  for (let d = 0; d <= 40; d++)
    for (const weight of [0.25, 1, 4]) {
      const q = projectFold({
        ...row,
        bottom: 640 + d,
        controls: [
          { ...a, current: 120 },
          { ...g, cost: weight, current: 18 },
        ],
      });
      const [x, y] = q.values.map((v) => v.value);
      assert.ok(x >= 100 && x <= 120 && y >= 8 && y <= 18);
      assert.ok(Math.abs(q.predicted.bottom - 640) < 1e-9);
      const cost = (120 - x) ** 2 + weight * (18 - y) ** 2;
      for (let i = 0; i <= 20; i++)
        for (let j = 0; j <= 10; j++) {
          if (i + 2 * j >= d) assert.ok(cost <= i * i + weight * j * j + 1e-8);
        }
    }
});
test('CLI and exported checks agree and never promote a prediction', () => {
  const request = {
    revision: 'abc',
    observations: [row, { ...row, id: 'other', bottom: 630 }],
  };
  const result = inspectFolds(request);
  assert.deepEqual(
    JSON.parse(
      execFileSync(process.execPath, ['lib/cli.js', 'fold'], {
        input: JSON.stringify(request),
      }),
    ),
    result,
  );
  assert.equal(result.pass, false);
  assert.throws(() => inspectFolds({ ...request, observations: [row, row] }));
  assert.throws(() => inspectFolds({ ...request, observations: [] }));
  assert.throws(() => inspectFolds({ ...request, revision: '' }));
  assert.equal(
    inspectFolds({ ...request, observations: [{ ...row, bottom: 640 }] }).pass,
    true,
  );
});

test('stack ordering is invariant to current order and respects insets and reach', () => {
  const stack = {
    start: 100,
    preceding: 360,
    gap: 20,
    target: { ...row, top: 100, bottom: 160, controls: [] },
  };
  assert.equal(planStack(stack).order, 'original');
  assert.equal(
    planStack({ ...stack, target: { ...stack.target, insetBottom: 1 } }).order,
    'action-first',
  );
  assert.equal(planStack({ ...stack, start: 500 }).order, 'reflow');
  assert.equal(
    planStack({ ...stack, target: { ...stack.target, crossAxisFits: false } })
      .order,
    'reflow',
  );
  assert.throws(() => planStack({ ...stack, gap: -1 }));
});
