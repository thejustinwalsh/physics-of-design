// Probe both sides of the height switches, independent of the scored trial.
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const engine = process.env.WEBKIT ? webkit : chromium;
const browser = await engine.launch(
  engine === chromium ? { channel: 'chrome' } : {},
);
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(
    (process.env.SITE || 'http://127.0.0.1:4177/') +
      'press-cobalt-repair.html?long',
  );
  const slider = page.getByTestId('offset');
  await slider.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await slider.press('ArrowRight');
  await page.evaluate(() => window.scrollTo(0, 0));
  const facts = () =>
    page.evaluate(() => {
      const b = document.querySelector('[data-testid="book-b"]');
      const r = b.closest('.slot').getBoundingClientRect();
      return {
        booking: document
          .querySelector('.grid')
          .firstElementChild.classList.contains('booking'),
        fits: r.top >= 0 && r.bottom <= innerHeight,
        overflow: document.documentElement.scrollWidth > innerWidth,
        value: document.querySelector('input').value,
      };
    });
  let changes = 0,
    last;
  for (const height of [
    634, 635, 636, 640, 685, 686, 687, 700, 719, 720, 721, 739, 740, 741, 810,
    900, 640,
  ]) {
    await page.setViewportSize({ width: 320, height });
    await page.waitForTimeout(130);
    const now = await facts();
    await page.waitForTimeout(70);
    assert.deepEqual(await facts(), now);
    assert.equal(now.value, '51');
    assert.equal(now.overflow, false);
    assert.equal(now.fits, true, 'row at ' + height);
    if (last !== undefined && now.booking !== last) changes++;
    last = now.booking;
  }
  assert.ok(changes >= 2);
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    '17 heights,',
    changes,
    'order switches, stable row and retained slider state',
  );
} finally {
  await browser.close();
}
