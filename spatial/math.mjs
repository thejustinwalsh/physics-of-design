export { sampleMotion } from '../src/motion.ts';
import { z } from 'zod';
import { ResultStore, summarizeResult } from '../src/mcp-context.ts';
import { MotionAnalyzeSchema, summarizeMotion } from '../src/motion.ts';
import { MediaCropSchema, mediaCropCandidates } from '../src/media-geometry.ts';
import { SurfaceProbeSchema, probeSurface } from '../src/surface.ts';
import { EnergyAnalyzeSchema, analyzeEnergy } from '../src/energy-analysis.ts';
import {
  MaterialPairSchema,
  analyzeMaterialPair,
} from '../src/material-relations.ts';
import { ProseAnalyzeSchema, analyzeProse } from '../src/prose.ts';
import { AppleAuditSchema, auditAppleHig } from '../src/apple-hig.ts';
import {
  ComponentContractSchema,
  solveComponentContract,
} from '../src/component-contract.ts';
import {
  CompositionAuthoringSchema,
  planCompositionWithBento,
} from '../src/composition-authoring.ts';
import {
  CompositionInputSchema,
  analyzeComposition,
} from '../src/composition.ts';
import { PaletteAnalyzeSchema, analyzePalette } from '../src/palette.ts';
import { CurveSchema, intervalCandidates } from '../src/intervals.ts';

const intervals = z
  .object({
    base: z.number().positive(),
    min: z.number().positive(),
    max: z.number().positive(),
    curve: CurveSchema.optional(),
  })
  .strict();
const recipes = {
  intervals: [
    intervals,
    ({ base, min, max, curve }) =>
      intervalCandidates(base, min, max, 'smooth', curve),
    (r) => ({
      source: r.curve.source,
      kind: r.curve.kind,
      candidates: r.candidates.map((c) => [
        c.value,
        c.interval,
        c.compatibility,
      ]),
      columns: ['value', 'log2Ratio', 'compatibility'],
      scope: r.interpretation,
    }),
  ],
  crop: [
    MediaCropSchema,
    mediaCropCandidates,
    (r) => ({
      candidates: r.candidates.map(({ objectPosition, penalties }) => ({
        objectPosition,
        penalties,
      })),
      weights: r.weights,
    }),
  ],
  motion: [
    MotionAnalyzeSchema,
    summarizeMotion,
    (r) => ({
      regime: r.regime,
      dampingRatio: r.dampingRatio,
      range: r.metrics.allTimeRange,
      overshoot: r.metrics.allTimePeakOvershoot,
      settledBySeconds: r.metrics.settling.certifiedBySeconds,
      bounds: r.constraints.bounds,
      withinBounds: r.constraints.bounds
        ? r.constraints.passesAllTimeBounds
        : null,
    }),
  ],
  component: [
    ComponentContractSchema,
    solveComponentContract,
    ({
      status,
      topology,
      allocation,
      constraints,
      reasons,
      dimensions,
      textEvidence,
      radius,
    }) => ({
      status,
      topology,
      allocation,
      constraints,
      reasons,
      dimensions,
      radius,
      baselines: textEvidence.baselines,
    }),
  ],
  platform: [
    AppleAuditSchema,
    auditAppleHig,
    ({ failures, unknown, checks }) => ({
      tested: checks.length,
      failures,
      unknown,
    }),
  ],
  light: [
    SurfaceProbeSchema,
    probeSurface,
    ({ radiance, diffuseBrdf, specularBrdf, units, algorithm }) => ({
      radiance,
      diffuseBrdf,
      specularBrdf,
      units,
      algorithm,
    }),
  ],
  layout: [
    CompositionAuthoringSchema,
    planCompositionWithBento,
    'composition plan',
  ],
  composition: [
    CompositionInputSchema,
    analyzeComposition,
    'composition analyze',
  ],
  pressure: [EnergyAnalyzeSchema, analyzeEnergy, 'energy analyze'],
  material: [MaterialPairSchema, analyzeMaterialPair, 'material pair'],
  prose: [ProseAnalyzeSchema, analyzeProse, 'prose analyze'],
  palette: [PaletteAnalyzeSchema, analyzePalette, 'palette analyze'],
};
const store = new ResultStore();
export function calculate({ topic, input, pointer, receipt }) {
  if (receipt) {
    if (topic || input !== undefined)
      throw Error('Use receipt and pointer alone');
    const value = store.resolve({
      $designRef: receipt,
      pointer: pointer ?? '',
    });
    if (JSON.stringify(value).length > 4000)
      throw Error('Select a smaller result with a JSON pointer');
    return { value };
  }
  if (!topic || !Object.hasOwn(recipes, topic) || pointer !== undefined)
    throw Error('Choose a math topic');
  const [schema, compute, project] = recipes[topic];
  if (input === undefined)
    return { topic, inputSchema: z.toJSONSchema(schema, { io: 'input' }) };
  if (JSON.stringify(input).length > 65536)
    throw Error('Math input exceeds 64k characters');
  const result = compute(schema.parse(store.resolve(input)));
  const ref = store.put(result);
  if (!ref) throw Error('Reduce scenario count for a smaller receipt');
  const short =
    typeof project === 'string'
      ? summarizeResult(project, result, ref).summary
      : project(result);
  return {
    topic,
    receipt: ref,
    summary:
      JSON.stringify(short).length <= 4000
        ? short
        : {
            fields: Object.keys(result),
            read: 'Use receipt and pointer for one field',
          },
  };
}
