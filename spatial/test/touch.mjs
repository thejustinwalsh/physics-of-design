import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const b = await chromium.launch({ channel: 'chrome' });
const records = [];
try {
  for (const width of [390, 768, 320]) {
    const p = await b.newPage({
      viewport: { width, height: width === 768 ? 1024 : 800 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const c = await p.context().newCDPSession(p);
    const send = (type, x, y) =>
      c.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x == null ? [] : [{ x, y, id: 1 }],
      });
    const start = (x, y) => send('touchStart', x, y),
      move = (x, y) => send('touchMove', x, y),
      end = () => send('touchEnd');
    await p.goto(base, { waitUntil: 'domcontentloaded' });
    p.setDefaultTimeout(5000);
    await p.waitForSelector('.hero-controls .thumb');
    await p.evaluate(async () => {
      await document.fonts.ready;
      window.events = [];
      for (const name of [
        'gotpointercapture',
        'lostpointercapture',
        'pointercancel',
        'pointerup',
      ])
        document.addEventListener(
          name,
          (e) =>
            window.events.push([name, e.pointerType, e.target.dataset?.slot]),
          true,
        );
    });
    const settle = () =>
      p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
    for (const selector of ['.hero-controls', '.p0', '.p2', '.p3']) {
      const root = p.locator(selector),
        thumb = root.locator('.thumb'),
        input = root.getByRole('slider'),
        control = root.locator('.control'),
        track = root.locator('.track');
      const val = async () => Number(await input.inputValue());
      await control.evaluate((e) =>
        e.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
      await settle();
      const a = await track.boundingBox(),
        x = (t) => a.x + a.width * t,
        y = a.y + a.height / 2;
      const sy = await p.evaluate(() => scrollY);
      const [min, max] = await input.evaluate((e) => [
        Number(e.min),
        Number(e.max),
      ]);
      const target = (t) => Math.round(min + (max - min) * t);
      await input.press('End');
      await start(x(0.4), y);
      await end();
      await settle();
      assert.ok(Math.abs((await val()) - target(0.4)) <= 1);
      const d = await thumb.boundingBox(),
        cx = d.x + d.width / 2,
        original = await val();
      await p.evaluate(() => window.events.splice(0));
      await start(cx + 17, y + 16);
      await settle();
      const held = await val();
      console.log(width, selector, 'off-center grab', original, held);
      assert.equal(held, original, 'thumb grab jumped');
      assert.ok((await control.boundingBox()).height >= 48);
      const values = [];
      for (const t of [0.55, 0.69, 0.83, 0.75, 0.6, 0.4, 0.25, 0.1]) {
        await move(x(t) + 17, y + (t > 0.5 ? -90 : 86));
        await settle();
        const v = await val();
        values.push(v);
        assert.ok(
          Math.abs(v - target(t)) <= 2,
          JSON.stringify({ width, selector, v, t, values }),
        );
        assert.equal(await p.evaluate(() => scrollY), sy);
        assert.ok(
          await control.evaluate((e) => e.hasAttribute('data-dragging')),
        );
        assert.ok(Math.abs((await track.boundingBox()).y - a.y) < 1);
      }
      await end();
      await settle();
      assert.equal(await control.getAttribute('data-dragging'), null);
      const events = await p.evaluate(() => window.events.splice(0));
      for (const name of ['gotpointercapture', 'lostpointercapture'])
        assert.ok(
          events.some(
            ([ev, type, slot]) =>
              ev === name && type === 'touch' && slot === 'slider-control',
          ),
          JSON.stringify(events),
        );
      await start(x(0.65), y - 22);
      await move(x(0.8), y + 90);
      await send('touchCancel');
      await settle();
      assert.equal(await control.getAttribute('data-dragging'), null);
      assert.ok(
        (await p.evaluate(() => window.events.splice(0))).some(
          ([ev]) => ev === 'pointercancel',
        ),
      );
      await start(x(0.22), y + 22);
      await move(x(0.62), y - 64);
      await end();
      await settle();
      assert.ok(Math.abs((await val()) - target(0.62)) <= 1);
      assert.equal(await p.evaluate(() => scrollY), sy);
      const position = await thumb.boundingBox();
      assert.ok(
        Math.abs(
          position.x +
            position.width / 2 -
            x(((await val()) - min) / (max - min)),
        ) <= 1,
      );
      if (selector === '.hero-controls') {
        const scale = await root.evaluate((el) => {
          const mat = new DOMMatrix(
            getComputedStyle(el.closest('.cover').querySelector('.head'))
              .transform,
          );
          return Math.hypot(mat.a, mat.b);
        });
        assert.ok(
          Math.abs(scale - (0.35 + (0.77 * (await val())) / 100)) < 0.001,
        );
      }
      await input.press('Home');
      await input.press('ArrowRight');
      assert.equal(await val(), min + 1);
      records.push({ width, selector, original, held, values });
    }
    // Dragging elsewhere should still scroll. Unmounting mid-drag must release the session.
    const prev = await p.evaluate(() => scrollY);
    await start(width * 0.45, 260);
    for (let y = 280; y < 440; y += 20) await move(width * 0.45, y);
    await end();
    await p.waitForFunction((s) => scrollY < s - 20, prev);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    const el = p.locator('.hero-controls .control');
    await el.evaluate((e) =>
      e.scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
    await settle();
    const box = await el.boundingBox();
    await start(box.x + 50, box.y + 20);
    await move(box.x + 80, box.y + 24);
    await p.evaluate(() => window.unmountSpatial());
    await move(box.x + 90, box.y + 28);
    await end();
    await settle();
    assert.deepEqual(errors, []);
    await p.close();
  }
  writeFileSync('.local/touch.json', JSON.stringify(records, null, 2));
} finally {
  await b.close();
}
