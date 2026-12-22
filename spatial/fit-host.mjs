// Optional build host. No paths or executable code come from tool inputs.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const bundle = (
  await build({
    entryPoints: [here('./lib/type.js')],
    bundle: true,
    write: false,
    globalName: 'TypeTools',
    format: 'iife',
  })
).outputFiles[0].text;
export async function fit(
  { text, face, widths, min, max, lines, maxHeight, rhythm },
  signal,
) {
  const data = readFileSync(
    here('./dist/' + (face === 'News' ? 'news' : 'geist') + '.woff2'),
  );
  const browser = await chromium.launch({ channel: 'chrome' });
  const stop = () => {
    void browser.close();
  };
  signal?.addEventListener('abort', stop, { once: true });
  try {
    signal?.throwIfAborted();
    const page = await browser.newPage();
    await page.setContent('<h1 style="margin:0;text-wrap:balance"></h1>');
    await page.addScriptTag({ content: bundle });
    const results = await page.evaluate(
      async ({
        text,
        face,
        widths,
        min,
        max,
        lines,
        maxHeight,
        rhythm,
        bytes,
      }) => {
        const style = face === 'News' ? 'italic' : 'normal';
        const font = new FontFace(
          face,
          'url(data:font/woff2;base64,' + bytes + ')',
          { weight: '100 900', style },
        );
        document.fonts.add(await font.load());
        const h = document.querySelector('h1');
        h.textContent = text;
        Object.assign(h.style, { fontFamily: face, fontStyle: style });
        await document.fonts.ready;
        return widths.map((width) => {
          h.style.width = width + 'px';
          const r = TypeTools.fitText(h, {
            min,
            max,
            lines,
            maxHeight,
            rhythm,
          });
          const rejected = r.trials.at(r.fit ? -2 : -1);
          return {
            width,
            px: r.fit ? r.size : null,
            lines: r.lines,
            height: r.height,
            trackingEm: r.rhythm.trackingEm,
            leading: r.rhythm.leading,
            weight: r.rhythm.weight,
            ...(rejected
              ? {
                  rejected: {
                    px: rejected.size,
                    lines: rejected.lines,
                    height: rejected.height,
                    width: rejected.width,
                  },
                }
              : {}),
          };
        });
      },
      {
        text,
        face,
        widths,
        min,
        max,
        lines,
        maxHeight,
        rhythm,
        bytes: data.toString('base64'),
      },
    );
    return {
      renderer: browser.version(),
      face,
      fontHash: createHash('sha256').update(data).digest('hex'),
      results,
    };
  } finally {
    signal?.removeEventListener('abort', stop);
    await browser.close();
  }
}
