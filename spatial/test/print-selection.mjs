import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const site = process.env.SITE || 'http://127.0.0.1:4177/';
// Track the actual targets in screen coordinates. A stable host iframe can
// still contain a completely different layout or jump back to scrollY=0.
function track() {
  const frame = document.querySelector('#layout iframe');
  const doc = frame.contentDocument;
  const view = frame.contentWindow;
  const buttons = [...doc.querySelectorAll('.print-list button')];
  const mode = view.printReport.current.id;
  function boxes() {
    const rect = frame.getBoundingClientRect();
    const scale = rect.width / frame.offsetWidth;
    return buttons.map((button) => {
      const r = button.getBoundingClientRect();
      return [
        rect.x + scale * r.x,
        rect.y + scale * r.y,
        scale * r.width,
        scale * r.height,
      ];
    });
  }
  const initial = boxes();
  let id,
    count = 0,
    max = 0;
  function sample() {
    count++;
    if (
      view.printReport.current.id !== mode ||
      buttons.some((b) => !b.isConnected)
    )
      max = Infinity;
    const now = boxes().flat();
    initial
      .flat()
      .forEach((v, i) => (max = Math.max(max, Math.abs(now[i] - v))));
    id = requestAnimationFrame(sample);
  }
  sample();
  window.stopTracking = () => {
    cancelAnimationFrame(id);
    return { count, max };
  };
  return initial.map(([x, y, w, h]) => [x + w / 2, y + h / 2]);
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const [width, height, mode] of [
      [1440, 960, 'Triptych'],
      [820, 1180, 'Spread'],
      [390, 844, 'Portrait'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: true,
        reducedMotion: width === 820 ? 'reduce' : 'no-preference',
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(7000);
      // Regression: the first hit test can fail before the iframe becomes
      // interactive. The blocked control must fail verification without
      // sending the thumbnail column to a different row.
      if (width === 1440)
        await page.route('**/prints.css', async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body:
              (await response.text()) +
              'body:after{content:"";position:fixed;inset:0;z-index:50}',
          });
        });
      await page.goto(site);
      await page.waitForSelector('#layout .record output');
      const iframe = page.locator('#layout iframe');
      const frame = await (await iframe.elementHandle()).contentFrame();
      assert.equal(
        await frame.evaluate(() => window.printReport.current.id),
        mode,
      );
      if (width === 1440) {
        assert.equal(
          await frame.evaluate(() => window.printReport.pass),
          false,
        );
        await frame.addStyleTag({ content: 'body:after{content:none;}' });
      }
      for (const long of [false, true]) {
        if (long)
          await page
            .getByRole('button', { name: 'Long title', exact: true })
            .click();
        await iframe.evaluate((el) =>
          el.scrollIntoView({ behavior: 'instant', block: 'center' }),
        );
        await frame.evaluate(() =>
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: 'instant',
          }),
        );
        if (width === 390) assert.ok(await frame.evaluate(() => scrollY > 0));
        const centers = await page.evaluate(track);
        for (const index of [1, 2, 0]) {
          const [x, y] = centers[index];
          const button = frame.locator('.print-list button').nth(index);
          if (index === 0) await button.press('Space');
          else if (width === 390) await page.touchscreen.tap(x, y);
          else {
            await page.mouse.move(x, y, { steps: 5 });
            await page.mouse.down();
            await page.mouse.up();
          }
          await frame.waitForFunction(
            (i) => window.printReport.edition.index === i,
            index,
          );
          await page.evaluate(
            () =>
              new Promise((done) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => done()),
                ),
              ),
          );
          assert.equal(await button.getAttribute('aria-pressed'), 'true');
          assert.equal(
            await frame.evaluate(() => window.printReport.pass),
            true,
          );
          assert.equal(
            await frame.evaluate(() => window.printReport.edition.long),
            long,
          );
          assert.equal(
            await frame.evaluate(
              () => document.querySelectorAll('.print-room').length,
            ),
            1,
          );
        }
        const result = await page.evaluate(() => window.stopTracking());
        console.log(engine.name(), width, long ? 'long' : 'short', result);
        assert.ok(result.count >= 6 && result.max <= 0.5);
      }
      await page.evaluate(() => window.unmountSpatial());
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
