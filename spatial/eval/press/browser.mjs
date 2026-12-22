import { chromium } from 'playwright';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const stage = process.argv[2];
if (!['first', 'final'].includes(stage)) throw Error('Use first or final');
if (stage === 'first' && fs.existsSync('first/App.tsx'))
  throw Error('First capture frozen. Use final.');
const revision = createHash('sha256')
  .update(fs.readFileSync('App.tsx'))
  .digest('hex');
const result = await build({
  stdin: {
    contents:
      'import {createRoot} from "react-dom/client";import App from "./App.tsx";import data from "./data.json";const root=createRoot(document.getElementById("app"));root.render(<App {...data} title={window.titleOverride||data.title}/>)',
    loader: 'tsx',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const browser = await chromium.launch({ channel: 'chrome' });
const observations = [],
  boxes = [];
try {
  fs.mkdirSync(stage, { recursive: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => console.error(e.message));
  await page.route('**/*', (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (['geist.woff2', 'news.woff2', 'mono.woff2'].includes(file))
      return route.fulfill({ path: file, contentType: 'font/woff2' });
    if (!file)
      return route.fulfill({
        body: fs.readFileSync('host.html', 'utf8'),
        contentType: 'text/html',
      });
    return route.abort();
  });
  for (const [device, width, height] of [
    ['phone', 375, 740],
    ['tablet', 820, 1024],
    ['wide', 1440, 900],
  ])
    for (const long of [false, true]) {
      const id = device + (long ? '-long' : '');
      await page.setViewportSize({ width, height });
      await page.goto('http://localhost/');
      if (long)
        await page.evaluate(
          () =>
            (window.titleOverride =
              'An Introduction to Two-Colour Risograph Printing'),
        );
      await page.addScriptTag({ content: result.outputFiles[0].text });
      await page.getByTestId('row-b').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const row = await page.evaluate(() => {
        const bounds = (id) => {
          const box = document
            .querySelector('[data-testid="' + id + '"]')
            ?.getBoundingClientRect();
          if (!box) throw Error('Missing ' + id);
          return { x: box.x, y: box.y, w: box.width, h: box.height };
        };
        return {
          row: bounds('row-b'),
          book: bounds('book-b'),
          art: bounds('art'),
          title: bounds('title'),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const r = row.row,
        b = row.book;
      observations.push({
        id,
        height,
        top: Math.min(r.y, b.y),
        bottom: Math.max(r.y + r.h, b.y + b.h),
        crossAxisFits:
          Math.min(r.x, b.x) >= 0 && Math.max(r.x + r.w, b.x + b.w) <= width,
        controls: [],
      });
      boxes.push({ id, ...row });
      console.log(
        id,
        'row bottom',
        Math.ceil(Math.max(r.y + r.h, b.y + b.h)),
        'of',
        height,
        'art height',
        Math.round(row.art.h),
        'overflow',
        row.overflow,
      );
      await page.screenshot({ path: stage + '/' + id + '.png' });
    }
  fs.copyFileSync('App.tsx', stage + '/App.tsx');
  fs.writeFileSync(
    stage + '/fold.json',
    JSON.stringify({ revision, observations }, null, 2),
  );
  fs.writeFileSync(stage + '/boxes.json', JSON.stringify(boxes, null, 2));
} finally {
  await browser.close();
}
