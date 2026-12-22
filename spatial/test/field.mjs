import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const url = process.env.SITE ?? 'http://127.0.0.1:4177/';
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const width of [320, 390, 820, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 915 },
        hasTouch: true,
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(8000);
      await p.goto(new URL('cases.html', url).href);
      await p.locator('#field').scrollIntoViewIfNeeded();
      assert.equal(await p.locator('blockquote,.agent-line').count(), 0);

      for (const [project, choice, action] of [
        ['Signal Press', 'Studio', 'Reserve pass'],
        ['Quiet Atlas', 'Fjord', 'Save field note'],
      ]) {
        if (project === 'Quiet Atlas')
          await p.getByRole('radio', { name: project, exact: true }).tap();
        for (const [i, stage] of ['First pass', 'Revised'].entries()) {
          const frame = p.locator(
            'iframe[title="' + project + ' ' + stage + '"]',
          );
          await frame.scrollIntoViewIfNeeded();
          const f = frame.contentFrame();
          const btn = f.getByRole('button', { name: action, exact: true });
          await btn.waitFor();
          await btn.evaluate(() => document.fonts.ready);
          const actual = () =>
            btn.evaluate((n) =>
              Math.round(
                innerHeight - n.getBoundingClientRect().bottom - scrollY,
              ),
            );
          const reading = p.locator('.field-pane output').nth(i);
          const wait = async () => {
            const slack = await actual();
            await p.waitForFunction(
              ({ i, slack }) =>
                Number(
                  document.querySelectorAll('.field-pane output')[i].dataset
                    .slack,
                ) === slack,
              { i, slack },
            );
            return slack;
          };
          const initial = await wait();
          assert.equal(initial > 0, !!i, project + ' ' + stage + ' ' + initial);
          await f.getByRole('button', { name: choice, exact: true }).tap();
          await btn.press('Enter');
          await f
            .getByText(project === 'Signal Press' ? /reserved/i : /saved/i)
            .first()
            .waitFor();
          await wait();
          assert.ok(await reading.innerText());
        }
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
        );
      }
      await p.evaluate(() => window.unmountSpatial());
      assert.deepEqual(errors, []);
      console.log(engine.name(), width, 'two live comparisons passed');
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
