import { chromium, webkit } from 'playwright';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { signal } from './build.mjs';
const hashes = await signal();
const chosen = JSON.parse(await readFile('eval/sol/data.json', 'utf8')).find(
  (s) => s.id === 's5',
).artist;
const dir = process.env.CAPTURE || '.local/signal';
await mkdir(dir, { recursive: true });
const records = [];
for (const engine of process.env.WEBKIT ? [webkit] : [chromium]) {
  for (const key of ['river', 'glass', 'pulse']) {
    const b = await engine.launch(
      engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
    );
    try {
      const page = await b.newPage({ viewport: { width: 1440, height: 980 } });
      page.setDefaultTimeout(4000);
      const errors = [],
        checks = [],
        geometry = [];
      const check = (label, ok) => checks.push({ label, pass: !!ok });
      const el = (id) => page.getByTestId(id);
      const url =
        (process.env.SITE || 'http://127.0.0.1:4177/') +
        'signal-' +
        key +
        '.html?test';
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(() => {
        window.sdkCalls = {};
      });
      await page.route('**/*', (r) =>
        new URL(r.request().url()).origin === new URL(url).origin
          ? r.continue()
          : r.abort(),
      );
      async function settle() {
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(550);
      }
      async function measure(name) {
        const row = await page.evaluate(() => {
          const find = (id) =>
            document.querySelector('[data-testid="' + id + '"]');
          const feature = find('feature');
          // Font leading can produce scroll extent beyond a visible line box.
          // Check the rendered fragments against ancestors that actually clip.
          const clipped = (e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            const rects = [...range.getClientRects()].filter(
              (r) => r.width && r.height,
            );
            if (!rects.length) return true;
            for (let a = e; a && a !== document.body; a = a.parentElement) {
              const b = a.getBoundingClientRect(),
                style = getComputedStyle(a);
              if (
                rects.some(
                  (r) =>
                    (style.overflowX !== 'visible' &&
                      (r.left < b.left - 1 || r.right > b.right + 1)) ||
                    (style.overflowY !== 'visible' &&
                      (r.bottom > b.bottom + 1 || r.top < b.top - 1)),
                )
              )
                return true;
            }
            return false;
          };
          const controls = [
            ...document.querySelectorAll('button,input'),
          ].filter((e) => e.getClientRects().length);
          const small = controls
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return r.width < 43.99 || r.height < 43.99;
            })
            .map((e) => e.dataset.testid || e.tagName);
          const rgb = (c) => c.match(/[\d.]+/g)?.map(Number) ?? [];
          const l = (c) =>
            rgb(c)
              .slice(0, 3)
              .reduce(
                (a, v, i) =>
                  a +
                  [0.2126, 0.7152, 0.0722][i] *
                    (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
                0,
              );
          const ink = getComputedStyle(feature).color;
          let bg = null;
          for (let e = feature; e; e = e.parentElement) {
            const s = getComputedStyle(e),
              c = s.backgroundColor;
            if (s.backgroundImage !== 'none' || Number(s.opacity) !== 1) break;
            if (rgb(c)[3] === 0) continue;
            if (rgb(c).length === 3) bg = c;
            break;
          }
          const contrast =
            bg && ink.startsWith('rgb(') && bg.startsWith('rgb(')
              ? (Math.max(l(ink), l(bg)) + 0.05) /
                (Math.min(l(ink), l(bg)) + 0.05)
              : null;
          const shows = window.fixture.shows;
          const norm = (s) => s.toLowerCase().replace(/\s/g, '');
          const text = norm(document.body.innerText);
          return {
            width: innerWidth,
            height: innerHeight,
            firstRowTop: Math.round(
              find('row-s1').getBoundingClientRect().top + scrollY,
            ),
            firstRowBottom: Math.round(
              find('row-s1').getBoundingClientRect().bottom + scrollY,
            ),
            visibleRows: shows.filter((s) => {
              const box = find('row-' + s.id)?.getBoundingClientRect();
              return (
                box &&
                box.top + scrollY >= 0 &&
                box.bottom + scrollY <= innerHeight
              );
            }).length,
            featureSize: getComputedStyle(feature).fontSize,
            overflow: document.documentElement.scrollWidth - innerWidth,
            feature: feature.textContent,
            clip: clipped(feature),
            small,
            contrast,
            ink,
            bg,
            rows: shows.filter(
              (s) =>
                find('row-' + s.id) &&
                norm(find('row-' + s.id).textContent).includes(
                  norm(s.artist),
                ) &&
                text.includes(norm(s.time)),
            ).length,
            date: /18/.test(text) && /sep|09/.test(text),
            animations: document
              .getAnimations()
              .filter((a) => a.playState === 'running').length,
          };
        });
        geometry.push({ name, ...row });
        check(name + ' containment', row.overflow <= 1 && !row.clip);
        check(name + ' tap targets', !row.small.length);
        check(
          name + ' feature contrast',
          row.contrast !== null && row.contrast >= 4.5,
        );
        check(name + ' content', row.rows === 8 && row.date);
      }
      try {
        await page.goto(url);
        await el('feature').waitFor();
        for (const w of [1440, 390, 320, 768, 2060]) {
          await page.setViewportSize({ width: w, height: w < 500 ? 880 : 980 });
          await settle();
          await measure(String(w));
          if ([390, 1440, 768].includes(w))
            await page.screenshot({ path: dir + '/' + key + '-' + w + '.png' });
        }
        await page.setViewportSize({ width: 390, height: 880 });
        await settle();
        const controlY = () =>
          el('search').evaluate((e) => e.getBoundingClientRect().top + scrollY);
        const startY = await controlY();
        await el('pick-s5').focus();
        check(
          'keyboard focus',
          await el('pick-s5').evaluate(
            (e) => e === document.activeElement && e.matches(':focus-visible'),
          ),
        );
        await el('pick-s5').press('Enter');
        await settle();
        check(
          'feature selection',
          (await el('feature').textContent()).trim() === chosen,
        );
        const deltaY =
          Math.round(Math.abs((await controlY()) - startY) * 100) / 100;
        geometry.push({ name: 'selection', width: 390, deltaY });
        check('stationary search on selection', deltaY <= 1);
        await el('save-s5').press('Space');
        check(
          'save',
          (await el('save-s5').getAttribute('aria-pressed')) === 'true',
        );
        await el('saved').click();
        check(
          'saved filter',
          (await page.locator('[data-testid^="row-"]').count()) === 1 &&
            (await el('saved').getAttribute('aria-pressed')) === 'true',
        );
        await el('search').fill('KESTREL');
        check(
          'intersection',
          (await el('empty').isVisible()) &&
            (await page.locator('[data-testid^="row-"]').count()) === 0,
        );
        await el('saved').click();
        check(
          'search',
          (await el('row-s1').isVisible()) &&
            (await page.locator('[data-testid^="row-"]').count()) === 1,
        );
        check(
          'independent feature',
          (await el('feature').textContent()).trim() === chosen,
        );
        await el('clear').click();
        check(
          'clear',
          (await el('search').inputValue()) === '' &&
            (await page.locator('[data-testid^="row-"]').count()) === 8,
        );
        await page.reload();
        await el('save-s5').waitFor();
        check(
          'persistence',
          (await el('save-s5').getAttribute('aria-pressed')) === 'true',
        );
        await el('save-s5').click();
        check(
          'remove',
          (await el('save-s5').getAttribute('aria-pressed')) === 'false',
        );
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize({ width: 320, height: 880 });
        const long = 'The Northern Hemisphere Transmission Orchestra';
        await page.evaluate((long) => {
          fixture.shows = fixture.shows.map((s) =>
            s.id === 's2' ? { ...s, artist: long } : s,
          );
          fixture.render(fixture.shows);
        }, long);
        await el('pick-s2').click();
        await settle();
        await measure('changed');
        check(
          'long title',
          (await el('feature').textContent())
            .toLowerCase()
            .includes(long.toLowerCase()),
        );
        check('reduced motion at rest', geometry.at(-1).animations === 0);
        await page.screenshot({
          path: dir + '/' + key + '-stress.png',
          fullPage: true,
        });
        await page.evaluate(() => fixture.dispose());
        await page.setViewportSize({ width: 768, height: 970 });
        await settle();
        check('disposal', (await page.locator('#app *').count()) === 0);
      } catch (e) {
        errors.push(String(e).slice(0, 145));
      }
      const calls = await page
        .evaluate(() => window.sdkCalls)
        .catch(() => null);
      const result = {
        key,
        hash: hashes[key],
        engine: engine.name(),
        version: b.version(),
        checks,
        geometry,
        calls,
        errors,
      };
      records.push(result);
      console.log(
        key,
        checks.filter((c) => c.pass).length,
        checks.length,
        checks.filter((c) => !c.pass).map((c) => c.label),
        errors,
        calls,
      );
      await writeFile(
        dir + '/' + key + '.json',
        JSON.stringify(result, null, 2),
      );
    } finally {
      await b.close();
    }
  }
}
await writeFile(
  'eval/sol/' + (process.env.WEBKIT ? 'webkit' : 'chrome') + '.json',
  JSON.stringify(records, null, 2) + '\n',
);

if (
  records.some(
    (r) =>
      r.errors.length ||
      r.checks.length !== 38 ||
      r.checks.some((c) => !c.pass),
  )
)
  process.exitCode = 1;
