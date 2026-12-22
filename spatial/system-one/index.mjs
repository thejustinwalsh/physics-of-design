import { prepareLocalOptionsSession } from '../../dist/selector.js';
import { sampleMotion, summarizeMotion } from '../../dist/motion.js';
import { createTheme } from '../lib/theme.js';
import { digest } from '../lib/workflow.js';
import { proof } from './proof.mjs';
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const local = (p) => fileURLToPath(new URL(p, import.meta.url));
const gguf = local('../../artifacts/runtime/Qwen3.5-4B-Q4_K_M.gguf');
const profile = 'qwen3.5-4b';
let provider;
let lastCheckpoint;
import { statSync } from 'node:fs';
async function backend(signal, progress) {
  process.env.DESIGN_SEMIF_BIN = local('../../scripts/semif-local.sh');
  const { dev, ino, size, mtimeNs, ctimeNs } = statSync(gguf, { bigint: true });
  const stamp = [dev, ino, size, mtimeNs, ctimeNs].join('/');
  if (!provider || stamp !== lastCheckpoint) {
    provider = await prepareLocalOptionsSession(gguf);
    lastCheckpoint = stamp;
  }
  const session = provider;
  return {
    identity: [profile, session.checkpointHash, 'balanced-v1'],
    async select(payload) {
      const counts = new Map();
      const { selected, provenance: p } = await session.select(
        { payload, gguf, profile, readout: 'balanced', maxPromptTokens: 4096 },
        {
          signal,
          onProgress(e) {
            if (e.phase === 'prefill' && e.total === e.processed) {
              counts.set(e.rowId, e.total);
              progress(
                'Readout ' + counts.size + ' of ' + payload.options.length,
              );
            }
          },
        },
      );
      if (counts.size !== p.readoutPasses)
        throw Error('Missing selector prefill counts');
      return {
        selected,
        tokens: [...counts.values()].reduce((a, b) => a + b, 0),
        ms: p.latencyMs,
        prompts: p.promptHashes,
      };
    },
  };
}

