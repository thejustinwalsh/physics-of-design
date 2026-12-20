import { chromium, webkit } from 'playwright';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const receipts = [];
for (const arm of ['base', 'plus']) {
  const { usage, elapsedMs } = JSON.parse(
    await readFile('eval/samples/' + arm + '.json'),
  );
  const source = `import App from './eval/samples/${arm}.tsx'
 import {createRoot} from "react-dom/client"
 const root=createRoot(document.querySelector('#root'))
 window.render=props=>root.render(<App {...props}/>)`;
  const bundle = await build({
    stdin: { contents: source, resolveDir: process.cwd(), loader: 'tsx' },
    bundle: true,
    write: false,
    minify: true,
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch(
      engine === chromium && process.env.CHROME ? { channel: 'chrome' } : {},
    );
    const scenarios = [];
    try {
      const page = await browser.newPage();
      page.on('pageerror', (e) => console.error(e.message));
      await page.setContent(
        '<style>body{margin:0}</style><div id="root"></div>',
      );
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      const save = page.getByRole('switch', { name: 'Save' });
      for (const [name, paper, ink] of [
        ['Aster', '#fffdf4', '#1d2834'],
        ['Pale purple coneflower', '#f9f1da', '#d58f22'],
        ['Schmalblättriges Weidenröschen', '#11102f', '#833776'],
        [
          'Supercalifragilisticexpialidocious in the orchard',
          '#889977',
          '#79ff33',
        ],
      ]) {
        for (const width of [320, 390, 543, 544, 545, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          await page.evaluate((props) => window.render(props), {
            name,
            paper,
            ink,
          });
          await page.waitForFunction(
            (n) => document.querySelector('h1')?.textContent === n,
            name,
          );
          if (!scenarios.length) await save.click({ timeout: 3500 });
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() =>
                    requestAnimationFrame(() => resolve()),
                  ),
                ),
              ),
          );
          const checks = await page.evaluate(
            ({ width, paper, ink, name }) => {
              const title = document.querySelector('h1'),
                art = document
                  .querySelector('[data-art]')
                  .getBoundingClientRect(),
                info = document
                  .querySelector('[data-info]')
                  .getBoundingClientRect();
              const getRGB = (hex) =>
                [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
              function L(c) {
                return c
                  .map((v) => v / 255)
                  .map((v) =>
                    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                  )
                  .reduce(
                    (sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i],
                    0,
                  );
              }
              const ratio = (c) => {
                const a = L(c),
                  b = L(getRGB(paper));
                return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
              };
              const rgb = getComputedStyle(title)
                .color.match(/\d+/g)
                .map(Number);
              const size = parseFloat(getComputedStyle(title).fontSize);
              const inside =
                document.documentElement.scrollWidth <= width &&
                title.scrollWidth <= title.clientWidth &&
                title.textContent === name;
              const original = title.style.cssText;
              const lineRatio =
                parseFloat(getComputedStyle(title).lineHeight) / size;
              let best = 58;
              for (; best > 20; best--) {
                title.style.fontSize = best + 'px';
                title.style.lineHeight = best * lineRatio + 'px';
                if (
                  title.scrollWidth <= title.clientWidth &&
                  title.getBoundingClientRect().height <=
                    best * lineRatio * 2 + 0.1
                )
                  break;
              }
              title.style.cssText = original;
              const layout =
                width >= 544
                  ? info.x >= art.right + 15.9 &&
                    art.width >= 199.9 &&
                    info.width >= 279.9
                  : info.y >= art.bottom;
              return {
                layout,
                inside,
                contrast:
                  ratio(rgb) >= 4.5 &&
                  (ratio(getRGB(ink)) < 4.5 ||
                    getRGB(ink).join() === rgb.join()),
                type: size === best,
                size,
                best,
              };
            },
            { name, width, paper, ink },
          );
          scenarios.push({
            name,
            width,
            ...checks,
            saved: await save.evaluate(
              (e) =>
                e.getAttribute('aria-checked') === 'true' || e.checked === true,
            ),
          });
        }
      }
      const summary = Object.fromEntries(
        ['layout', 'inside', 'contrast', 'type', 'saved'].map((k) => [
          k,
          scenarios.filter((s) => s[k]).length,
        ]),
      );
      console.log(arm, engine.name(), summary);
      receipts.push({
        arm,
        engine: engine.name(),
        version: browser.version(),
        usage,
        elapsedMs,
        summary,
        scenarios,
      });
    } finally {
      await browser.close();
    }
  }
}
await writeFile('eval/results.json', JSON.stringify(receipts, null, 2) + '\n');
