// Additional diagnostic outside the pre-recorded primary outcome. Compare the
// same viewport before and after root enlargement and probe pressed state.
import { chromium } from 'playwright';
import { keys, read } from './build.mjs';
import fs from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const scores = {};
try {
  for (const key of keys) {
    const page = await browser.newPage({
      viewport: { width: 358, height: 692 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(3500);
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === new URL(base).origin
        ? route.continue()
        : route.abort(),
    );
    const name = 'orbit-' + key + '-revision-final';
    await page.goto(base + name + '.html');
    await page.getByTestId('nav-object').click();
    await page.getByTestId('screen-object').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const sample = async () => {
      await page.waitForTimeout(450);
      return page.evaluate((obj) => {
        const get = (id) =>
          document.querySelector('[data-testid="' + id + '"]');
        const text = Array.from(
          get('screen-object').querySelectorAll('*'),
        ).find((e) =>
          [...e.childNodes].some(
            (x) => x.nodeType === 3 && x.textContent.includes(obj.window),
          ),
        );
        const p = get('primary'),
          r = p.getBoundingClientRect();
        return {
          title: parseFloat(getComputedStyle(get('title')).fontSize),
          detail: text ? parseFloat(getComputedStyle(text).fontSize) : null,
          reach:
            r.top >= 0 &&
            r.bottom <= innerHeight &&
            p.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
            ),
          root: getComputedStyle(document.documentElement).fontSize,
        };
      }, read('revision').objects[0]);
    };
    const normal = await sample();
    await page.addStyleTag({ content: 'html{font-size:125%!important}' });
    const large = await sample();
    scores[key] = {
      hash: read('runs/' + key + '/revision/final').revision,
      normal,
      large,
    };
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(scores);
fs.writeFileSync(
  'eval/orbit/enlargement.json',
  JSON.stringify(scores, null, 2) + '\n',
);
