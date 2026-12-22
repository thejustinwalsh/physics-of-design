import { chromium } from 'playwright';
import { build } from 'esbuild';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const stage = process.argv[2];
if (
  !['first', 'final'].includes(stage) ||
  (stage === 'first' && fs.existsSync('first/App.tsx'))
)
  throw Error('Choose first (once) or final');
const hash = () =>
  createHash('sha256')
    .update(fs.readFileSync('App.tsx'))
    .update(fs.readFileSync('data.json'))
    .digest('hex');
const revision = hash();
const bundle = await build({
  entryPoints: ['entry.tsx'],
  bundle: true,
  jsx: 'automatic',
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});
const host = fs
  .readFileSync('host.html', 'utf8')
  .replace('</html>', '<script src="app.js"></script></html>');
const revised = JSON.parse(fs.readFileSync('data.json')).brand !== 'ORBIT';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => console.error(e.message.slice(0, 150)));
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url()),
      file = u.pathname.slice(1);
    if (u.origin !== 'http://orbit.test') return route.abort();
    if (!file) return route.fulfill({ body: host, contentType: 'text/html' });
    if (file === 'app.js')
      return route.fulfill({
        body: bundle.outputFiles[0].text,
        contentType: 'text/javascript',
      });
    if (['geist.woff2', 'news.woff2', 'mono.woff2'].includes(file))
      return route.fulfill({ path: file, contentType: 'font/woff2' });
    return route.abort();
  });
  const rows = [];
  fs.mkdirSync(stage, { recursive: true });
  for (const [id, width, height] of [
    ['phone', revised ? 360 : 375, revised ? 700 : 740],
    ['tablet', 820, 1024],
    ['desktop', 1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://orbit.test');
    if (revised && id === 'phone')
      await page.addStyleTag({ content: 'html{font-size:125%!important}' });
    for (const screen of ['tonight', 'atlas', 'object', 'saved', 'session']) {
      if (screen !== 'tonight') await page.getByTestId('nav-' + screen).click();
      await page.getByTestId('screen-' + screen).waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(180);
      const metrics = await page.evaluate(() => {
        const p = document.querySelector('[data-testid=primary]'),
          b = p.getBoundingClientRect(),
          hit = document.elementFromPoint(
            b.x + b.width / 2,
            b.y + b.height / 2,
          );
        const boxes = [...document.querySelectorAll('button,input,a[href]')]
          .filter((e) => e.getClientRects().length)
          .map((e) => e.getBoundingClientRect());
        const style = getComputedStyle(p);
        return {
          height: innerHeight,
          top: b.top,
          bottom: b.bottom,
          crossAxisFits: b.left >= 0 && b.right <= innerWidth,
          reach: !!hit && p.contains(hit) && !p.disabled && scrollY === 0,
          minTarget: Math.min(...boxes.map((r) => Math.min(r.width, r.height))),
          overflow: document.documentElement.scrollWidth - innerWidth,
          fg: style.color,
          bg: style.backgroundColor,
        };
      });
      rows.push({ id: id + '/' + screen, ...metrics });
      if (screen === 'tonight' && id !== 'tablet')
        await page.screenshot({ path: stage + '/' + id + '.png' });
      if (screen === 'atlas') {
        const before = await page.evaluate(() =>
          window.agent.snapshot().find((x) => x.label === 'Search sky'),
        );
        if (before) {
          await page.evaluate(() =>
            window.agent.act({
              steps: [
                { ref: 'Search sky', action: 'setValue', args: ['Orion'] },
              ],
            }),
          );
          await page.waitForTimeout(100);
          rows.at(-1).search =
            (await page.getByTestId('pick-b').count()) === 1 &&
            (await page.getByTestId('pick-a').count()) === 0;
          await page.evaluate(() =>
            window.agent.act({
              steps: [{ ref: 'Search sky', action: 'setValue', args: [''] }],
            }),
          );
        } else rows.at(-1).search = false;
      }
    }
  }
  if (hash() !== revision) throw Error('Capture stale');
  fs.copyFileSync('App.tsx', stage + '/App.tsx');
  fs.writeFileSync(
    stage + '/metrics.json',
    JSON.stringify({ revision, min: revised ? 48 : 44, rows }),
  );
  console.log(
    '15 screens measured. Exceptions (action slack, target, overflow or UI SDK search):',
    rows
      .filter(
        (r) =>
          r.bottom > r.height ||
          r.top < 0 ||
          !r.crossAxisFits ||
          !r.reach ||
          r.minTarget < (revised ? 48 : 44) ||
          r.overflow ||
          r.search === false,
      )
      .map((r) => [
        r.id,
        Math.floor(r.height - r.bottom),
        r.minTarget,
        r.overflow,
        r.search,
      ])
      .slice(0, 15),
  );
} finally {
  await browser.close();
}
