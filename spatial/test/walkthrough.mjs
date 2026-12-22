import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { coverPlans } from '../site/cover-plans.mjs';
import { contrastRatio } from '../lib/palette.js';
const plans = await coverPlans();
assert.deepEqual(plans[0].handoff, plans[1].handoff);
assert.equal(plans[1].tested, undefined);
assert.ok(plans[1].restored && plans[2].tested > 0);
assert.notEqual(plans[0].handoff.type.density, plans[2].handoff.type.density);
const url = process.env.SITE || 'http://127.0.0.1:4177/';
const b = await chromium.launch({ channel: 'chrome' });
try {
  const p = await b.newPage({
    viewport: { width: 1360, height: 930 },
    reducedMotion: 'no-preference',
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(6000);
  const button = (name) => p.getByRole('button', { name, exact: true });
  const choose = (name) =>
    p.locator('#walkthrough').getByRole('radio', { name, exact: true }).click();
  const cover = p.locator('#cover .cover');
  const title = p.locator('#cover-title');
  const report = p.locator('#walkthrough .checks');
  const ready = async () => {
    await p.waitForSelector('.ledger .checks[data-pass=true]');
    await p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    });
  };
  const check = async () => {
    await ready();
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    assert.equal(await p.locator('.decision [data-ok=true]').count(), 4);
    const pair = await p.locator('#cover .edition').evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.color, s.backgroundColor].map(
        (css) =>
          '#' +
          css
            .match(/\d+/g)
            .map((n) => Number(n).toString(16).padStart(2, '0'))
            .join(''),
      );
    });
    const color = contrastRatio(...pair);
    assert.ok(color >= 4.5);
    assert.ok(
      (
        await p.locator('[data-choice=Color] .reading-value').innerText()
      ).includes(color.toFixed(2)),
    );
  };
  await p.goto(url);
  await check();
  const petals = await cover
    .locator('.hero-flower .petal')
    .evaluateAll((nodes) =>
      nodes.map((el) => {
        const style = getComputedStyle(el);
        return [
          style.animationName,
          style.animationDuration,
          Math.round(parseFloat(style.animationDelay) * 1000),
        ];
      }),
    );
  assert.deepEqual(
    petals,
    [15, 12, 9].flatMap((n, tier) =>
      Array.from({ length: n }, (_, i) => [
        'flower',
        '1.48s',
        ((i * 7) % n) * 24 + tier * 60,
      ]),
    ),
  );
  assert.deepEqual(
    await p.locator('.provenance samp').allTextContents(),
    plans.map((x) => x.ref),
  );
  await button('Violet').click();
  await check();
  assert.deepEqual(await p.locator('.decision small').allTextContents(), [
    'Kept',
    'Calculated',
    'Kept',
    'Kept',
  ]);
  assert.equal(await p.locator('.press blockquote,.agent-line').count(), 0);
  await button('Quiet').click();
  await check();
  assert.equal(await cover.getAttribute('data-layout'), 'Stack');
  assert.equal(
    await cover
      .locator('.petal')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName),
    'none',
  );
  await choose('Split');
  await choose('Quick');
  await check();
  assert.equal(await cover.getAttribute('data-layout'), 'Split');
  assert.match(
    await p.locator('[data-choice=Motion] .reading-value').innerText(),
    /520ms/,
  );
  await button('Replay bloom ↻').click();
  await p.waitForFunction(() =>
    document
      .querySelector('.hero-flower .petal')
      .getAnimations()
      .some((a) => a.playState === 'running'),
  );
  await title.fill('Summer Almanac');
  await button('Save cover').click();
  await button('Original').click();
  assert.equal(await title.inputValue(), 'Night Garden');
  await p.reload();
  await ready();
  await p.setViewportSize({ width: 390, height: 850 });
  await button('Restore cover').click();
  await check();
  assert.equal(await title.inputValue(), 'Summer Almanac');
  assert.equal(await cover.getAttribute('data-layout'), 'Stack');
  assert.match(
    await p.locator('[data-choice=Layout] .reading-value').innerText(),
    /needs more room/,
  );
  assert.match(await p.locator('#cover .edition').innerText(), /CITRUS/);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForSelector('.cover[data-still=true]');
  await check();
  assert.equal(
    await cover
      .locator('.petal')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName),
    'none',
  );
  await title.fill('W'.repeat(72));
  await p.waitForSelector('.ledger .checks[data-pass=false]');
  assert.equal(await cover.locator('h2').innerText(), 'W'.repeat(72));
  await title.fill('');
  assert.ok(await button('Save cover').isDisabled());
  assert.match(await report.innerText(), /Waiting/);
  await button('Restore cover').click();
  await check();
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  for (const width of [
    320, 390, 650, 740, 741, 768, 880, 881, 960, 1024, 1440, 1920,
  ]) {
    await p.setViewportSize({ width, height: 900 });
    for (const name of ['Original', 'Violet', 'Quiet', 'Split']) {
      if (name === 'Split') await choose(name);
      else await button(name).click();
      await check();
      if (name === 'Split') {
        const inner = await cover.evaluate((el) =>
          parseFloat(getComputedStyle(el.querySelector('.composition')).width),
        );
        assert.equal(
          await cover.getAttribute('data-layout'),
          inner >= 415 ? 'Split' : 'Stack',
        );
      }
    }
    console.log('All four cover variants checked at', width);
  }
  await p.evaluate(() => window.unmountSpatial());
  await p.setViewportSize({ width: 768, height: 960 });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
