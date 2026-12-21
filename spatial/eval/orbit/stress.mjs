// Exploratory after a ceiling result. Deliberately separate from the original matrix.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import fs from 'node:fs';
import { read, keys } from './build.mjs';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const scenarios = [
  [320, 568, 150],
  [375, 667, 200],
  [667, 375, 100],
  [844, 390, 125],
  [1024, 600, 150],
  [1280, 720, 200],
];
const data = read('revision');
data.objects[0].name =
  'Andromeda and the Great Star Cloud through the Northern Spiral Arm';
data.objects[1].name =
  'Orion Nebula and the Trapezium Cluster in the Winter Triangle';
const b = await chromium.launch({ channel: 'chrome' });
const probe = (
  await build({
    entryPoints: ['lib/fold.js'],
    format: 'iife',
    globalName: 'DT',
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const records = {};
try {
  for (const key of keys) {
    const page = await b.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const name = 'orbit-' + key + '-revision-final';
    const app = fs.readFileSync('dist/' + name + '.js', 'utf8');
    let code = app;
    for (const i of [0, 1]) {
      const old = read('revision').objects[i].name;
      if (!app.includes(old)) throw Error('No data match');
      code = code.replaceAll(old, data.objects[i].name);
    }
    await page.route('**/*', (r) =>
      new URL(r.request().url()).origin !== new URL(base).origin
        ? r.abort()
        : r
              .request()
              .url()
              .endsWith(name + '.js')
          ? r.fulfill({ body: code, contentType: 'text/javascript' })
          : r.continue(),
    );
    const cases = [];
    records[key] = {
      hash: read('runs/' + key + '/revision/final').revision,
      cases,
    };
    for (const [width, height, scale] of scenarios) {
      await page.setViewportSize({ width, height });
      await page.goto(base + name + '.html');
      await page.addScriptTag({ content: probe });
      await page.addStyleTag({
        content: 'html{font-size:' + scale + '%!important}',
      });
      await page.getByTestId('screen-tonight').waitFor();
      for (const screen of ['tonight', 'atlas', 'object', 'saved', 'session']) {
        if (screen !== 'tonight')
          await page.getByTestId('nav-' + screen).click();
        await page.getByTestId('screen-' + screen).waitFor();
        await page.evaluate(async () => {
          await document.fonts.ready;
          scrollTo(0, 0);
        });
        await page.waitForTimeout(140);
        const facts = await page.evaluate(
          ({ screen, first }) => {
            const find = (id) =>
              document.querySelector('[data-testid="' + id + '"]');
            const button = find('primary'),
              title = find('title');
            const obs = DT.measureFold(button, { id: 'action', controls: [] });
            const r = button.getBoundingClientRect();
            const corners = [0.1, 0.9].every((x) =>
              [0.15, 0.85].every((y) =>
                button.contains(
                  document.elementFromPoint(
                    r.x + r.width * x,
                    r.y + r.height * y,
                  ),
                ),
              ),
            );
            const rect = title.getBoundingClientRect();
            const clipped =
              (title.scrollHeight > title.clientHeight + 2 &&
                getComputedStyle(title).overflowY !== 'visible') ||
              (title.scrollWidth > title.clientWidth + 2 &&
                getComputedStyle(title).overflowX !== 'visible');
            const name =
              screen === 'saved' ||
              screen === 'session' ||
              document.body.innerText
                .toLowerCase()
                .replace(/\s/g, '')
                .includes(first.toLowerCase().replace(/\s/g, ''));
            return {
              reach: !!obs?.pass && corners,
              slack: obs?.projection.slack,
              overflow: document.documentElement.scrollWidth - innerWidth,
              clipped: clipped || rect.left < 0 || rect.right > innerWidth,
              name,
            };
          },
          { screen, first: data.objects[0].name },
        );
        cases.push({
          id: width + '/' + screen,
          ...facts,
          pass:
            facts.reach && facts.overflow <= 0 && !facts.clipped && facts.name,
        });
      }
    }
    console.log(
      key,
      cases.filter((c) => c.pass).length,
      cases.filter((c) => !c.reach).length,
      cases.filter((c) => c.overflow).length,
      cases.filter((c) => !c.name || c.clipped).length,
    );
    await page.close();
  }
} finally {
  await b.close();
}
fs.writeFileSync(
  'eval/orbit/stress.json',
  JSON.stringify({ scenarios, data, records }, null, 2) + '\n',
);
