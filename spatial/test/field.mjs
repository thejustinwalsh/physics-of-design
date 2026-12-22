import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { projects, devices, viewports } from '../site/field-projects.ts';
import { createTheme } from '../lib/theme.js';
import { readFileSync } from 'node:fs';
const url = process.env.SITE ?? 'http://127.0.0.1:4177/';
const results = JSON.parse(readFileSync('eval/direct/app-replay.json'));
const theme = createTheme('cobalt poppy');
async function verifyPalette(frame, slug) {
  const style = frame.locator('#signal-inks');
  if (!/^case-signal-(first|final)$/.test(slug)) {
    assert.equal(await style.count(), 0);
    return;
  }
  const colors = await style.evaluate((el) => {
    // Compare the very same DOM with and without the published color sheet.
    const boxes = () =>
      Array.from(document.querySelectorAll('.signal *:not(style)'), (el) => {
        const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = el;
        return [offsetLeft, offsetTop, offsetWidth, offsetHeight];
      });
    const before = boxes();
    el.sheet.disabled = true;
    const original = boxes();
    el.sheet.disabled = false;
    if (JSON.stringify(before) !== JSON.stringify(original))
      throw Error('Palette changed geometry');
    const read = (selector, key = 'color') =>
      getComputedStyle(document.querySelector(selector))[key];
    return [
      read('.signal', 'backgroundColor'),
      read('h1'),
      read('.ticket-paper', 'backgroundColor'),
      read('.reserve', 'backgroundColor'),
      read('.reserve'),
      ...Array.from(
        document.querySelectorAll('.poster ellipse[stroke^="#"]'),
        (el) => getComputedStyle(el).stroke,
      ),
    ];
  });
  const t = theme.tokens;
  const ribbons = slug.endsWith('-first')
    ? [t.focus, t.action, t.focus]
    : [t.action, t.focus, t.accent];
  assert.deepEqual(
    colors,
    [t.canvas, t.action, t.surface, t.accent, t.onAction, ...ribbons].map(
      (hex) =>
        'rgb(' +
        hex
          .slice(1)
          .match(/../g)
          .map((s) => parseInt(s, 16))
          .join(', ') +
        ')',
    ),
  );
}
async function exercise(f, id, index) {
  const get = (name) => f.getByRole('button', { name, exact: true });
  if (id === 'signal') {
    await get('Studio').tap();
    await get('Reserve pass').press('Enter');
    await f
      .getByText(/Reserved.*Studio/i)
      .first()
      .waitFor();
    assert.match(await f.locator('body').innerText(), /45/);
  } else if (id === 'drift') {
    await get('Fjord').tap();
    await f.getByRole('button', { name: /^Play / }).click();
    await f.getByRole('button', { name: /^Pause / }).click();
    await f.locator('textarea').click();
    await f.locator('textarea').fill('Fjord ' + index);
    await get('Save field note').press('Enter');
    await f
      .getByText(/Saved.*Fjord/i)
      .first()
      .waitFor();
  } else if (id === 'workshop') {
    const slider = f.getByTestId('offset');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '51');
    await f.getByTestId('book-b').tap();
    assert.match(await f.getByTestId('confirmation').innerText(), /12:30/);
    await f.getByTestId('back').tap();
  } else if (id === 'orbit') {
    await f.getByTestId('nav-atlas').tap();
    await f.getByLabel('Search sky').fill('Orion');
    await f.getByTestId('pick-b').press('Enter');
    const save = f.getByTestId('screen-object').getByTestId('primary');
    await save.press('Enter');
    await f.locator('[data-testid="primary"][aria-pressed="true"]').waitFor();
    await f.getByTestId('nav-saved').tap();
    assert.match(await f.getByTestId('screen-saved').innerText(), /orion/i);
    await f.getByTestId('nav-session').tap();
    await f.getByTestId('screen-session').getByTestId('primary').press('Enter');
    await f.getByTestId('confirmed').waitFor();
  } else {
    await f.getByTestId('search').fill('Soft Circuit');
    await f.getByTestId('pick-s2').tap();
    assert.match(await f.getByTestId('feature').innerText(), /soft circuit/i);
    await f.getByTestId('save-s2').click();
    await f.getByTestId('saved').click();
    assert.equal(
      await f.getByTestId('save-s2').getAttribute('aria-pressed'),
      'true',
    );
  }
}
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const width of [390, 1440, 320, 820]) {
      const p = await browser.newPage({
        viewport: { width, height: 915 },
        hasTouch: true,
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      });
      p.setDefaultTimeout(7000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(new URL('cases.html', url).href);
      const radio = (name) => p.getByRole('radio', { name, exact: true });
      const panes = p.locator('.field-pane');
      const mobile = width <= 710;
      const show = async (index) => {
        if (!mobile) return;
        const toggle = radio(index ? 'B · With' : 'A · Without');
        await toggle.tap();
        assert.equal(await panes.nth(index).isVisible(), true);
        assert.equal(await panes.nth(1 - index).isVisible(), false);
      };
      let pairs = 0;
      for (const project of projects) {
        await p.locator('.field-select select').selectOption(project.id);
        const stages = project.first
          ? [project.final, project.first]
          : [project.final];
        for (const pair of stages) {
          if (project.first)
            await radio(
              pair === project.first ? 'First pass' : 'Revised',
            ).tap();
          for (const [index, slug] of pair.entries()) {
            await show(index);
            const pane = panes.nth(index);
            const src = './' + slug + '.html';
            assert.equal(await pane.locator('a').getAttribute('href'), src);
            assert.equal(await pane.locator('iframe').getAttribute('src'), src);
            const f = pane.locator('iframe').contentFrame();
            const button = f.locator(project.selector);
            await button.waitFor();
            await button.evaluate(() => document.fonts.ready);
            const check = async () => {
              await p.waitForFunction(
                ({ index, selector }) => {
                  const pane = document.querySelectorAll('.field-pane')[index],
                    win = pane.querySelector('iframe').contentWindow;
                  const el = win.document.querySelector(selector);
                  return (
                    el &&
                    Number(pane.querySelector('output').dataset.slack) ===
                      Math.round(
                        win.innerHeight -
                          el.getBoundingClientRect().bottom -
                          win.scrollY,
                      )
                  );
                },
                { index, selector: project.selector },
              );
            };
            await verifyPalette(f, slug);
            await check();
            if (width === 390 || width === 1440) {
              console.log(engine.name(), width, slug);
              await pane
                .locator('iframe')
                .evaluate((el) =>
                  el.scrollIntoView({ behavior: 'instant', block: 'center' }),
                );
              await exercise(f, project.id, index);
              await check();
            }
          }
          if (mobile) {
            const rect = await panes.nth(1).locator('iframe').boundingBox();
            await show(0);
            const next = await panes.nth(0).locator('iframe').boundingBox();
            assert.equal(rect.width, next.width);
            assert.equal(rect.height, next.height);
            if (project.id === 'drift' && width === 390)
              assert.equal(
                await panes
                  .first()
                  .locator('iframe')
                  .contentFrame()
                  .locator('textarea')
                  .inputValue(),
                'Fjord 0',
              );
          }
          if (width === 820 || width === 320) {
            for (const i of [1, 2, 0]) {
              await radio(devices[i]).tap();
              await p.waitForFunction(
                ([w, h]) =>
                  [...document.querySelectorAll('.field-window iframe')].every(
                    (f) =>
                      f.contentWindow.innerWidth === w &&
                      f.contentWindow.innerHeight === h,
                  ),
                viewports[i],
              );
            }
          }
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
            0,
          );
          pairs++;
        }
      }
      assert.equal(pairs, 8);
      const stats = p.locator('.reach-strip');
      assert.equal(await stats.count(), 10);
      for (const [i, slug] of projects.flatMap((p) => p.final).entries()) {
        const hits = results
          .find((r) => r.slug === slug && r.engine === engine.name())
          .rows.map((r) => r.pass);
        assert.deepEqual(
          await stats
            .nth(i)
            .locator('i')
            .evaluateAll((ns) => ns.map((n) => n.dataset.hit === 'true')),
          hits,
        );
      }
      await p.locator('.field-original summary').click();
      assert.equal(await p.locator('.field-original [role=cell]').count(), 10);
      if (width === 390) {
        const keys = await p.evaluate(() =>
          Object.keys(localStorage).filter((k) => k.startsWith('case-')),
        );
        assert.equal(keys.length, 8);
      }
      await p.evaluate(() => window.unmountSpatial());
      assert.equal(await p.locator('iframe').count(), 0);
      assert.deepEqual(errors, []);
      console.log(engine.name(), width, pairs, 'live pairs passed');
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
