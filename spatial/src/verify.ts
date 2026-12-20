export type Evidence = {
  id: string;
  revision: string;
  checks: Record<string, boolean | null>;
};
export function createVerification(
  required: readonly string[],
  checks: readonly string[],
) {
  for (const items of [required, checks])
    if (
      !items.length ||
      items.some((k) => typeof k !== 'string' || !k.trim()) ||
      new Set(items).size !== items.length
    )
      throw Error('Expected unique requirements');
  const ids = required.slice(),
    names = checks.slice();
  return (revision: string, receipts: readonly Evidence[]) => {
    if (
      typeof revision !== 'string' ||
      !revision.trim() ||
      new Set(receipts.map((r) => r.id)).size !== receipts.length
    )
      throw Error('Expected revision and one receipt per scenario');
    const unexpected = receipts
      .filter((r) => !ids.includes(r.id))
      .map((r) => r.id);
    const results = ids.map((id) => {
      const row = receipts.find((r) => r.id === id);
      const failed = names.filter((k) => row?.checks?.[k] === false);
      const unknown = names.filter(
        (k) =>
          !Object.hasOwn(row?.checks ?? {}, k) ||
          typeof row?.checks?.[k] !== 'boolean',
      );
      const status = !row
        ? 'missing'
        : row.revision !== revision
          ? 'stale'
          : failed.length
            ? 'fail'
            : unknown.length
              ? 'unknown'
              : 'pass';
      return { id, status, failed, unknown };
    });
    return {
      pass:
        unexpected.length === 0 && results.every((r) => r.status === 'pass'),
      results,
      unexpected,
    };
  };
}
