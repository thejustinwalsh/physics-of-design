type Atom = number | string | boolean | null;
export type Decision = {
  depends: readonly string[];
  choose: (values: Readonly<Record<string, Atom>>) => Atom;
};
function valid(value: Atom) {
  if (
    value !== null &&
    typeof value !== 'boolean' &&
    typeof value !== 'string' &&
    !Number.isFinite(value)
  )
    throw Error('Decisions require finite scalar values');
  return value;
}
/** One in-memory path. Re-evaluate only nodes whose direct dependencies changed. */
export function createDecisions(definitions: Record<string, Decision>) {
  const graph = new Map(
    Object.entries(definitions).map(([key, d]) => [
      key,
      { depends: d.depends.slice(), choose: d.choose },
    ]),
  );
  let cache = new Map<string, { args: Atom[]; value: Atom }>();
  function run(inputs: Record<string, Atom>) {
    const values = new Map(Object.entries(inputs)),
      active = new Set<string>(),
      evaluated: string[] = [],
      reused: string[] = [];
    const next = new Map<string, { args: Atom[]; value: Atom }>();
    for (const [k, v] of values) {
      if (graph.has(k)) throw Error('Cannot override ' + k);
      valid(v);
    }
    function visit(key: string): Atom {
      if (values.has(key)) return values.get(key)!;
      if (active.has(key)) throw Error('Cycle at ' + key);
      const rule = graph.get(key);
      if (!rule) throw Error('Missing ' + key);
      active.add(key);
      const args = rule.depends.map(visit),
        prior = cache.get(key);
      const hit = prior && args.every((v, i) => Object.is(v, prior.args[i]));
      const value = hit
        ? prior.value
        : valid(
            rule.choose(
              Object.freeze(
                Object.fromEntries(rule.depends.map((k, i) => [k, args[i]])),
              ),
            ),
          );
      (hit ? reused : evaluated).push(key);
      next.set(key, { args, value });
      values.set(key, value);
      active.delete(key);
      return value;
    }
    for (const key of graph.keys()) visit(key);
    cache = next;
    return { values: Object.fromEntries(values), evaluated, reused };
  }
  return { run, clear: () => cache.clear() };
}
