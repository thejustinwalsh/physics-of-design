import { gapRhythm } from './relations.js';
import { densities, textDirection, typeRhythm } from './rhythm.js';
import { z } from 'zod';
import { createHash } from 'node:crypto';
import { createTheme } from './theme.js';
import { createLayout, projectFold, chooseArrangement } from './layout.js';
import { solveRole, contrastRatio } from './palette.js';
import { createVerification } from './verify.js';

const size = z.number().min(1).max(100000);
const id = z.string().trim().min(1).max(120);
const ids = z
  .array(id)
  .min(1)
  .max(512)
  .refine((x) => new Set(x).size === x.length);
export const rhythmSchema = z
  .object({
    density: z.enum(densities).optional(),
    weight: size.max(1000).optional(),
    body: size.max(1000).optional(),
    trackingEm: z.number().min(-0.2).max(1).optional(),
    leading: z.number().min(0.8).max(3).optional(),
    bodyTrackingEm: z.number().min(-0.2).max(1).optional(),
    bodyLeading: z.number().min(1).max(4).optional(),
    measureCh: size.min(10).max(160).optional(),
    gap: z.number().min(0).max(10000).optional(),
  })
  .strict();
const choices = z
  .object({
    seed: id.describe('Hex color or color phrase'),
    mode: z.enum(['light', 'dark']),
    intent: z.string().trim().min(1).max(1200),
    widths: z.array(size).min(1).max(32),
    column: size.describe(
      'Minimum single column width in px, omit for automatic',
    ),
    title: size.min(12).max(180),
    gap: size.max(120),
    type: rhythmSchema.optional(),
    min: size
      .max(200)
      .describe(
        'Minimum button side in px, default 44. Set viewport sizes in widths.',
      ),
  })
  .strict();
const change = choices.partial();
const hex = z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
const pair = z
  .object({ fg: hex, bg: hex, min: z.number().min(1).max(21).default(4.5) })
  .strict();
const space = z
  .object({
    width: size,
    height: size,
    before: z.number().nonnegative(),
    action: size,
    after: z.number().nonnegative().default(0),
  })
  .strict();
const control = z
  .object({
    id,
    current: z.number().nonnegative(),
    min: z.number().nonnegative(),
    influence: z.number().nonnegative(),
    cost: z.number().positive().optional(),
  })
  .strict();
const arrangement = z
  .object({
    id,
    height: size,
    top: z.number(),
    bottom: z.number(),
    crossAxisFits: z.boolean(),
    minTarget: z.number().nonnegative(),
    overflow: z.number().nonnegative(),
    clear: z.boolean(),
    insetTop: z.number().optional(),
    insetBottom: z.number().optional(),
  })
  .strict();
const typography = z
  .object({
    title: size.max(10000),
    lines: size.int(),
    weight: size.max(1000),
    trackingEm: z.number(),
    leading: z.number().min(0.1),
    body: size.max(1000),
    bodyLeading: z.number().positive(),
    bodyTrackingEm: z.number(),
    gap: z.number(),
    intact: z.boolean(),
  })
  .strict();
const row = z
  .object({
    id,
    height: size,
    top: z.number(),
    bottom: z.number(),
    crossAxisFits: z.boolean(),
    reach: z.boolean(),
    type: typography.optional(),
    minTarget: z.number().nonnegative(),
    overflow: z.number().nonnegative(),
    search: z.boolean().optional(),
    fg: z.string().optional(),
    bg: z.string().optional(),
    insetTop: z.number().optional(),
    insetBottom: z.number().optional(),
  })
  .strict();
export const receipt = z
  .object({ revision: id, min: size, rows: z.array(row).min(1).max(512) })
  .strict();
