// Fresh independent task directories. Do not send product source or evaluation checks to the control.
import {
  mkdir,
  writeFile,
  readFile,
  copyFile,
  mkdtemp,
} from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { createInterface } from 'node:readline';
const root = await mkdtemp(path.join(os.tmpdir(), 'spatial-pair-'));
console.log(root);
const prompt = await readFile('eval/prompt.txt', 'utf8');
const pkg = JSON.parse(await readFile('package.json'));
const archive = execFileSync('npm', ['pack', '--silent'], {
  encoding: 'utf8',
}).trim();
for (const arm of ['base', 'plus']) {
  const cwd = path.join(root, arm);
  await mkdir(cwd);
  const dependencies = {
    ...pkg.peerDependencies,
    react: '19.2.0',
    'react-dom': '19.2.0',
    esbuild: pkg.devDependencies.esbuild,
  };
  if (arm === 'plus') {
    await copyFile(archive, path.join(cwd, 'companion.tgz'));
    dependencies[pkg.name] = 'file:./companion.tgz';
  }
  await writeFile(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      private: true,
      dependencies,
      scripts: {
        build: 'esbuild App.tsx --bundle --outfile=app.js --jsx=automatic',
      },
    }),
  );
  await writeFile(
    path.join(cwd, 'App.tsx'),
    'export default function App(){return null}\n',
  );
  execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd });
}
await Promise.all(
  ['base', 'plus'].map(async (arm) => {
    const cwd = path.join(root, arm);
    const start = Date.now();
    const child = spawn(
      'codex',
      [
        'exec',
        '--ignore-user-config',
        '--ephemeral',
        '--skip-git-repo-check',
        '--json',
        '-s',
        'workspace-write',
        '-c',
        'model_reasoning_effort="medium"',
        prompt +
          (arm === 'plus'
            ? ' Use the installed @design-theory/spatial companion. Its README contains examples.'
            : ''),
      ],
      { cwd, stdio: ['ignore', 'pipe', 'inherit'] },
    );
    const done = new Promise((resolve) => child.on('exit', resolve));
    const usage = [];
    for await (const line of createInterface({ input: child.stdout })) {
      await writeFile(path.join(root, arm + '.jsonl'), line + '\n', {
        flag: 'a',
      });
      const event = JSON.parse(line);
      if (event.usage) usage.push(event.usage);
      if (event.type === 'error')
        console.log(arm, event.message?.slice(0, 190));
    }
    const code = await done;
    const summary = { arm, code, elapsedMs: Date.now() - start, usage };
    console.log(summary);
    await writeFile(path.join(root, arm + '.json'), JSON.stringify(summary));
    if (code) process.exitCode = 1;
  }),
);
