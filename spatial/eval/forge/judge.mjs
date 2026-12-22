import { randomInt } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { briefs } from './briefs.mjs';
import { ask, read, root, save } from './model.mjs';
const [id, stage] = process.argv.slice(3);
const b = briefs[id];
const path = join(root, id, 'blind', stage);
mkdirSync(path, { recursive: true });
const key = join(path, 'key.json');
if (!existsSync(key))
  save(key, randomInt(2) ? ['bare', 'guided'] : ['guided', 'bare']);
const order = read(key);
for (const i of [0, 1]) {
  const dir = join(path, String(i));
  mkdirSync(dir, { recursive: true });
  if (existsSync(join(dir, 'votes.json'))) continue;
  const images = [];
  for (const [n, arm] of [order[i], order[1 - i]].entries())
    for (const w of [360, 820, 1440]) {
      const image = join(dir, (n ? 'Y' : 'X') + w + '.png');
      copyFileSync(join(root, id, arm, stage, w + '.png'), image);
      images.push(image);
    }
  const prompt = `Independently critique two anonymous UI submissions for "${b.title}". Brief: ${b.intent} ${b.copy} First THREE images are X at phone, tablet and desktop; last THREE are Y at the same sizes. Judge only visible design. Evaluate hierarchy, character, composition, readability, responsive coherence and brief fit. Do not assume interaction quality from a still. Use no tools. Reply only JSON {"winner":"X" or "Y" or "tie","x":"specific strengths and weaknesses in one sentence","y":"same","reason":"brief deciding evidence"}.`;
  const vote = JSON.parse(await ask(dir, prompt, images, 'gpt-6-astra'));
  if (!['X', 'Y', 'tie'].includes(vote.winner))
    throw Error('Unrecognized vote');
  save(join(dir, 'votes.json'), vote);
  console.log(id, stage, i, 'sealed');
}
