import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseArrangement } from '../lib/layout.js';
import { workflow } from '../lib/workflow.js';
const roomy = {
  id: 'roomy',
  height: 640,
  top: 560,
  bottom: 610,
  overflow: 0,
  minTarget: 48,
  clear: true,
  crossAxisFits: true,
};
const compact = { ...roomy, id: 'compact', top: 450, bottom: 510 };
test('prefer authored order and require actual fit across both axes, occlusion, insets and controls', () => {
  assert.equal(chooseArrangement([roomy, compact], 48).choice, 'roomy');
  for (const x of [
    { height: 590 },
    { insetBottom: 60 },
    { insetTop: 561 },
    { clear: false },
    { minTarget: 47 },
    { overflow: 2 },
    { crossAxisFits: false },
  ]) {
    assert.equal(
      chooseArrangement([{ ...roomy, ...x }, compact], 48).choice,
      'compact',
    );
  }
  assert.equal(
    chooseArrangement(
      [
        { ...roomy, height: 400 },
        { ...compact, height: 400 },
      ],
      48,
    ).fallback,
    'compact',
  );
  assert.equal(chooseArrangement([roomy], 49).choice, null);
  assert.throws(() => chooseArrangement([roomy, roomy], 48));
  assert.throws(() => chooseArrangement([{ ...roomy, overflow: NaN }], 48));
});
test('MCP prefers measured arrangements without turning a projection into verification', () => {
  const run = workflow();
  const { ref } = run('design_plan', {
    intent: 'Example',
    seed: 'rose',
    min: 48,
  });
  const r = run('design_explore', {
    ref,
    arrangements: [{ ...roomy, height: 580 }, compact],
  });
  assert.deepEqual(r, {
    choice: 'compact',
    fallback: undefined,
    tested: 2,
    requiresVerification: true,
  });
  assert.throws(() =>
    run('design_explore', {
      ref,
      arrangements: [roomy],
      change: { title: 40 },
    }),
  );
});
