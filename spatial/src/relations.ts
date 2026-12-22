// Portable, bounded projections of the original src/intervals.ts. The caller
// supplies the reference rhythm or target, never a universal harmony table.
export function gapRhythm(gaps: number[], period?: number) {
  if (
    !gaps.length ||
    gaps.length > 128 ||
    gaps.some((x) => !Number.isFinite(x) || x < 0)
  )
    throw RangeError('Supply 1–128 nonnegative gaps');
  if (
    period !== undefined &&
    (!Number.isInteger(period) || period < 1 || period * 2 > gaps.length)
  )
    throw RangeError('Need two repetitions of the authored period');
  const positive = gaps.filter((x) => x > 0).sort((a, b) => a - b);
  const base = positive[Math.floor(positive.length / 2)] ?? 1;
  const interval = (a: number, b: number) => Math.log2(a) - Math.log2(b);
  const bins = gaps.map((g) => (g ? Math.round(interval(g, base) * 4) : null));
  const entropy = (slice: typeof bins) =>
    [...new Set(slice)].reduce<number>((h, k) => {
      const p = slice.filter((x) => x === k).length / slice.length;
      return h - p * Math.log2(p);
    }, 0);
  const entropyBits = entropy(bins);
  const local = bins.map((_, i) =>
    entropy(bins.slice(Math.max(0, i - 2), i + 3)),
  );
  const peak = Math.max(...local);
  const motifs = [];
  for (let n = 2; n <= Math.min(4, Math.floor(bins.length / 2)); n++) {
    const seen = new Map<string, number[]>();
    for (let i = 0; i <= bins.length - n; i++) {
      const key = JSON.stringify(bins.slice(i, i + n));
      seen.set(key, [...(seen.get(key) ?? []), i]);
    }
    for (const starts of seen.values())
      if (starts.length > 1) motifs.push({ length: n, starts });
  }
  const breaks = period
    ? gaps.flatMap((actual, i) => {
        const expected = gaps[i % period];
        return bins[i] === bins[i % period]
          ? []
          : [
              {
                index: i,
                actual,
                expected,
                delta: actual - expected,
                octaves: actual && expected ? interval(actual, expected) : null,
              },
            ];
      })
    : undefined;
  return {
    base,
    binOctaves: 0.25,
    entropyBits,
    peakLocal: { index: local.indexOf(peak), entropyBits: peak, window: 5 },
    motifs: motifs
      .sort((a, b) => b.length - a.length || b.starts.length - a.starts.length)
      .slice(0, 3),
    ...(breaks
      ? { breakCount: breaks.length, breaks: breaks.slice(0, 8) }
      : {}),
  };
}
