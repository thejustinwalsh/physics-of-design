import { chromium, webkit } from 'playwright';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { inspectFolds } from '../../lib/layout.js';
import { compile, arms } from './build.mjs';
const dir = '.local/press';
await mkdir(dir, { recursive: true });
const engine = process.env.WEBKIT ? webkit : chromium;
const results = [];
const rows = JSON.parse(await readFile('eval/press/data.json')).slots;
const longTitle =
  'Experimenting with Colour, Paper and Overprinted Botanical Forms';
const widths = [
  [320, 640],
  [390, 844],
  [768, 900],
  [1024, 768],
  [1600, 950],
];
const root = process.env.SITE || 'http://127.0.0.1:4177/';
const repair = !!process.env.REPAIR;
for (const key of repair ? ['cobalt'] : arms)
  for (const stage of repair ? ['repair'] : ['first', 'final']) {
    const { name, hash } = await compile(key, stage);
    const browser = await engine.launch(
      engine === chromium ? { channel: 'chrome' } : {},
    );
    const record = {
      key,
      stage,
      hash,
      engine: engine.name(),
      version: browser.version(),
      cases: [],
      errors: [],
    };
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(4500);
      page.on('pageerror', (e) => record.errors.push(e.message));
      await page.route('**/*', (route) =>
        new URL(route.request().url()).origin === new URL(root).origin
          ? route.continue()
          : route.abort(),
      );
      const get = (id) => page.getByTestId(id);
      for (const changed of [false, true]) {
        await page.emulateMedia({
          reducedMotion: changed ? 'reduce' : 'no-preference',
        });
        if (changed)
          await page.addInitScript((title) => {
            window.testTitle = title;
          }, longTitle);
        await page.goto(root + name + '.html?test');
        await get('book-b').waitFor();
        for (const [width, height] of widths) {
          const id = width + (changed ? '-long' : '');
          await page.setViewportSize({ width, height });
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(250);
          const facts = await page.evaluate(
            ({ rows, expected }) => {
              const find = (id) =>
                document.querySelector('[data-testid="' + id + '"]');
              const rect = (id) => find(id).getBoundingClientRect();
              const r = rect('row-b'),
                b = rect('book-b'),
                a = rect('art'),
                t = rect('title');
              const top = Math.min(r.top, b.top),
                bottom = Math.max(r.bottom, b.bottom);
              const left = Math.min(r.left, b.left),
                right = Math.max(r.right, b.right);
              const targetSizes = [...document.querySelectorAll('button,input')]
                .filter((e) => e.getClientRects().length)
                .map((e) => {
                  const box = e.getBoundingClientRect();
                  return Math.min(box.width, box.height);
                });
              const hit = document.elementFromPoint(
                b.x + b.width / 2,
                b.y + b.height / 2,
              );
              const reach =
                scrollY === 0 &&
                scrollX === 0 &&
                !!hit &&
                find('book-b').contains(hit) &&
                !find('book-b').disabled;
              const title = find('title');
              const range = document.createRange();
              range.selectNodeContents(title);
              const boxes = [...range.getClientRects()].filter(
                (x) => x.height && x.width,
              );
              let clipped = !boxes.length;
              for (
                let e = title;
                e && e !== document.body;
                e = e.parentElement
              ) {
                const box = e.getBoundingClientRect(),
                  style = getComputedStyle(e);
                if (
                  boxes.some(
                    (x) =>
                      (style.overflowY !== 'visible' &&
                        (x.top < box.top - 1 || x.bottom > box.bottom + 1)) ||
                      (style.overflowX !== 'visible' &&
                        (x.left < box.left - 1 || x.right > box.right + 1)),
                  )
                )
                  clipped = true;
              }
              const norm = (x) => x.toLowerCase().replace(/\s/g, '');
              const content =
                norm(title.textContent) === norm(expected) &&
                !clipped &&
                norm(document.body.innerText).includes('saturday17april') &&
                document.body.innerText.includes('$45') &&
                t.width > 0 &&
                a.width > 0 &&
                a.height > 0 &&
                rows.every((s) =>
                  find('row-' + s.id)?.innerText.includes(s.time),
                ) &&
                find('book-a').matches(':disabled,[aria-disabled="true"]');
              return {
                top,
                bottom,
                crossAxisFits: left >= 0 && right <= innerWidth,
                height: innerHeight,
                overflow: document.documentElement.scrollWidth - innerWidth,
                minTarget: Math.min(...targetSizes),
                reach,
                content,
                artHeight: a.height,
                titleHeight: t.height,
                reducedAtRest:
                  document
                    .getAnimations()
                    .filter((a) => a.playState === 'running').length === 0,
              };
            },
            { rows, expected: changed ? longTitle : 'Double Exposure' },
          );
          const projection = inspectFolds({
            revision: hash,
            observations: [{ id, ...facts, controls: [] }],
          }).results[0];
          record.cases.push({
            id,
            ...facts,
            slack: projection.slack,
            action: projection.status === 'fits' && facts.reach,
          });
          if (
            (!changed && [390, 1600].includes(width)) ||
            (changed && width === 320)
          )
            await page.screenshot({
              path: dir + '/' + name + '-' + id + '-' + engine.name() + '.png',
            });
        }
      }
      // Real gestures and task state after reflow in the same session.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(200);
      const slider = get('offset');
      await slider.scrollIntoViewIfNeeded();
      await slider.focus();
      await slider.press('Home');
      const before = await get('art').screenshot();
      await slider.press('ArrowRight');
      const keyboard = Number(await slider.inputValue()) === 1;
      await slider.scrollIntoViewIfNeeded();
      const box = await slider.boundingBox();
      const origin = box;
      const at = (k) => [box.x + box.width * k, box.y + box.height / 2];
      await page.mouse.move(...at(0.08));
      await page.mouse.down();
      const samples = [];
      for (const k of [0.12, 0.28, 0.46, 0.61, 0.77, 0.92]) {
        await page.mouse.move(...at(k), { steps: 4 });
        const { x, y } = await slider.boundingBox();
        samples.push({
          value: Number(await slider.inputValue()),
          drift: Math.hypot(x - origin.x, y - origin.y),
        });
      }
      await page.mouse.up();
      await page.waitForTimeout(120);
      const after = await get('art').screenshot();
      const changedArt = !before.equals(after);
      await get('book-b').focus();
      await get('book-b').press('Enter');
      await get('confirmation').waitFor();
      const confirmed = (await get('confirmation').innerText()).includes(
        '12:30',
      );
      await get('back').click();
      await get('book-b').waitFor();
      await page.evaluate(() => window.dispose());
      await page.setViewportSize({ width: 820, height: 1024 });
      await page.waitForTimeout(80);
      record.flow = {
        keyboard,
        drag: samples.every((s, i) => !i || s.value > samples[i - 1].value),
        stable: samples.every((s) => s.drift <= 1),
        changedArt,
        confirmed,
        back: true,
        disposed: (await page.locator('#app *').count()) === 0,
      };
      record.drag = samples;
    } catch (e) {
      record.errors.push(String(e).slice(0, 180));
    } finally {
      await browser.close();
    }
    results.push(record);
    console.log(
      key,
      stage,
      record.cases.filter((c) => c.action).length,
      record.cases
        .filter((c) => !c.content || c.minTarget < 44 || c.overflow > 0)
        .map((c) => c.id),
      record.flow,
      record.errors,
    );
    await writeFile(
      dir + '/' + name + '-' + engine.name() + '.json',
      JSON.stringify(record),
    );
  }
await writeFile(
  'eval/press/' + (repair ? 'repair-' : '') + engine.name() + '.json',
  JSON.stringify(results, null, 2) + '\n',
);
if (results.some((r) => r.errors.length || r.cases.length !== 10))
  process.exitCode = 1;

if (
  repair &&
  results.some(
    (r) =>
      r.cases.some(
        (c) => !c.action || !c.content || c.overflow || c.minTarget < 44,
      ) || !Object.values(r.flow ?? {}).every(Boolean),
  )
)
  process.exitCode = 1;
