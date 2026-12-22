// Run from spatial/ after editing Bloom or the print palette. Only the small,
// static index uses raster art. The live plate and download keep every path.
import { chromium } from 'playwright';
import { build } from 'esbuild';
const bundle = await build({
  stdin: {
    contents: `
      import { createRoot } from 'react-dom/client';
      import { Bloom } from './site/Bloom';
      import { flowers } from './site/print-data';
      createRoot(document.querySelector('main')).render(
        flowers.map(f => <div key={f.name} data-name={f.name}>
          <Bloom form={f.name} value={f.open} hue={f.hue}/>
        </div>)
      );`,
    loader: 'tsx',
    resolveDir: process.cwd(),
  },
  define: { __PRINT_PLAN__: 'null', 'process.env.NODE_ENV': '"production"' },
  jsx: 'automatic',
  bundle: true,
  write: false,
});
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 960 } });
  await page.setContent(
    '<style>body{margin:0}main>div{width:320px;height:320px}svg{display:block}.head,.tier{transform-origin:0 0}</style><main></main>',
  );
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const prints = page.locator('[data-name]');
  await prints.first().waitFor();
  for (const print of await prints.all()) {
    const name = await print.getAttribute('data-name');
    await print.screenshot({
      path: 'site/' + name + '.png',
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
