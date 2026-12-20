import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
  );
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 940 });
      await page.goto(
        (process.env.SITE || 'http://127.0.0.1:4177/') + 'evidence.html#signal',
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.querySelectorAll('.lineup img')].map((e) => {
            e.loading = 'eager';
            return e.decode();
          }),
        );
      });
      const facts = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        frames: Array.from(document.querySelectorAll('.lineup article')).map(
          (e) => [e.offsetWidth, e.scrollWidth],
        ),
        links: Array.from(document.querySelectorAll('#signal .lineup a')).map(
          (e) => e.getAttribute('href'),
        ),
        press: Array.from(document.querySelectorAll('#press .lineup a')).map(
          (a) => a.getAttribute('href'),
        ),
        token: document.querySelector('#signal').innerText.includes('250,452'),
      }));
      console.log(engine.name(), width, facts.frames);
      assert.equal(facts.width, width);
      assert.deepEqual(facts.links, [
        './signal-river.html',
        './signal-pulse.html',
        './signal-glass.html',
      ]);
      assert.ok(facts.frames.every(([box, content]) => box + 1 >= content));
      assert.ok(facts.token);
      assert.deepEqual(
        facts.press,
        ['sienna', 'umber', 'cobalt'].flatMap((k) => [
          './press-' + k + '.html',
          './press-' + k + '-first.html',
        ]),
      );
      for (const href of facts.press)
        assert.ok(
          (await page.request.get(new URL(href, page.url()).href)).ok(),
        );
      assert.deepEqual(errors, []);
    }
  } finally {
    await browser.close();
  }
}
