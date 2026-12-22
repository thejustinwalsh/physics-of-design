import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { contrastRatio } from '../lib/palette.js';
import { tokenize } from '../site/static.mjs';
const root = process.env.SITE || 'http://127.0.0.1:4177/';
const samples = JSON.parse(await readFile('site/samples.json'));
assert.equal(
  samples.install.source,
  'npm install ./design-theory-spatial-0.1.0.tgz\nnpx design-theory init',
);
const records = [];
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  for (const width of [320, 768, 1280]) {
    const b = await engine.launch(
      engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
    );
    try {
      const page = await b.newPage({
        viewport: { width, height: 920 },
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      });
      page.setDefaultTimeout(6000);
      const errors = [],
        resources = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('response', (r) => {
        resources.push(r.url());
        if (r.status() >= 400) errors.push(r.url());
      });
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (t) => (window.copied = t) },
        }),
      );
      for (const name of [
        'guide',
        'docs',
        'theory',
        'evidence',
        'proof',
        'index',
      ]) {
        console.log(engine.name(), width, name);
        await page.goto(root + name + '.html');
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        if (name === 'theory') {
          const spacing = page.locator('#type-direction');
          const tracking = () =>
            page
              .locator('#trial')
              .evaluate(
                (e) => parseFloat(getComputedStyle(e).letterSpacing) || 0,
              );
          await spacing.selectOption('Tight');
          const tight = await tracking();
          await spacing.selectOption('Spacious');
          assert.ok((await tracking()) > tight);
          await spacing.selectOption('Balanced');
          assert.equal(await page.locator('.katex math').count(), 6);
          assert.equal(
            await page.evaluate(() => document.fonts.check('20px KaTeX_Main')),
            true,
          );
          assert.equal(
            await page
              .locator('.equation')
              .evaluateAll((items) =>
                items.every((e) => e.scrollWidth <= e.clientWidth + 1),
              ),
            true,
          );
          await page.locator('[data-ratio="1.5"]').click();
          await page.locator('[data-ratio="1.25"]').click();
          assert.match(
            await page.locator('#interval-value').innerText(),
            /0.322 octaves/,
          );
          await page.locator('#ratio').press('ArrowRight');
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            page.locator('#recipe').click(),
          ]);
          const recipe = JSON.parse(
            await readFile(await download.path(), 'utf8'),
          );
          assert.equal(recipe.ratio, 1.26);
          assert.equal(recipe.viewport, width);
          assert.equal(recipe.log2Ratio, Math.log2(recipe.ratio));
          assert.ok(
            Math.abs(
              parseFloat(recipe.heading.size) / parseFloat(recipe.body.size) -
                recipe.ratio,
            ) < 0.001,
          );
          assert.ok(recipe.heading.width > 0);
          await page.locator('#extent').press('Home');
          assert.match(await page.locator('#gap-note').innerText(), /fails/);
          await page.locator('#angle').press('ArrowRight');
          await page.locator('#golden').click();
          assert.equal(await page.locator('#angle').inputValue(), '137.508');
          await page.locator('#measure').press('End');
          await page.locator('#hue').press('Home');
          assert.match(await page.locator('#color-note').innerText(), /Text/);
        }
        if (name === 'evidence') {
          assert.match(await page.locator('#direct').innerText(), /65,948/);
          assert.deepEqual(
            await page
              .locator('.sun')
              .evaluateAll((items) =>
                items.map((el) => el.querySelectorAll('.fit').length),
              ),
            [41, 56, 64],
          );
          const snapshot = JSON.parse(
            await readFile('eval/skill/benchmark.json'),
          );
          await page.locator('.study-jump[href="#skill"]').click();
          assert.match(
            await page.locator('#skill').innerText(),
            new RegExp('in ' + snapshot.pairs.length + ' pairs'),
          );
          for (const total of [
            snapshot.baseline.total,
            snapshot.guided.total,
            snapshot.excluded
              .flatMap((e) => e.unsuccessful ?? [])
              .reduce((s, r) => s + r.total, 0),
          ].filter(Boolean)) {
            assert.ok(
              (await page.locator('main').innerText()).includes(
                total.toLocaleString('en-US'),
              ),
            );
          }
          assert.equal(await page.locator('.breakdown article').count(), 3);
          assert.equal(await page.locator('.study .metric').count(), 5);
          await page.locator('.study-jump[href="#press"]').click();
          assert.equal(await page.locator('#press .lineup img').count(), 3);
          assert.match(await page.locator('#press').innerText(), /849,927/);
          await page.locator('.study-jump[href="#orbit"]').click();
          assert.equal(await page.locator('#orbit .lineup img').count(), 4);
          const orbit = await page.request.get(root + 'orbit-results.txt');
          assert.deepEqual(
            (await orbit.json()).report,
            JSON.parse(await readFile('eval/orbit/report.json')),
          );
          for (const href of await page
            .locator('#orbit .lineup a')
            .evaluateAll((links) => links.map((a) => a.href)))
            assert.ok((await page.request.get(href)).ok());
          const press = await page.request.get(root + 'press-data.txt');
          assert.deepEqual(
            (await press.json()).usage,
            JSON.parse(await readFile('eval/press/usage.json')),
          );
          const data = await page.request.get(root + 'skill-results.txt');
          assert.deepEqual(await data.json(), snapshot);
          await page.locator('details summary').click();
          assert.equal(await page.locator('tbody tr').count(), 64);
        }
        if (name === 'proof') {
          await page.waitForFunction(() =>
            [...document.querySelectorAll('.compare output')].every((e) =>
              e.textContent.startsWith('Split'),
            ),
          );
          const panel = page.frameLocator('iframe').first();
          const save = panel.getByRole('switch', { name: 'Save' });
          await save.press('Space');
          await page.locator('[data-w="543"]').click();
          await page.waitForFunction(() =>
            [...document.querySelectorAll('.compare output')].every((e) =>
              e.textContent.startsWith('Stack'),
            ),
          );
          await page.locator('#species').fill('Field test');
          await page.locator('[data-w="544"]').click();
          await page.waitForFunction(() =>
            [...document.querySelectorAll('.compare output')].every((e) =>
              e.textContent.startsWith('Split'),
            ),
          );
          assert.equal(await save.getAttribute('aria-checked'), 'true');
          assert.equal(await panel.locator('h1').innerText(), 'Field test');
        }
        if (name === 'index') {
          await page.locator('.hero-controls').waitFor();
          await page
            .locator('.poster details, .collection-demo details')
            .evaluateAll((items) => items.forEach((e) => (e.open = true)));
          const all = await page.locator('.folio code').allTextContents();
          assert.deepEqual(
            all.sort(),
            Object.values(samples)
              .map((s) => s.source)
              .sort(),
          );
          assert.equal(
            resources.some((url) => /live-css-|emitter.wasm/.test(url)),
            false,
          );
          await page.locator('.live-code summary').click();
          await page.waitForSelector('.live-code .tk-berry');
          const get = () => page.locator('.live-code code').textContent();
          const orig = await get();
          await page.getByRole('button', { name: 'Midnight citrus' }).click();
          await page.getByRole('radio', { name: 'Dark' }).click();
          await page.waitForSelector('[data-tone=forest][data-live] .tk-leaf');
          const next = await get();
          assert.notEqual(next, orig);
          assert.deepEqual(
            await page
              .locator('.live-code code span')
              .evaluateAll((els) =>
                els.map((e) => [e.className.slice(3), e.textContent]),
              ),
            tokenize({ lang: 'css', source: next }).parts,
          );
          await page.locator('.live-code button').click();
          assert.equal(await page.evaluate(() => window.copied), next);
          const tones = await page.locator('.folio').evaluateAll((items) =>
            items.map((el) => {
              const style = getComputedStyle(el);
              return [
                'paper',
                'foreground',
                'poppy',
                'berry',
                'leaf',
                'violet',
                'lake',
                'muted',
              ].map((k) => style.getPropertyValue('--folio-' + k).trim());
            }),
          );
          for (const [bg, ...colors] of tones)
            for (const c of colors)
              assert.ok(contrastRatio(bg, c) >= 4.5, c + ' on ' + bg);
        }
        if (['index', 'guide', 'evidence'].includes(name))
          assert.ok(
            await page.locator('a[href="./night-signal.html"]').count(),
          );
        const blocks = page.locator('.folio');
        const count = await blocks.count();
        assert.equal(
          count,
          { guide: 5, docs: 12, proof: 1, index: 10 }[name] ?? 0,
        );
        if (count) {
          assert.equal(
            await blocks.evaluateAll((els) =>
              els.every(
                (e) =>
                  e.querySelectorAll('code span').length > 1 &&
                  e.querySelector('pre').scrollWidth <=
                    e.querySelector('pre').clientWidth + 1,
              ),
            ),
            true,
          );
          await blocks.first().locator('button').click();
          assert.equal(
            await page.evaluate(() => window.copied),
            await blocks.first().locator('code').textContent(),
          );
        }
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        assert.deepEqual(errors, []);
        records.push({
          engine: engine.name(),
          version: b.version(),
          width,
          name,
          count,
        });
      }
      await page.close();
    } finally {
      await b.close();
    }
  }
}
await writeFile('.local/pages.json', JSON.stringify(records, null, 2) + '\n');
