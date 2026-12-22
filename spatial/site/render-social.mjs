import { chromium } from 'playwright';
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { drawingPlan } from './cover-plans.mjs';
import { socialPages, metadata, publicBase } from './social.mjs';

const brief = {
  surface: 'night-garden-social',
  intent:
    '1200 by 630 link posters. Giant italic editorial type and luminous botanical line work. Preserve legibility at feed size.',
  seed: '#ff7443',
  mode: 'dark',
  column: 480,
  gap: 24,
  widths: [1200],
  title: 116,
  type: { weight: 460, density: 'tight', body: 24 },
};
const base = publicBase();
const pages = await socialPages();
pages.sort((a, b) => a.shots.length - b.shots.length);
const decision = await drawingPlan(brief);
const bundle = await build({
  entryPoints: ['site/poster.jsx'],
  bundle: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  write: false,
});
const styles = await readFile('site/poster.css', 'utf8');
const fonts = await readFile('dist/type-0.css', 'utf8');
const browser = await chromium.launch();
const records = {};
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    '<!doctype html><meta charset="utf-8"><style>' +
      fonts +
      styles +
      '</style><main></main>',
  );
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  // Render only the built study files and local assets. Each shot has its own storage.
  const shots = new Map();
  async function capture(slug) {
    if (shots.has(slug)) return shots.get(slug);
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (
        url.origin !== 'http://poster.local' ||
        !/^\/[\w.-]+$/.test(url.pathname)
      )
        return route.abort();
      return route.fulfill({ path: 'dist' + url.pathname });
    });
    await p.goto('http://poster.local/' + slug + '.html');
    await p.waitForFunction(() => document.body.innerText.trim().length > 0);
    await p.evaluate(() => document.fonts.ready);
    if (errors.length) throw Error(slug + ' ' + errors);
    const image = await p.screenshot({ animations: 'disabled', caret: 'hide' });
    await p.close();
    const src = 'data:image/png;base64,' + image.toString('base64');
    shots.set(slug, src);
    return src;
  }
  for (const data of pages) {
    const { slug } = data;
    const images = [];
    for (const shot of data.shots) images.push(await capture(shot));
    const check = await page.evaluate(
      (args) => window.draw(...args),
      [data, decision.result.handoff, images],
    );
    const png = await page.screenshot();
    const hash = createHash('sha256').update(png).digest('hex').slice(0, 12);
    const file = 'og-' + slug + '-' + hash + '.png';
    await writeFile('dist/' + file, png);
    records[slug] = { file, bytes: png.length, ...check };
  }
  await mkdir('.local', { recursive: true });
  await writeFile(
    '.local/social.json',
    JSON.stringify({ decision, records }, null, 2),
  );
  for (const data of pages) {
    const path = 'dist/' + data.slug + '.html';
    const html = await readFile(path, 'utf8');
    await writeFile(path, metadata(html, data, records[data.slug].file, base));
  }
  console.log(pages.length + ' social cards for ' + base.href);
} finally {
  await browser.close();
}
