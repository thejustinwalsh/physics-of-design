import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const evidence = [];
await mkdir('.local', { recursive: true });
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  for (const width of [320, 390, 768, 1024, 1440, 2000]) {
    const browser = await engine.launch(
      engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
    );
    try {
      const reducedMotion =
        width === 768 || width === 320 ? 'reduce' : 'no-preference';
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion,
      });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(base);
      await page.waitForSelector('.book-title');
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        controls: window.agent.snapshot().map((e) => e.label),
        motion: getComputedStyle(document.querySelector('.hero-flower .petal'))
          .animationName,
      }));
      console.log(engine.name(), width, result.width, result.motion);
      assert.equal(result.width, width);
      assert.ok(result.controls.includes('Bloom'));
      assert.equal(result.motion === 'none', reducedMotion === 'reduce');
      const center = async (selector) => {
        await page
          .locator(selector)
          .evaluate((el) =>
            el.scrollIntoView({ block: 'center', behavior: 'instant' }),
          );
      };
      const check = async () =>
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
      await page.getByRole('button', { name: 'Midnight citrus' }).click();
      await page.getByRole('radio', { name: 'Dark' }).click();
      await page.getByRole('switch', { name: /Raise text/ }).press('Space');
      await page.getByRole('radio', { name: 'Triad' }).click();
      assert.match(await page.locator('.audit').innerText(), /16 of 16/);
      assert.ok(result.controls.includes('Phrase or CSS color'));
      await page.evaluate(() =>
        window.agent.act({
          steps: [
            {
              ref: 'Phrase or CSS color',
              action: 'setValue',
              args: ['Moss rose'],
            },
          ],
        }),
      );
      assert.equal(await page.locator('#seed').inputValue(), 'Moss rose');
      await page.locator('#seed').fill('oklch(0.68 0.21 141)');
      await page.locator('#seed').press('Enter');
      await page.waitForFunction(() =>
        document.querySelector('.book-title').textContent.startsWith('oklch'),
      );
      await page.locator('.audit summary').click();
      assert.equal(await page.locator('tbody tr').count(), 16);
      await check();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByText('Export CSS ↓').click(),
      ]);
      const css = await (
        await import('node:fs/promises')
      ).readFile(await download.path(), 'utf8');
      assert.match(css, /data-theme="dark"/);
      await page.locator('.book button').click();
      await page.getByRole('radio', { name: 'Light' }).click();
      assert.equal(
        await page.locator('.book button').getAttribute('aria-pressed'),
        'true',
      );
      await page
        .locator('#title')
        .fill('A very long title for the wildflower printer');
      await page.waitForFunction(
        () => parseFloat(document.querySelector('.sample').style.fontSize) < 80,
      );
      await page
        .getByRole('switch', { name: 'Newsreader Italic' })
        .press('Space');
      await check();
      await page.getByText('Replay ↻').click();
      assert.equal(await page.getByText('Reused', { exact: true }).count(), 3);
      await page.getByText('Change width').click();
      assert.equal(await page.getByText('Reused', { exact: true }).count(), 2);
      await page.getByText('Run checks ↗').click();
      assert.equal(await page.locator('[data-status=pass]').count(), 3);
      await page.getByLabel('Test label').fill('W'.repeat(60));
      assert.equal(await page.locator('[data-status=stale]').count(), 3);
      await page.getByText('Run checks ↗').click();
      assert.ok((await page.locator('[data-status=fail]').count()) > 0);
      await page.locator('.poster summary').first().click();
      await check();
      if ([390, 768, 1440].includes(width)) {
        for (const selector of ['.hero-controls', '.p0', '.p2', '.p3']) {
          const track = selector + ' .track';
          await center(track);
          const a = await page.locator(track).boundingBox();
          const x = a.x + 0.05 * a.width,
            y = a.y + 1;
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(a.x + a.width * 0.92, y, { steps: 16 });
          const b = await page.locator(track).boundingBox();
          await page.mouse.up();
          assert.ok(
            Math.abs(a.y - b.y) < 1.1 && Math.abs(a.x - b.x) < 1.1,
            selector + ' track moved ' + JSON.stringify({ a, b }),
          );
          const slider = page.locator(selector).getByRole('slider');
          await slider.press('Home');
          await slider.press('ArrowRight');
          const state = await slider.evaluate((el) => [
            Number(el.value),
            Number(el.min),
            Number(el.step),
          ]);
          assert.equal(state[0], state[1] + state[2]);
        }
        await page.evaluate(() =>
          window.agent.act({
            steps: [{ ref: 'Bloom', action: 'setValue', args: [65] }],
          }),
        );
        await page.waitForFunction(
          () =>
            document.querySelector('.hero-controls output').textContent ===
            '65%',
        );
        const box = await page.locator('.region').boundingBox();
        assert.ok(
          Math.abs(
            parseFloat(await page.locator('.region output').innerText()) -
              box.width,
          ) < 0.15,
        );
      }
      assert.equal(await page.locator('.decision-readout output').count(), 6);
      const order = page.locator('.order');
      const measure = () =>
        order.evaluate((el) => ({
          min: Number(el.dataset.min),
          mode: el.dataset.mode,
          width: el.clientWidth,
          overflow: el.scrollWidth - el.clientWidth,
        }));
      await page.locator('.p0').getByRole('slider').press('End');
      const plateau = await measure();
      assert.equal(plateau.mode, 'inline');
      assert.equal(await page.locator('#field,#examples').count(), 0);
      const testEdge = page.locator('.test-edge button');
      await testEdge.click();
      const below = await measure();
      assert.equal(below.mode, 'split');
      assert.equal(below.width, plateau.min - 1);
      await testEdge.click();
      const edge = await measure();
      assert.equal(edge.mode, 'inline');
      assert.equal(edge.width, plateau.min);
      assert.equal(edge.overflow, 0);
      await page.getByRole('button', { name: 'Try longer' }).click();
      const next = await measure();
      assert.ok(next.min > plateau.min + 80);
      assert.equal(next.mode, next.width >= next.min ? 'inline' : 'split');
      assert.equal(next.overflow, 0);
      await page.getByLabel('Flower name').fill('W'.repeat(28));
      await page.locator('.p0').getByRole('slider').press('Home');
      assert.equal((await measure()).mode, 'split');
      const bounds = await order.boundingBox();
      const controls = await page.locator('.p0 .tray').boundingBox();
      assert.ok(bounds.y + bounds.height + 27 <= controls.y);
      assert.equal((await measure()).overflow, 0);
      await order.getByRole('button').click();
      assert.equal(
        await order.getByRole('button').getAttribute('aria-pressed'),
        'true',
      );
      await check();
      await page.evaluate(() => window.unmountSpatial());
      await page.setViewportSize({ width: width + 8, height: 700 });
      assert.equal(await page.locator('#root *').count(), 0);
      assert.deepEqual(errors, []);
      evidence.push({
        engine: engine.name(),
        version: browser.version(),
        width,
        reducedMotion,
        ...result,
        plateau,
        below,
        edge,
        next,
      });
      await page.close();
    } finally {
      await browser.close();
    }
  }
}
await writeFile('.local/site.json', JSON.stringify(evidence, null, 2));
