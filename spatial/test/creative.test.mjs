import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { workflow } from '../lib/workflow.js';

test('default columns can shrink on small phones while explicit requirements stay binding', () => {
  const run = workflow();
  for (const [width, column, ok] of [
    [320, undefined, true],
    [280, undefined, true],
    [320, 300, false],
  ]) {
    const { ref } = run('design_plan', {
      widths: [width, 820, 1440],
      column,
      intent: 'Fair',
      seed: 'orange',
    });
    assert.equal(!!run('design_explore', { ref }).handoff, ok);
  }
});

import { gapRhythm } from '../lib/relations.js';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
test('period, order and explicit zero survive scaling, entropy alone cannot identify a break', () => {
  const a = gapRhythm([0, 8, 0, 8], 2),
    b = gapRhythm([0, 0, 8, 8], 2);
  assert.equal(a.entropyBits, b.entropyBits);
  const group = gapRhythm([8, 8, 8, 8, 8, 16, 16, 16, 16, 16]);
  const alternating = gapRhythm([8, 16, 8, 16, 8, 16, 8, 16, 8, 16]);
  assert.equal(group.entropyBits, alternating.entropyBits);
  assert.ok(group.peakLocal.entropyBits < alternating.peakLocal.entropyBits);
  assert.deepEqual(a.motifs, [{ length: 2, starts: [0, 2] }]);
  assert.equal(b.breakCount, 2);
  assert.equal(b.breaks[0].octaves, null);
  assert.equal(gapRhythm([8, 16, 8, 32], 2).breaks[0].octaves, 1);
  assert.deepEqual(gapRhythm([0, 80, 0, 80], 2).motifs, a.motifs);
  assert.throws(() => gapRhythm([1, 2, 3], 2));
});
test('all recorded MCP requests replay with current refs, both invalid target sizes still fail', () => {
  const data = read('eval/direct/results/run.json');
  let rejections = 0,
    requests = 0;
  for (const id of ['signal', 'drift']) {
    const [first, final] = data.runs.filter(
      (r) => r.id === id && r.arm === 'guided',
    );
    const required = ['phone', 'tablet', 'desktop'];
    const rows = first.rows.slice(0, 3).map((r, i) => ({
      id: required[i],
      height: r.h,
      top: r.top,
      bottom: r.bottom,
      crossAxisFits: !r.initial.overflow,
      reach: r.works,
      minTarget: r.initial.minTarget,
      overflow: r.initial.overflow,
      fg: r.applied.ink,
      bg: r.applied.background,
    }));
    const run = workflow(undefined, {
      required,
      revision: () => first.revision,
      read: () => ({ revision: first.revision, min: 44, rows }),
    });
    let ref;
    for (const { tool, args } of [...first.calls, ...final.calls]) {
      requests++;
      if (args.min === 320) {
        assert.throws(() => run(tool, args));
        rejections++;
        continue;
      }
      const result = run(tool, args.ref ? { ...args, ref } : args);
      if (tool === 'design_plan' || tool === 'design_measure') ref = result.ref;
      if (args.pairs && args.change) {
        assert.equal(result.pairs.length, args.pairs.length);
        assert.equal(result.constraint.maxSingleColumn, 336);
        assert.equal(result.space.limits.length, 3);
        assert.equal(
          run('design_inspect', { ref: result.ref, section: 'plan' }).mode,
          'light',
        );
        if (args.arrangements) assert.equal(result.arrangements.tested, 2);
      }
      if (tool === 'design_refine' && args.change) {
        assert.ok(result.projection.proposals[0].shiftUp > 0);
        assert.throws(
          () => run('design_verify', { ref: result.next.ref }),
          /Measure/,
        );
      }
    }
  }
  assert.equal(requests, 16);
  assert.equal(rejections, 2);
});
test('a batch uses the proposed minimum and never saves before validation', () => {
  const run = workflow();
  const { ref } = run('design_plan', {
    surface: 'a',
    intent: 'Museum',
    seed: 'blue',
  });
  const args = {
    ref,
    change: { min: 56 },
    pairs: [{ fg: '#ddd', bg: '#fff' }],
    space: [{ width: 360, height: 600, before: 560, action: 24 }],
  };
  assert.throws(() =>
    run('design_explore', {
      ...args,
      pairs: [{ fg: 'transparent', bg: '#fff' }],
    }),
  );
  assert.equal(run('design_plan', { surface: 'a' }).ref, ref);
  const result = run('design_explore', args);
  assert.equal(result.space.limits[0].deficit, 16);
  assert.ok(result.pairs[0].achievable >= 4.5);
});
test('all authoring topics work through six actual stdio tools, with scoped receipt access', async () => {
  const mats = read('../examples/materials/pairings.json').materials;
  const inputs = {
    crop: {
      sourceWidth: 1200,
      sourceHeight: 600,
      width: 360,
      height: 360,
      focal: { x: 0.8, y: 0.5 },
      subjects: [{ x: 0.75, y: 0.4, width: 0.2, height: 0.2 }],
    },
    motion: {
      spring: { stiffness: 180, damping: 8 },
      coordinate: { unit: 'px', from: 0, to: 100 },
      bounds: { min: 0, max: 105 },
    },
    intervals: { base: 16, min: 1, max: 3 },
    material: { first: mats.mineral, second: mats['metal-control'] },
    light: { surface: mats.mineral.surface },
    component: {
      id: 'row',
      platform: 'web',
      unit: 'css-px',
      stateRef: 'v1',
      contentRef: 'title',
      source: ['test'],
      viewport: { width: 360, height: 740, textScale: 1 },
      availableWidth: 260,
      border: 1,
      padding: { inline: 16, top: 12, bottom: 12 },
      gaps: { leading: 8, trailing: 8 },
      text: {
        id: 'title',
        fontRef: 'fixture',
        minWidth: 140,
        source: ['fixture'],
        measurement: null,
        measuredHeight: null,
      },
      minHitSize: 44,
    },
    layout: read('../examples/bento/plan.json'),
    pressure: {
      program: {
        version: 1,
        id: 'pressure',
        brief: { intent: 'Match gap', source: 'test' },
        identity: {},
        variables: [{ id: 'gap', unit: 'px', values: [8, 9, 10] }],
        scenarios: [{ id: 'base', values: {} }],
        derived: [],
        factors: [
          {
            id: 'target',
            expression: { ref: 'gap' },
            bands: [{ min: 10, max: 10 }],
            scale: 1,
            mode: 'preference',
            weight: 1,
            category: 'brief',
            provenance: { kind: 'brief', source: 'test' },
          },
        ],
      },
      assignment: { gap: 9 },
    },
    palette: { system: read('../examples/palette.json') },
    composition: {
      viewport: { width: 390, height: 844 },
      rectangles: [
        { id: 'title', box: { x: 0, y: 0, width: 200, height: 44 } },
      ],
    },
    platform: {
      platform: 'ios',
      viewport: { width: 390, height: 844 },
      safeArea: { left: 0, top: 44, right: 0, bottom: 34 },
      targets: [
        {
          id: 'close',
          box: { x: 20, y: 4, width: 20, height: 20 },
          label: 'Close',
        },
      ],
      evidence: { engine: 'fixture', receipt: 'test' },
    },
    prose: read('../examples/prose/routing.json'),
  };
  const c = new Client({ name: 'test', version: '1' });
  await c.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [resolve('lib/mcp.js')],
      env: { DT_STORE: ':memory:' },
    }),
  );
  try {
    const { tools } = await c.listTools();
    assert.equal(tools.length, 6);
    const invoke = async (name, args) => {
      const r = await c.callTool({ name, arguments: args });
      assert.ok(!r.isError, r.content[0].text);
      return JSON.parse(r.content[0].text);
    };
    const { ref } = await invoke('design_plan', {
      intent: 'A',
      seed: 'orange',
    });
    const run = (math) => invoke('design_explore', { ref, math });
    const results = {};
    for (const [topic, input] of Object.entries(inputs)) {
      assert.ok((await run({ topic })).inputSchema);
      const { receipt, summary } = await run({ topic, input });
      assert.ok(receipt && summary, topic);
      results[topic] = summary;
      if (topic === 'motion')
        assert.equal(
          (await run({ receipt, pointer: '/metrics/allTimePeakOvershoot' }))
            .value,
          summary.overshoot,
        );
    }
    assert.equal(results.motion.withinBounds, false);
    assert.equal(results.intervals.source, 'local-policy');
    assert.equal(results.component.allocation.selectedTextWidth, 226);
    assert.equal(results.pressure.effects[0].negativeEnergySlope, 2);
    assert.equal(results.crop.candidates[0].penalties.subjectLoss, 0);
    assert.ok(results.platform.failures.length);
    assert.equal(results.layout.bento.status, 'proposed');
    assert.equal(results.palette.checks.length, 2);
    assert.ok(results.prose.sections > 0);
    assert.equal(results.light.diffuseBrdf.length, 3);
    await assert.rejects(run({ topic: '__proto__', input: {} }));
    await assert.rejects(run({ receipt: 'pod:1000', pointer: '/x' }));
  } finally {
    await c.close();
  }
});