export type Receipt = z.infer<typeof receipt>;
export type Plan = z.infer<typeof choices>;
export const tools = {
  design_plan: {
    description:
      'Start UI work here. Name a stable surface, supply intent + seed on first use. Reopen by surface with only changes. Set type.density for tight, balanced or spacious text. Use fresh to reset.',
    schema: change
      .extend({
        ref: id.optional(),
        surface: z
          .string()
          .regex(/^[a-z0-9][a-z0-9._-]{0,63}$/)
          .optional(),
        fresh: z.boolean().optional(),
      })
      .strict(),
  },
  design_explore: {
    description:
      'Explore type and widths. Batch pairs (hex contrast), space (px before art, action, inset after), cadence (gap motifs), arrangements (measured fit) and plan changes.',
    schema: z
      .object({
        ref: id,
        change: change.optional(),
        cadence: z
          .object({
            gaps: z.array(z.number().nonnegative().max(1e5)).min(1).max(128),
            period: z.number().int().min(1).max(64).optional(),
          })
          .strict()
          .optional(),
        pairs: z.array(pair).min(1).max(16).optional(),
        space: z.array(space).min(1).max(32).optional(),
        arrangements: z.array(arrangement).min(1).max(32).optional(),
      })
      .strict(),
  },
  design_measure: {
    description:
      'Read a fresh browser capture from the configured local adapter. Return exceptions and a receipt ref.',
    schema: z
      .object({ ref: id, stage: z.enum(['first', 'final']).default('final') })
      .strict(),
  },
  design_refine: {
    description:
      'Use a measurement ref. Supply cases with adjustable px controls, influence is action travel per px, high cost protects spacing. Reflow if insufficient. Remeasure.',
    schema: z
      .object({
        ref: id,
        change: change.optional(),
        cases: z
          .array(z.object({ id, controls: z.array(control).max(128) }).strict())
          .max(64)
          .optional(),
      })
      .strict(),
  },
  design_verify: {
    description:
      'Check the current revision, required screens and recorded checks. Fail closed on unknowns and stale evidence.',
    schema: z.object({ ref: id }).strict(),
  },
  design_inspect: {
    description:
      'Read one section of a saved result. Pages are bounded. Use failures or alternatives before opening raw evidence.',
    schema: z
      .object({
        ref: id,
        section: z.enum([
          'plan',
          'palette',
          'alternatives',
          'failures',
          'rows',
          'history',
          'drawing',
        ]),
        offset: z.number().int().min(0).max(1024).default(0),
        limit: z.number().int().min(1).max(24).default(5),
      })
      .strict(),
  },
};
export type Tool = keyof typeof tools;
export const digest = (v: unknown) =>
  createHash('sha256').update(JSON.stringify(v)).digest('hex');
