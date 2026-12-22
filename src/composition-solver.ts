import { hash } from './identity.js';
import { z } from 'zod';
import {
  EnergyProgramSchema,
  EnergySearchOptionsSchema,
  searchEnergy,
} from './energy.js';
import {
  DesignMachineSpecSchema,
  createDesignHandoff,
  replayDesignHandoff,
  compileDesignBindings,
} from './decision-machine.js';
export const CompositionSolveSchema = z
  .object({
    program: EnergyProgramSchema,
    machine: DesignMachineSpecSchema,
    options: EnergySearchOptionsSchema.optional(),
    recipe: z.unknown().optional(),
  })
  .strict();
export async function solveComposition(
  input: z.input<typeof CompositionSolveSchema>,
  execution: { signal?: AbortSignal } = {},
) {
  execution.signal?.throwIfAborted();
  const r = CompositionSolveSchema.parse(input);
  const policyIdentity = hash({
    version: 'composition-policy-v1',
    options: EnergySearchOptionsSchema.parse(r.options ?? {}),
    selector: 'mathematical',
  });
  const recipe = r.recipe
    ? z
        .object({
          version: z.literal(1),
          policyIdentity: z.string(),
          handoff: z.unknown(),
        })
        .strict()
        .safeParse(r.recipe)
    : null;
  if (recipe?.success && recipe.data.policyIdentity === policyIdentity) {
    const replay = replayDesignHandoff({
      program: r.program,
      machine: r.machine,
      recipe: recipe.data.handoff,
      scenario: r.program.scenarios[0]!.values,
    });
    if (replay.status === 'replayed')
      return {
        status: 'replayed',
        handoff: createDesignHandoff({
          program: r.program,
          machine: r.machine,
          assignment: Object.fromEntries(
            r.program.variables.map((v) => [
              v.id,
              replay.resolved.values[v.id]!,
            ]),
          ),
        }),
        replay,
        statistics: { selectorCalls: 0, evaluated: 0 },
        recipe: recipe.data,
        scope:
          'Existing mathematical choice path reused; real rendering remains required.',
      };
  }
  const validateAssignment = compileDesignBindings(r.program, r.machine);
  const search = searchEnergy(
    { program: r.program, ...(r.options ? { options: r.options } : {}) },
    { validateAssignment },
  );
  if (!search.candidates.length) return { ...search, handoff: null };
  const selected = search.candidates[0]!,
    selection: unknown = {
      policy: 'minimum brief energy with deterministic ties',
      modelCalled: false,
    };
  const handoff = createDesignHandoff({
    program: r.program,
    machine: r.machine,
    assignment: selected.assignment,
  });
  return {
    status: 'proposed',
    handoff,
    recipe: { version: 1, policyIdentity, handoff },
    selection,
    selected: selected.id,
    candidates: search.candidates,
    pareto: search.pareto,
    rejected: search.rejected,
    invalid: search.invalid,
    trace: search.trace,
    choiceGraph: search.choiceGraph,
    statistics: {
      ...search.statistics,
      selectorCalls: 0,
    },
    scope: search.scope,
  };
}
