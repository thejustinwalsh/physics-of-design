// Pull only the displayed counts into the site. The original studies retain
// the browser receipts, source digests and individual model runs.
import { projects, replaySizes } from './field-projects.ts';
import { readFile, copyFile } from 'node:fs/promises';

export async function fieldResults() {
  const read = async (file) =>
    JSON.parse(await readFile('eval/' + file + '.json', 'utf8'));
  const [{ runs }, press, orbit, festival] = await Promise.all([
    read('direct/results/run'),
    read('press/chromium'),
    read('orbit/stress'),
    read('sol/chrome'),
  ]);
  const replay = await read('direct/app-replay');
  await copyFile('eval/direct/app-replay.json', 'dist/app-replay.txt');
  const reach = {};
  const sizes = JSON.stringify(replaySizes);
  for (const slug of projects.flatMap((p) => p.final)) {
    const pair = replay.filter((record) => record.slug === slug);
    if (
      pair
        .map((r) => r.engine)
        .sort()
        .join() !== 'chromium,webkit' ||
      pair.some(
        (r) =>
          r.revision !== pair[0].revision ||
          JSON.stringify(r.rows.map(({ width, height }) => [width, height])) !==
            sizes,
      )
    )
      throw Error('Incomplete browser comparison for ' + slug);
  }
  for (const record of replay) {
    const hits = record.rows.map((r) => r.pass);
    if (
      reach[record.slug] &&
      JSON.stringify(reach[record.slug]) !== JSON.stringify(hits)
    )
      throw Error(
        'Browser results differ. Show both engines for ' + record.slug,
      );
    reach[record.slug] = hits;
  }
  const stages = ['first', 'final'];
  const direct = (id) =>
    ['bare', 'guided'].map((arm) =>
      stages
        .map((stage) => {
          const r = runs.find(
            (row) => row.id === id && row.arm === arm && row.stage === stage,
          );
          return r.visible + ' / ' + r.rows.length;
        })
        .join(' → '),
    );
  const workshop = ['sienna', 'cobalt'].map((key) =>
    stages
      .map((stage) => {
        const { cases } = press.find((r) => r.key === key && r.stage === stage);
        return cases.filter((c) => c.action).length + ' / ' + cases.length;
      })
      .join(' → '),
  );
  return {
    reach,
    original: {
      signal: direct('signal'),
      drift: direct('drift'),
      workshop,
      orbit: ['ariel', 'io'].map((key) => {
        const { cases } = orbit.records[key];
        return cases.filter((c) => c.pass).length + ' / ' + cases.length;
      }),
      festival: ['river', 'glass'].map((key) => {
        const { geometry } = festival.find((r) => r.key === key);
        return [390, 768, 1440]
          .map((w) => geometry.find((g) => g.name === String(w)).visibleRows)
          .join(' · ');
      }),
    },
  };
}
