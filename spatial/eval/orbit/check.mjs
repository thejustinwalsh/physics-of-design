import { chromium } from 'playwright';
import { build } from 'esbuild';
import { compile, keys, steps, read } from './build.mjs';
import fs from 'node:fs';
import { contrastRatio } from '../../lib/palette.js';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const screens = ['tonight', 'atlas', 'object', 'saved', 'session'];
const sizes = [
  [320, 640],
  [430, 932],
  [768, 900],
  [1024, 768],
  [1536, 960],
];
const probe = (
  await build({
    entryPoints: ['lib/fold.js'],
    format: 'iife',
    globalName: 'DT',
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const browser = await chromium.launch({ channel: 'chrome' });
fs.mkdirSync('.local/orbit', { recursive: true });
const rgb = (x) => {
  const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(x);
  return m
    ? '#' +
        m
          .slice(1)
          .map((c) => (+c).toString(16).padStart(2, '0'))
          .join('')
    : null;
};
async function check(key, step, stage) {
  const { name, hash } = await compile(key, step, stage);
  const revision = step === 'revision';
  const data = read(revision ? 'revision' : 'data');
  const record = {
    key,
    step,
    stage,
    hash,
    version: browser.version(),
    cases: [],
    flows: [],
    errors: [],
  };
  const page = await browser.newPage();
  page.setDefaultTimeout(3000);
  page.on('pageerror', (e) => record.errors.push(e.message.slice(0, 130)));
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === new URL(base).origin
      ? route.continue()
      : route.abort(),
  );
  const get = (id) => page.getByTestId(id);
  async function nav(s) {
    await get('nav-' + s).click();
    await get('screen-' + s).waitFor();
  }
  async function settle() {
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(160);
  }
  try {
    for (const [width, height, large = false] of [
      ...sizes,
      ...(revision ? [[358, 692, true]] : []),
    ]) {
      const reduced = width === 320 || large;
      await page.setViewportSize({ width, height });
      await page.emulateMedia({
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      await page.goto(base + name + '.html');
      await page.addScriptTag({ content: probe });
      await get('screen-tonight').waitFor();
      if (large)
        await page.addStyleTag({ content: 'html{font-size:125%!important}' });
      for (const screen of screens) {
        if (screen !== 'tonight') await nav(screen);
        await settle();
        const id = width + '/' + screen;
        const m = await page.evaluate(
          ({ id, screen, data }) => {
            const find = (id) =>
              document.querySelector('[data-testid="' + id + '"]');
            const action = find('primary'),
              title = find('title'),
              main = find('screen-' + screen);
            const obs = DT.measureFold(action, { id, controls: [] });
            const s = getComputedStyle(action);
            const buttons = [
              ...document.querySelectorAll('button,input,a[href]'),
            ]
              .filter((e) => e.getClientRects().length)
              .map((e) => e.getBoundingClientRect());
            const norm = (x) => x.toLowerCase().replace(/\s+/g, '');
            const text = norm(document.body.innerText);
            const first = data.objects[0];
            const has = (x) => text.includes(norm(x));
            const contains =
              has(data.brand) &&
              main.tagName === 'MAIN' &&
              title.tagName === 'H1' &&
              title.innerText.trim().length > 0 &&
              (screen === 'tonight'
                ? has(first.name) && has(first.window)
                : screen === 'atlas'
                  ? data.objects.every(
                      (o) =>
                        has(o.name) && has(o.window) && find('pick-' + o.id),
                    )
                  : screen === 'object'
                    ? has(first.name) &&
                      has(first.window) &&
                      has(String(first.altitude))
                    : true);
            const range = document.createRange();
            range.selectNodeContents(title);
            const boxes = [...range.getClientRects()].filter(
              (x) => x.width && x.height,
            );
            let clipped = !boxes.length;
            for (let e = title; e && e !== document.body; e = e.parentElement) {
              const style = getComputedStyle(e),
                r = e.getBoundingClientRect();
              if (
                boxes.some(
                  (x) =>
                    (style.overflowX !== 'visible' &&
                      (x.left < r.left - 1 || x.right > r.right + 1)) ||
                    (style.overflowY !== 'visible' &&
                      (x.top < r.top - 1 || x.bottom > r.bottom + 1)),
                )
              )
                clipped = true;
            }
            return {
              id,
              reach: obs?.pass ?? false,
              slack: obs?.projection.slack ?? null,
              overflow: document.documentElement.scrollWidth - innerWidth,
              min: Math.min(...buttons.map((r) => Math.min(r.width, r.height))),
              content: !!contains && !clipped,
              fg: s.color,
              bg: s.backgroundColor,
              accent: [...document.querySelectorAll('body *')].some((e) => {
                let s = getComputedStyle(e);
                return [s.color, s.backgroundColor, s.fill, s.stroke].includes(
                  data.brand === 'ORBIT'
                    ? 'rgb(214, 255, 56)'
                    : 'rgb(255, 113, 92)',
                );
              }),
              titlePx: parseFloat(getComputedStyle(title).fontSize),
              atRest: document
                .getAnimations()
                .every((x) => x.playState !== 'running'),
            };
          },
          { id, screen, data },
        );
        const fg = rgb(m.fg),
          bg = rgb(m.bg);
        m.contrast = fg && bg ? contrastRatio(fg, bg) : null;
        m.pass =
          m.reach &&
          m.overflow <= 0 &&
          m.min >= (revision ? 48 : 44) &&
          m.content;
        record.cases.push(m);
        if (
          stage === 'final' &&
          [430, 1536].includes(width) &&
          ['tonight', 'object', 'atlas'].includes(screen)
        ) {
          await page.waitForTimeout(380);
          await page.screenshot({
            path: '.local/orbit/' + name + '-' + id.replace('/', '-') + '.png',
          });
        }
      }
      if ([320, 1536, 358].includes(width)) {
        const f = { width };
        record.flows.push(f);
        try {
          await nav('tonight');
          await get('primary').click();
          await get('screen-atlas').waitFor();
          const agentSearch = async (value) =>
            page.evaluate(
              (value) =>
                window.agent.act({
                  steps: [
                    { ref: 'Search sky', action: 'setValue', args: [value] },
                  ],
                }),
              value,
            );
          f.bridge = await page.evaluate(() =>
            window.agent
              .snapshot()
              .some(
                (c) =>
                  c.label === 'Search sky' && c.actions.includes('setValue'),
              ),
          );
          if (f.bridge) {
            await agentSearch('Orion');
            await page.waitForTimeout(100);
            f.filtered =
              (await get('pick-b').isVisible()) &&
              !(await get('pick-a').isVisible());
          }
          const field = page.getByLabel('Search sky', { exact: true });
          await field.focus();
          await field.press('ControlOrMeta+a');
          await field.pressSequentially('xy999');
          await page.waitForTimeout(90);
          f.empty = (await page.locator('[data-testid^=pick-]').count()) === 0;
          await field.press('ControlOrMeta+a');
          await field.pressSequentially('oRiOn');
          await page.waitForTimeout(100);
          f.keyboard =
            (await get('pick-b').isVisible()) &&
            !(await get('pick-a').isVisible());
          await get('primary').press('Enter');
          await get('screen-object').waitFor();
          const shows = async (label) =>
            (await page.locator('body').innerText())
              .toLowerCase()
              .includes(label.toLowerCase());
          f.selected = await shows(data.objects[1].name);
          await get('primary').click();
          f.pressed =
            (await get('primary').getAttribute('aria-pressed')) === 'true';
          await nav('saved');
          f.saved = await shows(data.objects[1].name);
          await get('primary').click();
          await get('time').fill('23:15');
          await get('primary').press('Enter');
          await get('confirmed').waitFor();
          f.committed = (await get('confirmed').innerText()).includes('23:15');
          await nav('tonight');
          await nav('session');
          f.retained =
            (await get('time').inputValue()) === '23:15' &&
            (await shows(data.objects[1].name));
          await nav('object');
          f.returned =
            (await get('primary').getAttribute('aria-pressed')) === 'true';
          await get('primary').click();
          await nav('saved');
          f.removed = !(await shows(data.objects[1].name));
        } catch (e) {
          f.error = String(e).split('\n')[0];
        }
        f.pass = !f.error && Object.values(f).every(Boolean);
      }
      await page.evaluate(() => window.dispose());
      await page.waitForTimeout(60);
      if (await page.locator('#app *').count()) record.errors.push('unmount');
    }
  } catch (e) {
    record.errors.push(String(e).split('\n')[0]);
  } finally {
    await page.close();
  }
  fs.writeFileSync(
    'eval/orbit/runs/' + key + '/' + step + '/' + stage + '-check.json',
    JSON.stringify(record, null, 2) + '\n',
  );
  console.log(
    name,
    record.cases.filter((r) => r.pass).length,
    record.cases.length,
    record.flows.map((f) =>
      Object.keys(f).filter((k) => !f[k] || k === 'error'),
    ),
    record.errors,
  );
  if (record.cases.length !== (revision ? 30 : 25) || record.errors.length)
    process.exitCode = 1;
}
try {
  for (const key of keys.filter(
    (k) => !process.argv[2] || k === process.argv[2],
  ))
    for (const step of steps.filter(
      (s) => !process.argv[3] || s === process.argv[3],
    ))
      await Promise.all(
        ['first', 'final'].map((stage) => check(key, step, stage)),
      );
} finally {
  await browser.close();
}