const defaults = {
  mode: 'dark',
  widths: [360, 820, 1440],
  column: 300,
  title: 40,
  gap: 16,
  min: 44,
};
function explore(p: Plan) {
  const candidates = [];
  for (const pad of [12, 16, 20, 24, 32])
    for (const gap of new Set([8, 12, 16, 20, 24, p.gap]))
      for (const title of new Set(
        [0.8, 0.9, 1, 1.1, 1.2]
          .map((n) => Math.max(12, Math.round(p.title * n)))
          .concat(p.title),
      )) {
        const plan = createLayout(
          [3, 2, 1].map((n) => ({
            id: String(n),
            columns: Array(n).fill(p.column),
            gap,
          })),
        );
        const counts = p.widths.map(
          (w) => plan(Math.max(0, w - 2 * pad)).choice?.count ?? 0,
        );
        const narrow = Math.min(...p.widths) - 2 * pad;
        const type = typeRhythm(title, p.type);
        // Four nominal ems, three tracking intervals. Real wraps still require the renderer.
        const allowance = title * (4 + 3 * type.trackingEm);
        const feasible =
          counts.every((n) => n > 0) && narrow >= p.min && allowance <= narrow;
        const deviation =
          ((gap - p.gap) / p.gap) ** 2 +
          ((title - p.title) / p.title) ** 2 +
          ((pad - p.gap) / p.gap) ** 2;
        candidates.push({
          pad,
          gap,
          title,
          type,
          columns: counts,
          feasible,
          deviation,
        });
      }
  const viable = candidates
    .filter((c) => c.feasible)
    .sort((a, b) => a.deviation - b.deviation);
  return {
    tested: candidates.length,
    viable: viable.length,
    alternatives: viable,
  };
}
function opaque(value?: string) {
  if (!value) return;
  if (/^#[a-f0-9]{6}$/i.test(value)) return value;
  const m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(value);
  if (m && m.slice(1).every((c) => +c <= 255))
    return (
      '#' +
      m
        .slice(1)
        .map((c) => (+c).toString(16).padStart(2, '0'))
        .join('')
    );
}
function analyze(
  r: Receipt,
  min: number,
  search: string[],
  plan: Plan,
  requiredType: string[],
) {
  return r.rows.map((item) => {
    const projection = projectFold({ ...item, controls: [] });
    const fg = opaque(item.fg),
      bg = opaque(item.bg);
    const contrast = fg && bg ? solveRole(fg, bg, 4.5) : null;
    const t = item.type;
    const expected = t ? typeRhythm(t.title, plan.type, t.lines) : undefined;
    const off =
      t && expected
        ? (
            [
              'trackingEm',
              'leading',
              'weight',
              'gap',
              'body',
              'bodyTrackingEm',
              'bodyLeading',
            ] as const
          ).filter(
            (k) =>
              Math.abs(expected[k] - t[k]) >
              (k === 'gap' || k === 'body' ? 0.51 : 0.001),
          )
        : undefined;
    const checks = {
      typography: !requiredType.includes(item.id)
        ? true
        : t && off
          ? t.intact && !off.length
          : null,
      fit: projection.status === 'fits',
      reach: item.reach,
      target: item.minTarget >= min,
      overflow: item.overflow === 0,
      search: item.search ?? (search.includes(item.id) ? null : true),
      contrast: contrast
        ? contrast.hex.toLowerCase() === fg!.toLowerCase() && contrast.pass
        : null,
    };
    return {
      id: item.id,
      revision: r.revision,
      checks,
      ...(off?.length && requiredType.includes(item.id)
        ? { typeMismatch: off }
        : {}),
      slack: projection.slack,
      repair:
        checks.contrast === false && contrast?.pass ? contrast.hex : undefined,
    };
  });
}
type RecordData = {
  surface?: string;
  plan: Plan;
  parent?: string;
  palette: ReturnType<typeof createTheme>;
  layout?: ReturnType<typeof explore>;
  measurement?: Receipt;
  stage?: 'first' | 'final';
  analysis?: ReturnType<typeof analyze>;
  contract?: string;
};
export type Store = {
  latest: (surface: string) => string | undefined;
  remember: (surface: string, ref: string) => void;
  get: (ref: string) => RecordData | undefined;
  put: (ref: string, data: RecordData) => void;
};
export function memoryStore(): Store {
  const m = new Map<string, RecordData>();
  const heads = new Map<string, string>();
  return {
    latest: (k) => heads.get(k),
    remember: (k, v) => {
      heads.set(k, v);
    },
    get: (k) => m.get(k),
    put: (k, v) => {
      m.set(k, v);
    },
  };
}
export type Adapter = {
  read: (stage: 'first' | 'final') => Receipt;
  revision: () => string;
  required: string[];
  search?: string[];
  typography?: string[];
};
const geometry = (p: Plan) =>
  digest([p.widths, p.column, p.title, p.gap, p.min, p.type]);
export function workflow(store = memoryStore(), adapter?: Adapter) {
  function get(ref: string) {
    const v = store.get(ref);
    if (!v || ref !== 'dt:' + digest(v).slice(0, 24))
      throw Error('Unknown or changed reference');
    return v;
  }
  function save(r: RecordData) {
    const ref = 'dt:' + digest(r).slice(0, 24);
    store.put(ref, r);
    if (r.surface && !r.measurement) store.remember(r.surface, ref);
    return ref;
  }
  if (adapter?.search?.some((id) => !adapter.required.includes(id)))
    throw Error('Search must reference a required case');
  if (adapter?.typography?.some((k) => !adapter.required.includes(k)))
    throw Error('Typography must reference a required case');
  const contract = adapter
    ? digest([
        ids.parse(adapter.required),
        adapter.search ?? [],
        adapter.typography ?? [],
      ])
    : undefined;
  const checked = (r: RecordData) => {
    if (
      !adapter ||
      !r.measurement ||
      !r.analysis ||
      !r.stage ||
      r.contract !== contract
    )
      throw Error('Measure with the current adapter first');
    if (
      adapter.revision() !== r.measurement.revision ||
      digest(receipt.parse(adapter.read(r.stage))) !== digest(r.measurement)
    )
      throw Error('Stale capture. Measure current source again.');
    return createVerification(adapter.required, [
      'fit',
      'reach',
      'target',
      'overflow',
      'search',
      'contrast',
      'typography',
    ])(r.measurement.revision, r.analysis);
  };
  return function call(name: Tool, raw: unknown): unknown {
    if (!Object.hasOwn(tools, name)) throw Error('Unknown tool');
    const args = tools[name].schema.parse(raw);
    const start =
      name === 'design_plan' ? tools.design_plan.schema.parse(args) : undefined;
    if (start?.ref && (start.surface || start.fresh))
      throw Error('Choose either an explicit ref or a named surface');
    const resumed =
      start?.surface && !start.fresh ? store.latest(start.surface) : undefined;
    const from = args.ref ?? resumed;
    const prev = from ? get(from) : undefined;
    if (resumed && prev?.surface !== start?.surface)
      throw Error('Changed surface pointer');
    if (start && !prev && (!start.intent || !start.seed))
      throw Error('New surface. Supply intent and seed.');
    const batch: Record<string, unknown> = {};
    if (name === 'design_explore' && prev) {
      const input = tools.design_explore.schema.parse(args);
      const minTarget = input.change?.min ?? prev.plan.min;
      if (input.cadence)
        batch.cadence = gapRhythm(input.cadence.gaps, input.cadence.period);
      if (input.pairs)
        batch.pairs = input.pairs.map(({ fg, bg, min }) => {
          const { pass, hex, ratio } = solveRole(fg, bg, min);
          return {
            fg,
            bg,
            ratio: contrastRatio(fg, bg),
            minimum: min,
            repair: pass ? hex : null,
            achievable: pass ? ratio : null,
          };
        });
      if (input.space)
        batch.space = {
          requiresMeasurement: true,
          limits: input.space.map(
            ({ width, height, before, action, after }) => {
              const available =
                height - before - Math.max(action, minTarget) - after;
              return {
                width,
                maxExtra: available >= 0 ? Math.floor(available) : null,
                deficit: Math.max(0, Math.ceil(-available)),
              };
            },
          ),
        };
      if (input.arrangements) {
        const r = chooseArrangement(input.arrangements, minTarget);
        batch.arrangements = {
          choice: r.choice,
          fallback: r.choice ? undefined : r.fallback,
          tested: r.results.length,
          requiresVerification: true,
        };
      }
      const values = Object.values(batch);
      if (values.length && !input.change)
        return values.length === 1 ? values[0] : batch;
    }
    if (
      name === 'design_refine' &&
      'cases' in args &&
      args.cases &&
      'change' in args &&
      args.change
    ) {
      // Project against the original receipt first. Edits create a new,
      // unverified branch only after that projection has succeeded.
      const projection = call(name, {
        ref: args.ref,
        cases: args.cases,
      }) as object;
      const next = call(name, { ref: args.ref, change: args.change }) as object;
      return { projection, next, requiresMeasurement: true };
    }
    if (
      name === 'design_plan' ||
      name === 'design_explore' ||
      (name === 'design_refine' && 'change' in args && args.change)
    ) {
      const ref = from;
      const delta =
        name === 'design_plan'
          ? change.parse(
              Object.fromEntries(
                Object.entries(args).filter(
                  ([k]) => !['ref', 'surface', 'fresh'].includes(k),
                ),
              ),
            )
          : change.parse((args as { change?: unknown }).change ?? {});
      const cue = delta.intent ? textDirection(delta.intent) : undefined;
      const type =
        delta.type && !Object.keys(delta.type).length
          ? {}
          : {
              ...prev?.plan.type,
              ...(cue ? { density: cue } : {}),
              ...delta.type,
            };
      const p = choices.parse({
        ...defaults,
        ...(!prev && delta.column === undefined && delta.widths
          ? {
              column: Math.max(
                1,
                Math.min(
                  defaults.column,
                  Math.min(...delta.widths) - 2 * (delta.gap ?? defaults.gap),
                ),
              ),
            }
          : {}),
        ...prev?.plan,
        ...Object.fromEntries(
          Object.entries(delta).filter(([, v]) => v !== undefined),
        ),
        type,
      });
      const reuseColor =
        prev && prev.plan.seed === p.seed && prev.plan.mode === p.mode;
      const palette = reuseColor
        ? prev.palette
        : createTheme(p.seed, { mode: p.mode });
      const reuseLayout =
        !!prev?.layout &&
        prev.plan.type !== undefined &&
        geometry(prev.plan) === geometry(p);
      const layout = reuseLayout
        ? prev!.layout
        : name === 'design_plan'
          ? undefined
          : explore(p);
      const surface = start?.surface ?? prev?.surface;
      const next = { surface, parent: ref, plan: p, palette, layout };
      // A named reopen is a read. Do not grow history or carry verification forward.
      const unchanged = resumed && prev && digest(prev.plan) === digest(p);
      const result = {
        ...batch,
        ref: unchanged ? resumed : save(next),
        ...(resumed ? { resumed: true } : {}),
        ...(reuseColor
          ? { reusedColor: true }
          : { colors: palette.tokens, palettePass: palette.pass }),
        ...(p.min !== prev?.plan.min ? { min: p.min } : {}),
      };
      if (!layout) return result;
      if (reuseLayout && !resumed) return { ...result, reusedLayout: true };
      const c = layout.alternatives[0];
      return {
        ...result,
        ...(reuseLayout
          ? { reusedLayout: true }
          : { tested: layout.tested, viable: layout.viable }),
        ...(!c
          ? {
              constraint: {
                narrowestWidth: Math.min(...p.widths),
                maxSingleColumn: Math.max(0, Math.min(...p.widths) - 24),
                requestedColumn: p.column,
                check:
                  p.column > Math.min(...p.widths) - 24
                    ? 'Reduce the minimum column or change the layout'
                    : p.min > Math.min(...p.widths) - 24
                      ? 'Insufficient target space'
                      : 'Measure actual headline fit. The search assumes four ems.',
              },
            }
          : {}),
        handoff: c
          ? {
              pad: c.pad,
              gap: c.gap,
              title: c.title,
              type: c.type,
              columns: c.columns,
              widths: p.widths,
            }
          : null,
      };
    }
    if (!prev) throw Error('Start with design_plan');
    if (name === 'design_measure') {
      if (!adapter) throw Error('Configure a browser receipt adapter');
      const { stage } = tools.design_measure.schema.parse(args);
      const m = receipt.parse(adapter.read(stage));
      if (m.revision !== adapter.revision())
        throw Error('Stale browser receipt');
      const analysis = analyze(
        m,
        Math.max(prev.plan.min, m.min),
        adapter.search ?? [],
        prev.plan,
        adapter.typography ?? [],
      );
      const next = {
        ...prev,
        parent: args.ref,
        stage,
        measurement: m,
        analysis,
        contract,
      };
      const gate = checked(next);
      const failures = gate.results.filter((v) => v.status !== 'pass');
      return {
        ref: save(next),
        tested: m.rows.length,
        typeCases: adapter.typography?.length ?? 0,
        pass: gate.pass,
        exceptions: failures.length,
        unexpected: gate.unexpected.slice(0, 5),
        issues: failures.slice(0, 5).map((v) => {
          const a = analysis.find((x) => x.id === v.id);
          return [
            v.id,
            v.status,
            ...v.failed,
            ...v.unknown,
            ...(a?.typeMismatch ?? []),
            ...(a && a.slack < 0 ? [Math.ceil(-a.slack)] : []),
          ];
        }),
      };
    }
    if (name === 'design_verify') {
      const g = checked(prev);
      return {
        pass: g.pass,
        passed: g.results.filter((v) => v.status === 'pass').length,
        required: g.results.length,
        unexpected: g.unexpected.length,
        ...(!g.pass ? { inspect: 'failures' } : {}),
      };
    }
    if (name === 'design_refine') {
      const a = tools.design_refine.schema.parse(args);
      const g = checked(prev);
      const inputs = new Map(a.cases?.map((c) => [c.id, c.controls]));
      if (
        inputs.size !== (a.cases?.length ?? 0) ||
        [...inputs.keys()].some(
          (k) => !prev.measurement!.rows.some((r) => r.id === k),
        )
      )
        throw Error('Unknown or duplicate case');
      return {
        requiresMeasurement: true,
        pass: g.pass,
        proposals: prev
          .measurement!.rows.filter((r) =>
            inputs.size
              ? inputs.has(r.id)
              : g.results.some((v) => v.id === r.id && v.status !== 'pass'),
          )
          .slice(0, 8)
          .map((item) => {
            const x = projectFold({
              ...item,
              controls: inputs.get(item.id) ?? [],
            });
            const issues = g.results.find((v) => v.id === item.id);
            return {
              id: item.id,
              geometry: x.status,
              shiftUp: Math.ceil(x.deficit),
              ...(x.status === 'reflow'
                ? {
                    reason: x.reason,
                    moveAfterAction:
                      x.reason === 'insufficient-space'
                        ? Math.ceil(x.deficit - x.capacity)
                        : undefined,
                  }
                : {}),

              values: x.values,
              ink: prev.analysis!.find((v) => v.id === item.id)?.repair,
              check: issues
                ? [...issues.failed, ...issues.unknown]
                : ['unexpected'],
            };
          }),
      };
    }
    const { section, offset, limit } = tools.design_inspect.schema.parse(args);
    if (section === 'plan') return prev.plan;
    if (section === 'palette')
      return {
        tokens: prev.palette.tokens,
        pass: prev.palette.pass,
        checks: prev.palette.checks.slice(offset, offset + limit),
      };
    if (section === 'history') {
      const path: string[] = [];
      let ref = args.ref;
      while (ref && path.length < offset + limit) {
        path.push(ref);
        ref = get(ref).parent;
      }
      return path.slice(offset);
    }
    if (section === 'alternatives')
      return prev.layout?.alternatives.slice(offset, offset + limit) ?? [];
    const g = checked(prev);
    if (section === 'failures')
      return [
        ...g.results.filter((v) => v.status !== 'pass'),
        ...g.unexpected.map((id) => ({ id, status: 'unexpected' })),
      ].slice(offset, offset + limit);
    const rows = prev.measurement!.rows.slice(offset, offset + limit);
    if (section === 'drawing')
      return rows.map((r) => ({
        id: r.id,
        axis: 'vertical px',
        viewport: [0, r.height],
        action: [r.top, r.bottom],
        slack: r.height - (r.insetBottom ?? 0) - r.bottom,
      }));
    return rows;
  };
}
