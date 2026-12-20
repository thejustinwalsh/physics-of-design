import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  createLayout,
  projectFlowGap,
  inspectLayout,
  createType,
  createDecisions,
  createVerification,
  contrastRatio,
  solveRole,
  swatch,
  describeColor,
  createTheme,
  themeCSS,
  auditTheme,
} from '../lib/index.js';
test('752 to 753 never takes 220 from a 500 minimum', () => {
  const resolve = createLayout([
    { id: 'rail', columns: [280, 220], gap: 20, rail: 220 },
    { id: 'tabs', columns: [280, 220], gap: 20 },
  ]);
  for (const w of [752, 753])
    assert.equal(resolve(w * 0.904).choice.id, 'tabs');
  assert.equal(resolve(519).choice, null);
  assert.equal(inspectLayout(resolve, 530).growBy, 230);
  assert.equal(inspectLayout(resolve, 530).shrinkBy, 10);
  assert.equal(resolve(760).choice.id, 'rail');
  assert.throws(() => resolve(NaN));
  assert.throws(() => createLayout([]));
});
test('gap candidates retain uncertainty and refuse infeasible bounds', () => {
  const control = {
    currentGap: 20,
    preferredGap: 20,
    minimumGap: 8,
    maximumGap: 24,
    targets: [{ member: 'button', intervalsBefore: 2 }],
    source: 'fixture',
  };
  const run = (end) =>
    projectFlowGap(control, {
      extent: 312,
      regions: [{ id: 'button', start: 260, end, crossAxisFits: true }],
    });
  assert.equal(run(328).suggestedGap, 12);
  assert.equal(run(410).status, 'infeasible');
  assert.equal(run(null).status, 'unavailable');
});
test('descending search works for discontinuous line breaks, endpoints and empty feasibility', () => {
  const fit = createType({ min: 15, max: 24, step: 2 });
  assert.equal(
    fit(300, (size) => ({ lines: size === 22 ? 1 : 2, width: 200 })).size,
    22,
  );
  const miss = fit(100, () => ({ lines: 2, width: 200 }));
  assert.equal(miss.fit, false);
  assert.equal(miss.size, 15);
  assert.throws(() => createType({ min: 1, max: 2, step: 0 }));
});
test('one committed path, transitive invalidation and rollback', () => {
  const g = createDecisions({
    result: { depends: ['size'], choose: ({ size }) => size * 2 },
    size: { depends: ['x'], choose: ({ x }) => Math.floor(x) },
    ink: { depends: ['c'], choose: ({ c }) => c },
  });
  assert.equal(g.run({ x: 1, c: 'red' }).evaluated.length, 3);
  assert.deepEqual(g.run({ x: 1.2, c: 'red' }).evaluated, ['size']);
  assert.throws(() => g.run({ x: 5 }));
  assert.equal(g.run({ x: 1.2, c: 'red' }).reused.length, 3);
  assert.deepEqual(g.run({ x: 4, c: 'red' }).evaluated, ['size', 'result']);
  g.clear();
  assert.equal(g.run({ x: 4, c: 'red' }).reused.length, 0);
  assert.throws(() =>
    createDecisions({ x: { depends: ['x'], choose: () => '' } }).run({}),
  );
});
test('gates reject absent, stale, unknown, failing and duplicate evidence', () => {
  const verify = createVerification(['a', 'b', 'c', 'd', 'e'], ['fits']);
  const rows = ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    revision: i ? 'new' : 'old',
    checks: { fits: [true, true, null, false][i] },
  }));
  const result = verify('new', rows);
  assert.equal(result.pass, false);
  assert.deepEqual(
    result.results.map((v) => v.status),
    ['stale', 'pass', 'unknown', 'fail', 'missing'],
  );
  assert.throws(() => verify('new', [...rows, ...rows]));
});
test('opaque sRGB values are rechecked after mapping and rounding', () => {
  assert.equal(contrastRatio('#000', '#fff'), 21);
  assert.throws(() => solveRole('#8888', '#fff'));
  assert.equal(solveRole('#888', '#888', 7).pass, false);
  assert.equal(solveRole('#081', '#fff', 3).hex, '#008811');
  for (let h = 0; h < 360; h += 15) {
    const fg = swatch(0.7, 0.4, h);
    assert.ok(fg.mapped);
    const result = solveRole(fg.hex, '#fff');
    assert.ok(result.pass && contrastRatio(result.hex, '#fff') >= 4.5);
  }
  assert.equal(describeColor('#999').oklch.h, null);
});
test('CSS direct color, word cues, stable fallback and export integrity', () => {
  assert.equal(createTheme('red').source.seed, '#ff0000');
  assert.equal(createTheme('Poppy meadow').source.method, 'Word palette');
  assert.deepEqual(createTheme('Quasar'), createTheme('quasar'));
  assert.throws(() => createTheme('rgb(255 0 0 / 0.6)'));
  assert.throws(() => createTheme('#xyz'));
  const result = createTheme('orchid');
  result.tokens.action = result.tokens.surface;
  assert.throws(() => themeCSS(result));
});
test('16 role constraints across hue, gamut, dark, light and raised contrast', () => {
  for (const seed of [
    '#fff',
    '#000',
    'Moss rose',
    'Poppy meadow',
    'Midnight citrus',
    'Orchid rain',
    'oklch(80% .35 65)',
    'color(display-p3 0 1 0)',
    'unrecognized words',
  ]) {
    for (const mode of ['light', 'dark'])
      for (const contrast of [4.5, 7]) {
        const t = createTheme(seed, { mode, contrast });
        assert.equal(t.checks.length, 16);
        assert.ok(t.pass);
        assert.ok(
          auditTheme(t.tokens, contrast).every((c) => c.ratio >= c.target),
        );
        assert.notEqual(t.tokens.action, t.tokens.hover);
        assert.match(themeCSS(t), /--dt-on-action:/);
      }
  }
});
test('CLI emits static CSS, JSON projections and a failing exit for missing evidence', () => {
  const run = (args, body) =>
    execFileSync(process.execPath, ['lib/cli.js', ...args], {
      input: JSON.stringify(body),
      encoding: 'utf8',
    });
  assert.match(run(['theme', 'Poppy meadow', '--css']), /:root/);
  assert.equal(
    JSON.parse(
      run(['layout'], {
        widths: [500],
        options: [{ id: 'one', columns: [300] }],
      }),
    )[0].choice.id,
    'one',
  );
  assert.throws(
    () =>
      run(['verify'], {
        revision: '1',
        scenarios: ['phone'],
        checks: ['fits'],
        receipts: [],
      }),
    { status: 1 },
  );
});
test('a failed device outside the declared scenario list cannot disappear', () => {
  const verify = createVerification(['phone'], ['fits']);
  const phone = { id: 'phone', revision: 'r', checks: { fits: true } };
  for (const fits of [true, false, null]) {
    const receipts = [phone, { id: 'watch', revision: 'r', checks: { fits } }];
    const result = verify('r', receipts);
    assert.equal(result.pass, false);
    assert.deepEqual(result.unexpected, ['watch']);
    assert.throws(
      () =>
        execFileSync(process.execPath, ['lib/cli.js', 'verify'], {
          input: JSON.stringify({
            scenarios: ['phone'],
            checks: ['fits'],
            revision: 'r',
            receipts,
          }),
        }),
      (e) => e.status === 1 && JSON.parse(e.stdout).unexpected[0] === 'watch',
    );
  }
  assert.equal(verify('r', [phone]).pass, true);
  for (const checks of [
    null,
    undefined,
    Object.create({ fits: true }),
    { fits: 1 },
  ]) {
    assert.equal(verify('r', [{ ...phone, checks }]).pass, false);
  }
});
