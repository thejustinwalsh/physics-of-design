// A common, post-study replay of the builds featured on the Apps page.
// Never overwrite the original study receipts.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { chromium, webkit } from 'playwright';
import { projects, replaySizes } from '../../site/field-projects.ts';
const root = process.env.SITE || 'http://127.0.0.1:4177/';
const probe = (
  await build({
    entryPoints: ['lib/fold.js'],
    format: 'iife',
    globalName: 'Fold',
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const results = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const project of projects) {
      for (const slug of project.final) {
        const page = await browser.newPage({ reducedMotion: 'reduce' });
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const rows = [];
        for (const [width, height] of replaySizes) {
          await page.setViewportSize({ width, height });
          await page.goto(new URL(slug + '.html', root).href);
          await page.addScriptTag({ content: probe });
          const button = page.locator(project.selector);
          await button.waitFor();
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            );
          });
          const row = await button.evaluate((el) => {
            const m = Fold.measureFold(el, { id: 'app', controls: [] });
            if (!m) throw Error('No action');
            const r = el.getBoundingClientRect();
            const corners = [0.1, 0.9].every((x) =>
              [0.15, 0.85].every((y) =>
                el.contains(
                  document.elementFromPoint(
                    r.left + r.width * x,
                    r.top + r.height * y,
                  ),
                ),
              ),
            );
            return {
              width: innerWidth,
              height: innerHeight,
              bottom: Math.round(r.bottom),
              clear: m.reachable && corners,
              pass: m.pass && corners,
            };
          });
          rows.push(row);
        }
        await page.close();
        assert.deepEqual(errors, []);
        const revision = createHash('sha256')
          .update(readFileSync('dist/' + slug + '.js'))
          .digest('hex');
        results.push({
          engine: engine.name(),
          version: browser.version(),
          slug,
          revision,
          rows,
        });
        console.log(
          engine.name(),
          slug,
          rows.map((r) => (r.pass ? 1 : 0)).join(''),
          rows.filter((r) => r.pass).length,
        );
      }
    }
  } finally {
    await browser.close();
  }
}
const receipt = 'eval/direct/app-replay.json';
if (process.argv.includes('--record'))
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n');
else {
  const recorded = JSON.parse(readFileSync(receipt));
  const summary = (data) =>
    data.map(({ engine, slug, revision, rows }) => [
      engine,
      slug,
      revision,
      rows.map((r) => [r.width, r.height, r.pass]),
    ]);
  assert.deepEqual(
    summary(results),
    summary(recorded),
    'Recheck the published app comparison',
  );
}
