import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { chromium, webkit } from 'playwright';

const site = process.env.SITE || 'http://127.0.0.1:4177/';
const main = [
  'index',
  'theory',
  'guide',
  'docs',
  'evidence',
  'proof',
  'prints',
  'cases',
  'night-signal',
];
const examples = readdirSync('dist')
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.slice(0, -5))
  .filter((name) => !main.includes(name));
const sizes = [
  [390, 844],
  [820, 1180],
  [1440, 900],
  [320, 568],
];

// Start before the first script in every document. CLS alone misses shifts
// below the viewport, and WebKit doesn't implement layout-shift entries.
function watch() {
  const records = (window.framesSeen = {
    frames: 0,
    changes: [],
    shifts: [],
    firstFonts: [],
    previewFrames: 0,
  });
  if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput)
          records.shifts.push([
            entry.value,
            entry.sources?.map((s) => s.node?.nodeName),
          ]);
    }).observe({ type: 'layout-shift', buffered: true });
  }
  const selectors = [
    'header',
    'h1',
    '#cover',
    '.cover h2',
    '.hero-controls',
    '#layout',
    '.projection',
    '.record dl',
    '#walkthrough',
    '.work-controls',
    '.book-title',
    '.paths',
    '.poster',
    '#install',
    '.chapter p',
    '.spiral',
    '.axiom',
    '.lemma',
    '.compare',
    '.panel',
    '.panel iframe',
    '#trial',
    '.gap-content i',
    '.compare output',
    '.field-window',
    '.print-room',
    '.plate-art',
    '.print-list button',
    '[data-action]',
    '.manual',
    'footer',
    '.field-pane output',
    '.trial-data',
    '.type-frame',
    '.dial',
    '.proof-controls',
    '.equation',
  ];
  let first;
  function sample() {
    requestAnimationFrame(sample);
    if (!document.body?.innerText.trim()) return;
    // Intentional entrance transforms change painted coordinates and can
    // extend scrollable overflow. Offset boxes report the actual flow.
    const boxes = { page: [document.body.offsetHeight] };
    for (const selector of selectors) {
      document.querySelectorAll(selector).forEach((el, i) => {
        let left = 0,
          top = 0;
        for (let node = el; node; node = node.offsetParent) {
          left += node.offsetLeft;
          top += node.offsetTop;
        }
        boxes[selector + i] = [left, top, el.offsetWidth, el.offsetHeight];
      });
    }
    // WebKit can suspend animation frames in an offscreen iframe. Sample
    // the inner buttons on the host's clock as soon as the portal mounts.
    const doc = document.querySelector('#layout iframe')?.contentDocument;
    const buttons = doc?.querySelectorAll('#root .print-list button');
    if (buttons?.length && doc.defaultView.printReport) {
      records.previewFrames++;
      buttons.forEach((button, i) => {
        const r = button.getBoundingClientRect();
        const key = 'previewButton' + i;
        boxes[key] = [r.x, r.y, r.width, r.height];
        if (first && !first[key]) first[key] = boxes[key];
      });
    }
    if (!first) {
      first = boxes;
      records.firstFonts = Array.from(document.fonts)
        .filter((f) => ['Geist', 'News', 'Mono'].includes(f.family))
        .map((f) => f.status);
    }
    for (const key of Object.keys(first)) {
      if (
        records.changes.length < 5 &&
        first[key].some(
          (v, i) => !boxes[key] || Math.abs(boxes[key][i] - v) > 0.5,
        )
      )
        records.changes.push([records.frames, key, first[key], boxes[key]]);
    }
    records.frames++;
  }
  requestAnimationFrame(sample);
}
const failures = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const [width, height] of sizes) {
      const routes =
        width === 390 || width === 1440 ? main.concat(examples) : main;
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(watch);
      // Routing disables HTTP cache. Stagger the CSS, font, module and
      // image requests so a warm development server cannot hide a reflow.
      await page.route('**/*', async (route) => {
        const delay =
          { stylesheet: 40, font: 310, script: 85, image: 180 }[
            route.request().resourceType()
          ] || 0;
        if (delay) await new Promise((done) => setTimeout(done, delay));
        await route.continue().catch(() => {});
      });
      for (const name of routes) {
        await page.goto(new URL(name + '.html', site).href);
        await page.waitForFunction(() => window.framesSeen.frames >= 2);
        await page.evaluate(() => document.fonts.ready);
        if (name === 'index')
          await page.waitForSelector('#layout .record [data-pass]');
        if (name === 'proof')
          await page.waitForFunction(() =>
            Array.from(document.querySelectorAll('.compare output')).every(
              (n) => n.textContent.includes('Split'),
            ),
          );
        await page.waitForTimeout(210);
        if (name === 'index' || name === 'prints') {
          const frame =
            name === 'index'
              ? await (
                  await page.waitForSelector('#layout iframe')
                ).contentFrame()
              : page.mainFrame();
          const state = await frame.evaluate(() => ({
            size: window.printReport?.current.size,
            rendered: parseFloat(
              getComputedStyle(document.querySelector('.caption h1')).fontSize,
            ),
            leftovers: document.querySelectorAll('.print-room').length,
          }));
          if (name === 'index') {
            const preview = await frame.evaluate(() => window.framesSeen);
            assert.ok(
              await page.evaluate(() => window.framesSeen.previewFrames >= 2),
            );
            assert.deepEqual(preview.changes, []);
            assert.deepEqual(preview.shifts, []);
          }
          assert.equal(state.leftovers, 1);
          assert.equal(state.size, state.rendered);
        }
        const { changes, shifts, firstFonts } = await page.evaluate(
          () => window.framesSeen,
        );
        const badFonts =
          !['base', 'plus'].includes(name) &&
          (firstFonts.length !== 3 || firstFonts.some((s) => s !== 'loaded'));
        if (changes.length || shifts.length || badFonts || errors.length) {
          const result = {
            engine: engine.name(),
            width,
            name,
            changes,
            shifts: shifts.slice(0, 3),
            firstFonts,
            errors: errors.splice(0),
          };
          failures.push(result);
          console.error(JSON.stringify(result));
        }
      }
      console.log(engine.name(), width, routes.length, 'cold navigations');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
assert.equal(failures.length, 0, 'See first-paint changes above');
