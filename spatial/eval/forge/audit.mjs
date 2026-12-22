import { briefs } from './briefs.mjs';
import { capture } from './capture.mjs';
import { root, read } from './model.mjs';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
for (const id of Object.keys(briefs))
  for (const arm of ['bare', 'guided'])
    for (const stage of ['first', 'final']) {
      const dir = join(root, id, arm, stage);
      if (
        !existsSync(join(dir, 'checks.json')) ||
        existsSync(join(dir, 'audit.json'))
      )
        continue;
      const rows = await capture(dir, briefs[id], true);
      if (
        read(join(dir, 'checks.json')).revision !==
        read(join(dir, 'audit.json')).revision
      )
        throw Error('Build changed');
      console.log(
        id,
        arm,
        stage,
        rows.map((r) => [r.pass, r.feedback, r.player, r.bottom]),
      );
    }