export async function decide({
  stage,
  options,
  state,
  question,
  identity,
  select,
  dir,
}) {
  if (!options.length) throw Error('No feasible ' + stage);
  const payload = { state, question, options };
  const key = digest({ stage, payload, identity });
  const base = { stage, key, options, identity };
  if (options.length === 1)
    return { ...base, selected: options[0].id, source: 'forced', tokens: 0 };
  const file = dir && join(dir, key + '.json');
  if (file) {
    try {
      const { result, hash } = JSON.parse(readFileSync(file, 'utf8'));
      if (
        hash !== digest([key, result]) ||
        !options.some((o) => o.id === result.selected)
      )
        throw Error('Invalid selector replay');
      return {
        ...base,
        selected: result.selected,
        source: 'replay',
        tokens: 0,
        original: result,
      };
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
  const result = await select(payload);
  if (!options.some((o) => o.id === result.selected))
    throw Error('Unknown System One answer');
  if (file) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const tmp = file + '.' + randomUUID();
    writeFileSync(
      tmp,
      JSON.stringify({ result, hash: digest([key, result]) }),
      { mode: 0o600 },
    );
    renameSync(tmp, file);
  }
  return { ...base, ...result, source: 'semif' };
}

function motions() {
  return [
    ['snap', 800, 40, 'immediate precise response'],
    ['glide', 210, 30, 'gentle unhurried ease'],
    ['bounce', 410, 23, 'playful recoil'],
  ].flatMap(([id, stiffness, damping, feel]) => {
    const input = {
      spring: { mass: 1, stiffness, damping },
      coordinate: { unit: 'normalized', from: 0, to: 1 },
      bounds: { min: 0, max: 1.15 },
      settling: { positionTolerance: 0.015, speedTolerance: 0.65 },
    };
    const m = summarizeMotion(input);
    const time = m.metrics.settling.certifiedBySeconds;
    if (!m.constraints.passesAllTimeBounds || !time || time > 1) return [];
    const ms = Math.ceil(time * 1000);
    const curve = Array.from({ length: 13 }, (_, i) =>
      i === 12 ? 1 : +sampleMotion(input, (i * ms) / 12000).position.toFixed(3),
    );
    return [
      {
        id,
        description:
          feel +
          ', ' +
          ms +
          'ms, ' +
          Math.round(100 * m.metrics.peakOvershootRatio) +
          '% overshoot',
        value: {
          ms,
          easing: 'linear(' + curve.join(',') + ')',
          reduced: 'instant',
        },
      },
    ];
  });
}
export async function choose({
  plan,
  content,
  grid,
  signal,
  progress = () => {},
  rejected = [],
}) {
  if (plan.widths.length > 10 || plan.widths.some((w) => w < 100 || w > 8192))
    throw Error(
      'Proof supports 1–10 representative widths from 100 to 8192 px',
    );
  progress('Measuring type and layout in Chrome');
  const { viable: measured, ...evidence } = await proof(plan, content, grid);
  const viable = measured.filter((c) => !rejected.includes(c.structure.id));
  if (!viable.length)
    throw Error(
      'No composition fits the measured text and action. Change geometry or available heights.',
    );
  const engine = await backend(signal, progress);
  const dir =
    process.env.DT_STORE === ':memory:'
      ? null
      : join(process.env.DT_STORE || '.design-theory', 'readouts');
  const decisions = [];
  async function pick(stage, question, candidates, dependencies = {}) {
    signal?.throwIfAborted();
    progress(stage);
    const options = candidates.map(({ id, description }) => ({
      id,
      description,
    }));
    const state = {
      brief: plan.intent,
      heading: content.heading,
      ...dependencies,
    };
    const d = await decide({ stage, question, options, state, ...engine, dir });
    decisions.push({ ...d, state, question });
    return candidates.find((c) => c.id === d.selected);
  }
  const distinct = (list, key) => [
    ...new Map(list.map((c) => [key(c), c]).reverse()).values(),
  ];
  const structure = await pick(
    'composition',
    'Which composition supports the visual focus and task?',
    distinct(viable, (c) => c.structure.id).map(({ structure: s }) => ({
      id: s.id,
      description: s.flow,
    })),
    { task: content.action },
  );
  const family = viable.filter((c) => c.structure.id === structure.id);
  const face = await pick(
    'type',
    'Which headline voice fits this brief?',
    distinct(family, (c) => c.face.id).map(({ face: f, style }) => ({
      id: f.id,
      description: plan.type?.weight
        ? f.name + ' ' + f.style + ' weight ' + style.weight
        : f.voice,
    })),
    { composition: structure.description },
  );
  const rows = family.filter((c) => c.face.id === face.id);
  const scale = distinct(rows, (c) => c.style.density);
  const kinds = scale.length === 1 ? distinct(rows, (c) => c.title) : scale;
  const rhythm = await pick(
    'rhythm',
    'Choose hierarchy and breathing room.',
    kinds.map((c, i) => ({
      id: 'r' + i,
      description:
        c.style.density +
        ' type, ' +
        c.title +
        'px maximum, ' +
        c.gap +
        'px gutters, lines ' +
        c.factors.wraps.join('/'),
      value: c,
    })),
    { composition: structure.id, type: face.description },
  );
  const c = rhythm.value;
  const colors = [
    ['analogous', 0.62, 'soft neighboring tones'],
    ['complementary', 1.12, 'opposing vivid accent'],
    ['triadic', 1.45, 'saturated three-hue contrast'],
  ]
    .map(([id, chroma, description]) => ({
      id,
      description,
      value: createTheme(plan.seed, { mode: plan.mode, harmony: id, chroma }),
    }))
    .filter((o) => o.value.pass);
  const palette = (
    await pick(
      'palette',
      'Choose a color relationship for the art and controls.',
      colors,
      {
        seed: plan.seed,
        mode: plan.mode,
        type: face.description,
        composition: structure.id,
      },
    )
  ).value;
  const motion = await pick(
    'motion',
    'How should the graphic respond to a change of selection?',
    motions(),
    {
      composition: structure.id,
      type: face.description,
      density: c.style.density,
    },
  );
  // Bound the vertical budget exposed to the builder. A measured app still has
  // to account for its own chrome and controls, especially above the action.
  const handoff = {
    composition: structure.description,
    actionBudget: c.metrics.map((m) => ({
      width: m.w,
      maxBottom: m.limit,
      remainingAfterProxy: m.limit - m.bottom,
    })),
    columns: c.columns,
    widths: plan.widths,
    pad: c.pad,
    gap: c.gap,
    heading: {
      family: c.face.name,
      style: c.face.style,
      weight: c.style.weight,
      px: c.rhythms.map((r) => r.title),
      trackingEm: c.rhythms.map((r) => r.trackingEm),
      leading: c.rhythms[0].leading,
    },
    body: {
      size: c.rhythms[0].body,
      leading: c.rhythms[0].bodyLeading,
      measureCh: c.rhythms[0].measureCh,
    },
    colors: palette.tokens,
    motion: motion.value,
  };
  return {
    handoff,
    style: c.style,
    palette,
    decisions,
    evidence: {
      ...evidence,
      excluded: rejected,
      content,
      viable: viable.length,
      metrics: c.metrics,
      factors: c.factors,
      scope:
        'Chrome flex text and action proxy, opaque roles, analytic motion. Verify actual implementation.',
    },
  };
}
