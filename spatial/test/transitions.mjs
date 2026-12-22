import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
const site = process.env.SITE || 'http://127.0.0.1:4177/';
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    for (const [width, height] of [
      [390, 844],
      [820, 1180],
      [1440, 900],
      [320, 568],
      [1024, 768],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion:
          width === 820 || width === 320 ? 'reduce' : 'no-preference',
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(10000);
      await page.goto(site);
      await page.waitForSelector('#layout .record output');
      const result = await page.evaluate(async () => {
        const one = (s, doc = document) => doc.querySelector(s);
        const frame = one('#layout iframe');
        const doc = frame.contentDocument;
        const view = frame.contentWindow;
        const raf = () => new Promise((r) => requestAnimationFrame(r));
        await Promise.all([document.fonts.ready, doc.fonts.ready]);
        await raf();
        await raf();
        const button = (scope, label) =>
          Array.from(one(scope).querySelectorAll('button')).find(
            (b) => b.textContent.trim() === label,
          );
        const read = (s) => {
          const { left, top, width, height } = one(s).getBoundingClientRect();
          return [left, top, width, height];
        };
        const anchors = () => [
          scrollY,
          ...[
            '.edits',
            '#cover .cover',
            '#cover .hero-controls',
            '.device-bar',
            '.projection',
            '.switches',
            '.record dl',
            '.method',
            '#walkthrough .ledger-head',
            ...['Typography', 'Color', 'Layout', 'Motion'].map(
              (name) => '[data-choice="' + name + '"] .adjust',
            ),
            '.title-editor',
            '.trial-data a',
          ].flatMap(read),
        ];
        one('#layout details').open = true;
        await raf();
        const output = one('.record output');
        const problems = [];
        let samples = 0,
          shift = 0;
        for (const [scope, steps] of [
          [
            '.edits',
            ['Violet', 'Quiet', 'Original', 'Quiet', 'Violet', 'Original'],
          ],
          [
            '.work-controls',
            [
              'Spacious',
              'Balanced',
              'Split',
              'Stack',
              'Iris',
              'Citrus',
              'Quick',
              'Still',
              'Slow',
              'Ember',
              'Tight',
              'Overlay',
            ],
          ],
          [
            '#layout',
            [
              'Long title',
              'Show dimensions',
              'Show first layout',
              'Show first layout',
              'Larger print',
              'Dahlia',
              'Desktop',
              'iPad',
              'Phone',
              'Aster',
              'Larger type',
              'Long title',
              'Show dimensions',
              'Desktop',
              'Phone',
              'iPad',
              'Desktop',
              'Phone',
              'Cosmos',
              'Show first layout',
              'iPad',
              'Show first layout',
              'Show dimensions',
            ],
          ],
        ]) {
          button(scope, steps[0]).scrollIntoView({
            behavior: 'instant',
            block: 'center',
          });
          await raf();
          await raf();
          const initial = anchors();
          for (const [index, label] of steps.entries()) {
            const btn = button(scope, label);
            const expected = btn.classList.contains('print-switch')
              ? btn.ariaPressed !== 'true'
              : true;
            btn.click();
            // Check the very next animation frame, including bursts with no
            // settling time. Sample later frames too to catch delayed reports.
            for (
              let i = 0;
              i < (index % 3 === 0 || index === steps.length - 1 ? 4 : 1);
              i++
            ) {
              await raf();
              samples++;
              const check = (ok, desc) => {
                if (!ok) problems.push([label, i, desc]);
              };
              const current = anchors();
              const offsets = current.map((v, n) => Math.abs(v - initial[n]));
              const delta = Math.max(...offsets);
              shift = Math.max(shift, delta);
              check(delta <= 0.5, [
                'anchor moved',
                delta,
                offsets.indexOf(delta),
              ]);
              if (scope === '.work-controls') {
                check(
                  btn.ariaPressed === 'true' ||
                    btn.getAttribute('aria-checked') === 'true',
                  'selection',
                );
                check(
                  one('#cover .cover').dataset.layout ===
                    one('.miniature').dataset.layout,
                  'miniature layout',
                );
                continue;
              }
              check(btn.ariaPressed === String(expected), 'pressed');
              if (scope === '.edits') {
                check(
                  one('#cover .cover').dataset.layout ===
                    (label === 'Quiet' ? 'Stack' : 'Overlay'),
                  'cover layout',
                );
                check(
                  one('#cover .edition').textContent.includes(
                    { Quiet: 'CITRUS', Original: 'EMBER', Violet: 'IRIS' }[
                      label
                    ],
                  ),
                  'cover color',
                );
                continue;
              }
              const r = view.printReport;
              const active = (s) =>
                one(s + ' [aria-pressed=true]').textContent.trim();
              const [long, guides, draft] = Array.from(
                document.querySelectorAll('.print-switch'),
                (b) => b.ariaPressed === 'true',
              );
              const name = active('.print-pick');
              check(
                output.isConnected && one('.record output') === output,
                'record replaced',
              );
              check(
                r.width === view.innerWidth &&
                  r.height === view.innerHeight &&
                  r.width ===
                    { Phone: 390, iPad: 820, Desktop: 1440 }[
                      active('.device-bar')
                    ],
                ['viewport', r.width, view.innerWidth],
              );
              check(
                one('.record b').textContent.includes(r.width + 'px'),
                'report width',
              );
              check(
                one('main', doc).dataset.mode === r.current.id &&
                  r.edition.draft === draft,
                'mode',
              );
              check(
                r.edition.artFirst ===
                  (active('.priorities') === 'Larger print'),
                'priority',
              );
              check(
                one('h1', doc).textContent ===
                  name + (long ? ' in the last light of summer' : ''),
                'title',
              );
              check(one('.guides', doc).hidden === !guides, 'guides');
              const rect = one('[data-action]', doc).getBoundingClientRect();
              check(
                Math.abs(rect.bottom + view.scrollY - r.current.bottom) < 1,
                'action reading',
              );
              check(
                output.dataset.pass === String(r.pass) &&
                  one('.record dd').textContent.startsWith(
                    r.current.size + 'px',
                  ),
                'reported fit',
              );
              if (guides)
                check(
                  Math.abs(
                    rect.top -
                      one('[data-for=Action]', doc).getBoundingClientRect().top,
                  ) < 1,
                  'guide position',
                );
            }
          }
        }
        return { samples, shift, problems: problems.slice(0, 6) };
      });
      console.log(engine.name(), width, JSON.stringify(result));
      assert.deepEqual(result.problems, []);
      await page.evaluate(() => window.unmountSpatial());
      await page.setViewportSize({ width: width + 10, height });
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
