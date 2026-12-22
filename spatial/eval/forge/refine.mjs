import { briefs, prompt } from './briefs.mjs';
import { root, read, ask } from './model.mjs';
import { capture } from './capture.mjs';
import { join } from 'node:path';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const arm = process.argv[3];
for (const [id, b] of Object.entries(briefs)) {
  if (process.argv[5] && id !== process.argv[5]) continue;
  const base = join(root, id, arm),
    first = join(base, 'first'),
    final = join(base, 'final');
  if (existsSync(join(final, 'checks.json'))) continue;
  const rows = await capture(first, b);
  console.log(
    arm,
    id,
    rows.map((r) => r.pass),
  );
  if (process.argv[4] === 'capture') continue;
  const task =
    prompt(
      b,
      arm === 'guided'
        ? read(join(root, id, 'selection.json')).handoff
        : undefined,
    ) +
    '\nReview your initial implementation against these three screenshots and checks. Improve craft, hierarchy, responsive fit and usability. Preserve working behavior. Return the complete revised file only.\n' +
    JSON.stringify(rows.slice(0, 3)) +
    '\n' +
    readFileSync(join(first, 'App.tsx'), 'utf8');
  if (!existsSync(join(final, 'App.tsx'))) {
    const code = await ask(
      final,
      task,
      [360, 820, 1440].map((w) => join(first, w + '.png')),
    );
    writeFileSync(join(final, 'App.tsx'), code);
  }
  const result = await capture(final, b);
  console.log(
    arm,
    id,
    'final',
    result.map((r) => r.pass),
  );
}
