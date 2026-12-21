import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  typeRhythm,
  typeStyles,
  textDirection,
  typographyCSS,
  createType,
} from '../lib/type.js';
import { workflow, memoryStore } from '../lib/workflow.js';
test('type responds to size, weight, line count, measure and density independently', () => {
  for (const size of [18, 36, 56, 96])
    for (const weight of [300, 500, 800]) {
      const [a, b, c] = ['tight', 'balanced', 'spacious'].map((density) =>
        typeRhythm(size, { density, weight }),
      );
      for (const key of [
        'trackingEm',
        'leading',
        'bodyLeading',
        'bodyTrackingEm',
        'gap',
      ])
        assert.ok(a[key] < b[key] && b[key] < c[key], key);
      assert.ok(a.measureCh > b.measureCh && b.measureCh > c.measureCh);
      assert.equal(typeStyles(c).title.lineHeight, c.leading);
      assert.doesNotMatch(typographyCSS(c), /font-style|font-family/);
      assert.equal(typeRhythm(size * 2, { body: 32 }).interval, b.interval);
    }
  assert.ok(
    typeRhythm(56, { weight: 800 }).trackingEm <
      typeRhythm(56, { weight: 300 }).trackingEm,
  );
  assert.ok(typeRhythm(56, {}, 3).leading > typeRhythm(56, {}, 2).leading);
  assert.ok(
    typeRhythm(56, { measureCh: 80 }).bodyLeading >
      typeRhythm(56, { measureCh: 40 }).bodyLeading,
  );
  assert.equal(typeRhythm(16, { weight: 400 }).trackingEm, 0.008);
  assert.throws(() => typeRhythm(0));
  assert.throws(() => typeRhythm(24, { density: 'loud' }));
  assert.throws(() => typeRhythm(24, { leading: NaN }));
  assert.equal(textDirection('Make the text spacious.'), 'spacious');
  for (const text of [
    'tight deadline',
    'not tight type',
    'tight headings, spacious text',
    'no tight text',
  ])
    assert.equal(textDirection(text), undefined);
});
test('CLI, plan, revision, overrides and decision replay use the same equations', () => {
  const run = workflow(),
    surface = 'edition';
  const open = (args) => run('design_plan', { surface, ...args });
  const solve = (p) => run('design_explore', { ref: p.ref });
  const intent = 'Tight text for the cover';
  const a = solve(open({ intent, seed: 'red', title: 56 }));
  const cli = JSON.parse(
    execFileSync(process.execPath, ['lib/cli.js', 'type'], {
      input: JSON.stringify({ title: 56, intent }),
    }),
  );
  assert.deepEqual(a.handoff.type, cli.type);
  const b = open({ intent: 'Make the text spacious.' });
  assert.equal(b.handoff, undefined);
  assert.equal(b.reusedColor, true);
  const next = solve(b);
  assert.equal(next.handoff.type.density, 'spacious');
  const same = open({ seed: 'purple' });
  assert.deepEqual(same.handoff, next.handoff);
  const tight = run('design_refine', {
    ref: same.ref,
    change: {
      intent: 'spacious text',
      type: {
        density: 'tight',
        trackingEm: 0,
        leading: 1.15,
        gap: 0,
        measureCh: 48,
      },
    },
  });
  assert.equal(tight.handoff.type.trackingEm, 0);
  assert.equal(tight.handoff.type.density, 'tight');
  assert.match(typographyCSS(tight.handoff.type), /gap: 0rem/);
  assert.equal(
    solve(open({ type: { weight: 650 } })).handoff.type.leading,
    1.15,
  );
  assert.equal(solve(open({ type: {} })).handoff.type.density, 'balanced');
  assert.ok(
    run('design_inspect', { ref: next.ref, section: 'alternatives' }).every(
      (c) => c.type.density === 'spacious',
    ),
  );
});
test('measured type checks require evidence, catch a wrong style and reject changed measurements', () => {
  const row = {
    id: 'phone',
    height: 640,
    top: 100,
    bottom: 144,
    crossAxisFits: true,
    reach: true,
    minTarget: 44,
    overflow: 0,
    fg: '#ffffff',
    bg: '#000000',
  };
  const adapter = {
    required: ['phone'],
    typography: ['phone'],
    revision: () => 'one',
    read: () => ({ revision: 'one', min: 44, rows: [row] }),
  };
  const run = workflow(memoryStore(), adapter);
  const { ref } = run('design_plan', { intent: 'tight text', seed: 'red' });
  const check = () => run('design_measure', { ref });
  assert.equal(check().pass, false);
  const { interval, density, measureCh, ...metrics } = typeRhythm(
    56,
    { density: 'tight' },
    2,
  );
  row.type = { ...metrics, lines: 2, intact: true };
  const result = check();
  assert.equal(result.pass, true);
  row.type.leading = 1.5;
  assert.throws(() => run('design_verify', { ref: result.ref }), /Stale/);
  assert.ok(check().issues[0].includes('leading'));
  row.type.leading = metrics.leading;
  row.type.intact = false;
  assert.equal(check().pass, false);
});
test('height limits require measured heights and honor non-monotonic results', () => {
  const fit = createType({ min: 16, max: 26, lines: 2, maxHeight: 40 });
  assert.equal(
    fit(200, (size) => ({
      lines: 2,
      width: 190,
      height: size === 21 ? 38 : 50,
    })).size,
    21,
  );
  assert.throws(() => fit(200, () => ({ lines: 1, width: 190 })), /height/);
});
