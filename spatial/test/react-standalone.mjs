// Exploratory after a ceiling result. Deliberately separate from the original matrix.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const stress = JSON.parse(fs.readFileSync('eval/orbit/stress.json'));
const regular = JSON.parse(fs.readFileSync('eval/orbit/revision.json'));
fs.mkdirSync('.local', { recursive: true });
const records = [];
const errors = [];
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

try {
  const page = await b.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(4000);
  page.on('pageerror', (e) => errors.push(e.message));
  for (const long of [false, true]) {
    const data = long ? stress.data : regular;
    const scenarios = long
      ? stress.scenarios
      : [
          [320, 640, 100],
          [430, 932, 100],
          [768, 900, 100],
          [1024, 768, 100],
          [1536, 960, 100],
          [358, 692, 125],
        ];
    const cases = [];
    for (const [width, height, scale] of scenarios) {
      await page.setViewportSize({ width, height });
      await page.goto(base + 'night-signal.html?test' + (long ? '&long' : ''));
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
        if (!long && screen === 'tonight' && [430, 1536].includes(width))
          await page.screenshot({ path: '.local/night-' + width + '.png' });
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
              mode: document.querySelector('.orbit-app').dataset.arrangement,
              declared: document.querySelector('.orbit-app').dataset.reach,
              min: Math.min(
                ...[...document.querySelectorAll('button,input')].map((el) =>
                  Math.min(el.offsetWidth, el.offsetHeight),
                ),
              ),
              rest: !document.getAnimations().length,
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
            facts.rest &&
            facts.min >= 48 &&
            facts.declared === 'fit' &&
            facts.reach &&
            facts.overflow <= 0 &&
            !facts.clipped &&
            facts.name,
        });
      }
    }

    records.push({ long, scenarios, cases });
    console.log(
      long ? 'stress' : 'regular',
      cases.filter((c) => c.pass).length,
      cases.filter((c) => !c.pass),
    );
  }
  const id = (name) => page.getByTestId(name);
  const press = async (name) => {
    await id(name).focus();
    await page.keyboard.press('Enter');
  };
  const flows = [];
  for (const width of [358, 820, 1440]) {
    await page.setViewportSize({ width, height: width === 358 ? 692 : 900 });
    await page.goto(base + 'night-signal.html?test');
    await id('title').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const sizes = () =>
      page.evaluate(() =>
        ['h1', 'dd'].map((tag) =>
          parseFloat(getComputedStyle(document.querySelector(tag)).fontSize),
        ),
      );
    const before = await sizes();
    const zoom = await page.addStyleTag({
      content: 'html{font-size:125%!important}',
    });
    await page.waitForTimeout(120);
    const after = await sizes();
    assert.ok(after.every((v, i) => v > before[i]));
    await zoom.evaluate((el) => el.remove());
    await press('primary');
    const search = page.getByLabel('Search sky');
    await search.pressSequentially('unknown', { delay: 30 });
    assert.equal(await search.inputValue(), 'unknown');
    assert.ok(await id('primary').isDisabled());
    assert.equal(
      await page.locator('.orbit-app').getAttribute('data-reach'),
      'disabled',
    );
    await search.fill('');
    await search.pressSequentially('Orion', { delay: 30 });
    assert.equal(
      await page.locator('.orbit-app').getAttribute('data-reach'),
      'fit',
    );
    await press('primary');
    assert.match(await id('title').innerText(), /Orion/);
    await id('primary').click();
    assert.equal(await id('primary').getAttribute('aria-pressed'), 'true');
    await id('nav-saved').click();
    await id('pick-b').waitFor();
    await press('primary');
    await id('time').fill('23:45');
    await press('primary');
    assert.match(await id('confirmed').innerText(), /23:45/);
    await page.setViewportSize({ width: 320, height: 230 });
    await page.waitForFunction(
      () => document.querySelector('.orbit-app').dataset.reach === 'scroll',
    );
    await id('nav-atlas').click();
    assert.equal(await search.inputValue(), 'Orion');
    await page.setViewportSize({ width, height: 900 });
    await id('nav-session').click();
    assert.equal(await id('time').inputValue(), '23:45');
    await id('pick-b').click();
    await press('primary');
    assert.equal(await id('primary').getAttribute('aria-pressed'), 'false');
    await id('nav-saved').click();
    assert.equal(await id('pick-b').count(), 0);
    await page.evaluate(() => window.dispose());
    await page.setViewportSize({ width: 400, height: 550 });
    assert.equal(await page.locator('.orbit-app').count(), 0);
    flows.push({ width, before, after });
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(base + 'night-signal.html?test');
  await page.waitForFunction(() =>
    document.getAnimations().some((a) => a.animationName === 'trace'),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.getAnimations().length === 0);
  assert.deepEqual(errors, []);
  assert.ok(records.every((r) => r.cases.every((c) => c.pass)));
  fs.writeFileSync(
    '.local/react-followup.json',
    JSON.stringify(
      {
        browser: b.version(),
        flows,
        sha256: createHash('sha256')
          .update(fs.readFileSync('dist/night-signal.js'))
          .update(fs.readFileSync('dist/night-signal.css'))
          .digest('hex'),
        records,
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  await b.close();
}
