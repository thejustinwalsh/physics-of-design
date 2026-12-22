import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dir = new URL('./results/', import.meta.url);
const data = JSON.parse(readFileSync(new URL('run.json', dir)));
for (const r of data.runs) {
  const code = readFileSync(
    new URL(r.id + '-' + r.arm + '-' + r.stage + '/App.tsx', dir),
  );
  assert.equal(createHash('sha256').update(code).digest('hex'), r.revision);
  assert.equal(r.checks.filter((c) => c.passed).length, r.pass);
}
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const w of [360, 820, 1440]) {
    const page = await browser.newPage({
      viewport: { width: w, height: 900 },
      hasTouch: w < 1000,
    });
    await page.goto(new URL('index.html', dir).href);
    for (const size of [360, 820, 1440]) {
      const button = page.locator('[data-w="' + size + '"]');
      if (w < 1000) await button.tap();
      else await button.press('Enter');
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      const images = await page.evaluate(async () =>
        Promise.all(
          [...document.images].map(async (i) => {
            await i.decode();
            return i.naturalWidth;
          }),
        ),
      );
      assert.deepEqual(images, Array(8).fill(size));
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      );
    }
    await page.locator('summary').first().press('Enter');
    assert.equal(await page.locator('details[open]').count(), 1);
    await page.close();
  }
  console.log(
    '8 source hashes, 24 images, 3 viewports, touch, keyboard, reveal passed',
  );
} finally {
  await browser.close();
}
