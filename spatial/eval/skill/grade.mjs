import { extraDevice } from './exploratory.mjs';
import { build } from 'esbuild';
import { chromium, webkit } from 'playwright';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { probes } from './probes.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const cases = JSON.parse(
  await readFile('skills/design-theory/evals/evals.json'),
).evals;
const root = process.argv[2];
const jobs = [];
if (root) {
  for (const cohort of await readdir(root)) {
    if (!/^[A-Z]$/.test(cohort)) continue;
    for (const { name } of cases)
      for (const arm of ['without_skill', 'with_skill']) {
        const dir = join(root, cohort, name, arm);
        const timing = await readFile(join(dir, 'timing.json'), 'utf8').catch(
          () => null,
        );
        if (!timing || JSON.parse(timing).exit !== 0) continue;
        const file = join(dir, 'outputs', 'solution.mjs');
        jobs.push({ name, dir, file, cohort, arm, rows: [] });
      }
  }
  assert.ok(jobs.length, 'No completed runs');
} else {
  for (const { name } of cases)
    for (const arm of ['positive', 'negative'])
      jobs.push({ name, file: 'eval/skill/control.mjs', arm, rows: [] });
}
for (const job of jobs) {
  const contents =
    job.arm === 'negative'
      ? 'export function view(){return {}}; export async function styleHeading(){return {}}; export function makeSession(){return ()=>({pass:true})}'
      : await readFile(job.file, 'utf8');
  job.hash = createHash('sha256').update(contents).digest('hex');
  const bundle = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    format: 'iife',
    globalName: 'Candidate',
    write: false,
    plugins: [
      {
        name: 'allowed-imports',
        setup(b) {
          // Observe execution, including calls made during module initialization.
          b.onLoad(
            {
              filter:
                /[\\/]lib[\\/](layout|debug|type|palette|decisions|verify)\.js$/,
            },
            async ({ path }) => {
              const source = await readFile(path, 'utf8');
              return {
                contents: source.replace(
                  /export function (\w+)\([^)]*\) \{/g,
                  (start, key) =>
                    start +
                    'globalThis.sdkCalls["' +
                    key +
                    '"]=(globalThis.sdkCalls["' +
                    key +
                    '"]||0)+1;',
                ),
              };
            },
          );
          b.onResolve({ filter: /.*/ }, (args) => {
            if (
              args.importer === '<stdin>' &&
              !/^@design-theory\/spatial(\/(layout|type|palette|decisions|debug|verify|theme|motion))?$/.test(
                args.path,
              )
            )
              throw Error('Unsupported import');
          });
        },
      },
    ],
  });
  job.source = bundle.outputFiles[0].text;
}
for (const engine of [chromium, webkit]) {
  for (const job of jobs) {
    const browser = await engine.launch(
      engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
    );
    try {
      const context = await browser.newContext({
        offline: true,
        serviceWorkers: 'block',
      });
      await context.route('**/*', (r) => r.abort());
      const page = await context.newPage();
      try {
        await page.evaluate(() => {
          globalThis.sdkCalls = {};
        });
        await page.addScriptTag({ content: job.source });
        const rows = await page.evaluate(probes, job.name);
        job.calls ??= {};
        job.calls[engine.name()] = await page.evaluate(
          () => globalThis.sdkCalls,
        );
        if (job.name === 'release') {
          job.exploratory ??= {};
          job.exploratory[engine.name()] = await page.evaluate(extraDevice);
        }
        job.rows.push(
          ...rows.map((row) => ({
            ...row,
            engine: engine.name(),
            version: browser.version(),
          })),
        );
      } finally {
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
}
for (const job of jobs) {
  const passed = job.rows.filter((r) => r.pass).length;
  const total = job.rows.length;
  console.log(job.cohort || 'control', job.name, job.arm, passed, total);
  if (!root) {
    if (job.arm === 'positive' && passed !== total)
      console.error(job.rows.filter((r) => !r.pass));
    if (job.arm === 'positive')
      for (const calls of Object.values(job.calls))
        for (const key of {
          inspector: ['createLayout', 'inspectLayout'],
          headline: ['fitText', 'solveRole'],
          release: ['createDecisions', 'createVerification'],
        }[job.name])
          assert.ok(calls[key] > 0, key);
    assert.equal(passed, job.arm === 'positive' ? total : 0);
  } else {
    await writeFile(
      join(job.dir, 'grading.json'),
      JSON.stringify(
        {
          sha256: job.hash,
          calls: job.calls,
          exploratory: job.exploratory,
          passed,
          total,
          expectations: job.rows,
        },
        null,
        2,
      ) + '\n',
    );
  }
}
