import { chromium } from 'playwright';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { typeRhythm } from '../lib/type.js';
const base = process.env.SITE || 'http://127.0.0.1:4177/';
const browser = await chromium.launch({ channel: 'chrome' });
const data = [],
  errors = [];
const assets = new Set(['app.js', 'site.css', 'geist.woff2', 'news.woff2']);
for (const n of assets) {
  if (n.endsWith('.js'))
    for (const [, chunk] of fs
      .readFileSync('dist/' + n, 'utf8')
      .matchAll(/["']\.\/([\w.-]+\.js)["']/g))
      assets.add(chunk);
}
const sources = [...assets].map((n) => resolve('dist', n));
fs.mkdirSync('.local', { recursive: true });
const hash = createHash('sha256');
for (const path of sources) hash.update(fs.readFileSync(path));
const revision = hash.digest('hex');
const bundle = (
  await build({
    entryPoints: ['lib/type.js'],
    format: 'iife',
    globalName: 'DT',
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const widths = [320, 390, 740, 768, 1024, 1440, 2000];
const names = [
  'Night Garden',
  'Wildflowers of the Northern Hemisphere',
  'W'.repeat(72),
];
const options = ['tight', 'balanced', 'spacious'];
const dir = fs.mkdtempSync('.local/type-check-');
fs.mkdirSync(dir + '/final');
const client = new Client({ name: 'type-proof', version: '1' });
const required = widths.flatMap((w) => names.map((_, i) => w + '-' + i));
await client.connect(
  new StdioClientTransport({
    cwd: resolve(dir),
    command: process.execPath,
    args: [resolve('lib/mcp.js')],
    env: {
      DT_BROWSER: JSON.stringify({ sources, required, typography: required }),
    },
  }),
);
async function call(name, args) {
  const response = await client.callTool({
    name: 'design_' + name,
    arguments: args,
  });
  assert.ok(!response.isError, response.content[0].text);
  return JSON.parse(response.content[0].text);
}
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(base);
  await page.waitForSelector('.cover h2');
  await page.addScriptTag({ content: bundle });
  await page.evaluate(() => document.fonts.ready);
  for (const density of options) {
    const button = page.getByRole('radio', {
      name: new RegExp('^' + density + '$', 'i'),
    });
    await button.click();
    const rows = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const [i, text] of names.entries()) {
        await page.locator('#cover-title').fill(text);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          scrollTo(0, 0);
        });
        const facts = await page.evaluate(() => {
          const h = document.querySelector('.cover h2'),
            p = h.nextElementSibling;
          const c = document.querySelector('.press-links .primary'),
            r = c.getBoundingClientRect(),
            s = getComputedStyle(c);
          const type = DT.readTypography(h, p);
          const txt = document.querySelector('.press-readout output').innerText;
          const box = h.getBoundingClientRect();
          const probe = DT.fitText(h, {
            min: 18,
            max: 50,
            lines: 2,
            maxHeight: 65,
            rhythm: { density: 'spacious' },
          });
          return {
            type,
            txt,
            probeHeight: probe.height,
            probeFit: probe.fit,
            text: h.innerText,
            overflow: document.documentElement.scrollWidth - innerWidth,
            top: r.top,
            bottom: r.bottom,
            crossAxisFits: r.left >= 0 && r.right <= innerWidth,
            reach: c.contains(
              document.elementFromPoint(
                r.left + r.width / 2,
                r.top + r.height / 2,
              ),
            ),
            fg: s.color,
            bg: s.backgroundColor,
            minTarget: Math.min(r.width, r.height),
            height: innerHeight,
            contained: box.left >= 0 && box.right <= innerWidth,
          };
        });
        const {
          text: actual,
          txt,
          contained,
          probeHeight,
          probeFit,
          ...row
        } = facts;
        assert.equal(actual, text);
        assert.ok(
          contained && row.type.intact && !row.overflow,
          JSON.stringify({ width, density, i, facts }),
        );
        assert.ok(
          txt.includes(row.type.title + 'px · ' + row.type.lines + ' line'),
          txt + JSON.stringify(row.type),
        );
        const expected = typeRhythm(
          row.type.title,
          { density, weight: 430, measureCh: 38 },
          row.type.lines,
        );
        assert.ok(Math.abs(expected.trackingEm - row.type.trackingEm) < 0.001);
        if (probeFit) assert.ok(probeHeight <= 65);
        rows.push({ id: width + '-' + i, ...row });
      }
    }
    const plan = await call('plan', {
      surface: 'cover',
      intent: density + ' text',
      seed: 'ember',
      type: { weight: 430, measureCh: 38 },
    });
    const layout = await call('explore', { ref: plan.ref });
    fs.writeFileSync(
      dir + '/final/metrics.json',
      JSON.stringify({ revision, min: 44, rows }),
    );
    const measured = await call('measure', { ref: layout.ref });
    assert.ok(measured.pass, JSON.stringify(measured));
    const v = await call('verify', { ref: measured.ref });
    assert.equal(v.passed, required.length);
    data.push({
      density,
      rows,
      plan: plan.ref,
      layout: layout.ref,
      measurement: measured.ref,
      verified: v.passed,
    });
    console.log(density, v.passed, 'verified');
    if (density === 'spacious') {
      const original = rows[0].type.leading;
      rows[0].type.leading = 1.8;
      fs.writeFileSync(
        dir + '/final/metrics.json',
        JSON.stringify({ revision, min: 44, rows }),
      );
      assert.equal((await call('measure', { ref: layout.ref })).pass, false);
      rows[0].type.leading = original;
    }
  }
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const input = page.locator('#cover-title');
    await input.fill('');
    assert.equal(await page.locator('.type-metrics').count(), 0);
    await input.pressSequentially('Night Garden', { delay: 16 });
    await page.getByRole('radio', { name: 'Tight', exact: true }).click();
    await page
      .getByRole('radio', { name: 'Tight', exact: true })
      .press('ArrowRight');
    await page.waitForFunction(() =>
      document.querySelector('.type-link').textContent.includes('balanced'),
    );
    const prior = await page.locator('.type-metrics').innerText();
    await page.getByRole('button', { name: 'Iris', exact: true }).click();
    assert.equal(await page.locator('.type-metrics').innerText(), prior);
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Export type CSS ↓' }).click(),
    ]);
    const css = fs.readFileSync(await dl.path(), 'utf8');
    assert.ok(
      css.includes(await page.locator('.type-metrics dd').first().innerText()),
    );
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    '.local/press-type.json',
    JSON.stringify({ browser: browser.version(), revision, data }, null, 2),
  );
} finally {
  await client.close();
  await browser.close();
}
