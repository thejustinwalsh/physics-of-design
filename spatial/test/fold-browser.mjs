import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { build } from 'esbuild';
const { outputFiles } = await build({
  entryPoints: ['lib/fold.js'],
  bundle: true,
  format: 'iife',
  globalName: 'Fold',
  write: false,
});
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const b = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    const page = await b.newPage({ viewport: { width: 320, height: 640 } });
    await page.setContent(
      '<style>body{margin:0;height:1100px}#art{height:600px}#row{height:80px;display:flex}button{width:100px}</style><div id="art"></div><div id="frame"><div id="row"><button id="book">Reserve</button></div></div>',
    );
    await page.addScriptTag({ content: outputFiles[0].text });
    const read = () =>
      page.evaluate(() =>
        Fold.measureFold(
          row,
          {
            id: 'phone',
            controls: [
              { id: 'art', current: art.offsetHeight, min: 120, influence: 1 },
            ],
          },
          book,
        ),
      );
    const before = await read();
    assert.equal(before.projection.deficit, 40);
    assert.equal(before.pass, false);
    await page.evaluate(
      (value) => (art.style.height = value + 'px'),
      before.projection.values[0].value,
    );
    assert.equal((await read()).pass, true);
    await page.evaluate(
      () => (frame.style.cssText = 'height:60px;overflow:hidden'),
    );
    assert.equal((await read()).clipped, true);
    assert.equal((await read()).pass, false);
    await page.evaluate(() => {
      frame.style.cssText = '';
      const mask = document.body.appendChild(document.createElement('div'));
      mask.id = 'cover';
      mask.style.cssText = 'position:fixed;inset:0';
    });
    assert.equal((await read()).reachable, false);
    await page.evaluate(() => {
      cover.remove();
      book.disabled = true;
    });
    assert.equal((await read()).reachable, false);
    await page.evaluate(() => {
      book.disabled = false;
      scrollTo(0, 60);
    });
    assert.equal((await read()).atOrigin, false);
    await page.evaluate(() => {
      scrollTo(0, 0);
      row.style.display = 'none';
    });
    assert.equal(await read(), null);
    await page.evaluate(() => {
      row.style.display = 'flex';
      row.style.opacity = '0';
    });
    assert.equal(await read(), null);
    await page.evaluate(() => {
      row.style.opacity = '1';
      const inner = document.createElement('div');
      inner.style.cssText = 'width:80px;overflow:hidden';
      row.appendChild(inner);
      inner.appendChild(book);
    });
    assert.equal((await read()).clipped, true);
    assert.equal((await read()).pass, false);
    console.log(
      engine.name(),
      'projection, remeasure, clipping, occlusion, disabled, scroll, hidden passed',
    );
  } finally {
    await b.close();
  }
}
