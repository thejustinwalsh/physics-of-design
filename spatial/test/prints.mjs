import { chromium, webkit } from 'playwright';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { printBrief } from '../site/cover-plans.mjs';
const site = process.env.SITE || 'http://127.0.0.1:4177/';
const devices = [
  [390, 844],
  [820, 1180],
  [1440, 900],
  [320, 658],
  [320, 568],
  [900, 400],
  [768, 1024],
  [1024, 768],
];
const editions = ['Cosmos', 'Dahlia', 'Aster'];
const sources = [
  'prints.html',
  'prints.js',
  'site.css',
  'prints.css',
  ...editions.map((name) => name + '.png'),
  'news.woff2',
  'geist.woff2',
  'mono.woff2',
  ...JSON.parse(readFileSync('.local/print-modules.json'))
    .filter((x) => x.includes('chunk-'))
    .map((x) => x.slice(5)),
].map((f) => resolve('dist', f));
const digest = createHash('sha256');
sources.forEach((file) => digest.update(readFileSync(file)));
const revision = digest.digest('hex');
const getRow = async (page, id) =>
  page.evaluate((id) => {
    const report = window.printReport;
    const action = document.querySelector('[data-action]'),
      title = document.querySelector('.caption h1'),
      body = document.querySelector('.caption p');
    const a = getComputedStyle(action),
      t = getComputedStyle(title),
      b = getComputedStyle(body);
    const r = action.getBoundingClientRect(),
      h = title.getBoundingClientRect(),
      p = body.getBoundingClientRect();
    const hit = [
      [0.1, 0.15],
      [0.9, 0.15],
      [0.1, 0.85],
      [0.9, 0.85],
      [0.5, 0.5],
    ].every(([x, y]) =>
      action.contains(
        document.elementFromPoint(r.x + r.width * x, r.y + r.height * y),
      ),
    );
    return {
      report,
      row: {
        id,
        height: innerHeight,
        top: r.top,
        bottom: r.bottom,
        crossAxisFits: r.x >= 0 && r.right <= innerWidth,
        reach: hit && !action.disabled,
        minTarget: Math.min(
          ...Array.from(document.querySelectorAll('button'), (el) => {
            const box = el.getBoundingClientRect();
            return Math.min(box.width, box.height);
          }),
        ),
        overflow: Math.max(
          document.documentElement.scrollWidth - innerWidth,
          0,
        ),
        fg: a.color,
        bg: a.backgroundColor,
        insetBottom: parseFloat(
          getComputedStyle(document.querySelector('main')).paddingBottom,
        ),
        type: {
          title: parseFloat(t.fontSize),
          lines: Math.round(h.height / parseFloat(t.lineHeight)),
          weight: Number(t.fontWeight),
          trackingEm: parseFloat(t.letterSpacing) / parseFloat(t.fontSize),
          leading: parseFloat(t.lineHeight) / parseFloat(t.fontSize),
          body: parseFloat(b.fontSize),
          bodyLeading: parseFloat(b.lineHeight) / parseFloat(b.fontSize),
          bodyTrackingEm: parseFloat(b.letterSpacing) / parseFloat(b.fontSize),
          gap: p.top - h.bottom,
          intact: [title, body].every(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1,
          ),
        },
      },
    };
  }, id);
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  const cwd = mkdtempSync(resolve('.local/print-check-'));
  const rows = { first: [], final: [] };
  const evidence = [];
  const errors = [];
  const client = new Client({ name: 'print-proof', version: '1' });
  try {
    const p = await browser.newPage({
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    for (const [width, height] of devices) {
      await p.setViewportSize({ width, height });
      for (const name of editions)
        for (const long of [false, true]) {
          const id = width + 'x' + height + '-' + name + (long ? '-long' : '');
          const query = '?print=' + name + (long ? '&long' : '');
          for (const stage of ['first', 'final']) {
            await p.goto(
              site +
                'prints.html' +
                query +
                (stage === 'first' ? '&draft' : ''),
            );
            await p.waitForSelector('[data-ready]');
            await p.evaluate(() => document.fonts.ready);
            const { report, row } = await getRow(p, id);
            assert.equal(report.current.bottom, row.bottom, id);
            assert.equal(report.width, width);
            assert.equal(report.edition.long, long);
            if (stage === 'final')
              assert.ok(
                report.alternative.pass,
                JSON.stringify(report.alternative),
              );
            assert.equal(report.edition.index, editions.indexOf(name));
            assert.equal(row.overflow, 0, id);
            assert.equal(row.type.intact, true, id);
            assert.ok(row.type.lines <= 2, id);
            assert.equal(
              await p
                .locator('.engraving')
                .evaluate((e) => getComputedStyle(e).animationName),
              'none',
            );
            if (stage === 'final') {
              assert.ok(
                report.pass &&
                  row.reach &&
                  row.bottom + row.insetBottom <= height,
                JSON.stringify({ id, report, row }),
              );
              evidence.push(report);
            }
            rows[stage].push(row);
          }
        }
      console.log(engine.name(), width, 'short and long titles, three plates');
    }
    for (const stage of ['first', 'final']) {
      mkdirSync(join(cwd, stage));
      writeFileSync(
        join(cwd, stage, 'metrics.json'),
        JSON.stringify({ revision, min: 44, rows: rows[stage] }),
      );
    }
    await p.goto(site + 'prints.html?print=Aster&long&guides');
    await p.waitForSelector('[data-ready]');
    for (const [w, h] of [
      [1440, 900],
      [320, 568],
      [820, 1180],
      [900, 400],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForFunction(
        ([w, h]) =>
          window.printReport.width === w && window.printReport.height === h,
        [w, h],
      );
      assert.equal(
        await p.evaluate(() => window.printReport.pass),
        true,
        'resize with guides ' + w,
      );
    }
    const required = rows.final.map((r) => r.id);
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [resolve('lib/mcp.js')],
        cwd,
        env: {
          DT_STORE: ':memory:',
          DT_BROWSER: JSON.stringify({
            sources,
            required,
            typography: required,
          }),
        },
      }),
    );
    async function call(tool, args) {
      const r = await client.callTool({
        name: 'design_' + tool,
        arguments: args,
      });
      assert.ok(!r.isError, r.content[0].text);
      return JSON.parse(r.content[0].text);
    }
    const plan = await call('plan', printBrief);
    const layout = await call('explore', { ref: plan.ref });
    const first = await call('measure', { ref: layout.ref, stage: 'first' });
    assert.equal(first.pass, false);
    const refine = await call('refine', {
      ref: first.ref,
      cases: rows.first
        .filter((r) => r.id.startsWith('390x844-Cosmos'))
        .map((r) => ({
          id: r.id,
          controls: [
            {
              id: 'art',
              current: evidence.find(
                (v) =>
                  v.width === 390 &&
                  v.edition.long === r.id.endsWith('-long') &&
                  v.edition.index === 0,
              ).trials[0].art,
              min: 235,
              influence: 1,
              cost: 3,
            },
            {
              id: 'gap',
              current: layout.handoff.gap,
              min: 12,
              influence: 2,
              cost: 1,
            },
          ],
        })),
    });
    for (const proposal of refine.proposals) {
      const actual = evidence.find(
        (v) =>
          v.width === 390 &&
          v.edition.long === proposal.id.endsWith('-long') &&
          v.edition.index === 0,
      ).current;
      assert.equal(actual.art, Math.floor(proposal.values[0].value));
      assert.equal(actual.gap, Math.floor(proposal.values[1].value));
    }
    const measured = await call('measure', { ref: layout.ref, stage: 'final' });
    const verified = await call('verify', { ref: measured.ref });
    assert.ok(verified.pass, JSON.stringify(measured));
    const replay = await call('plan', { surface: printBrief.surface });
    assert.ok(replay.reusedLayout);
    console.log(engine.name(), 'MCP', verified, measured.ref);
    writeFileSync(
      '.local/prints-' + engine.name() + '.json',
      JSON.stringify(
        {
          revision,
          plan,
          layout,
          first,
          refine,
          measured,
          verified,
          replay,
          evidence,
        },
        null,
        2,
      ),
    );
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(site + '#layout');
    const demo = p.locator('#layout'),
      frame = p.frameLocator('#layout iframe');
    await demo.locator('.record [data-pass=true]').waitFor();
    assert.deepEqual(
      await frame.locator('.print-list img').evaluateAll(async (images) => {
        await Promise.all(images.map((img) => img.decode()));
        return images.map((img) => img.naturalWidth);
      }),
      [320, 320, 320],
    );
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(
      await frame
        .locator('.plate-art .petal')
        .first()
        .evaluate((e) => getComputedStyle(e).animationName),
      'flower',
    );
    await p.emulateMedia({ reducedMotion: 'reduce' });
    for (const [device, width] of [
      ['Desktop', 1440],
      ['iPad', 820],
      ['Phone', 390],
    ]) {
      await demo.getByRole('button', { name: device, exact: true }).tap();
      await demo
        .locator('.record b')
        .filter({ hasText: width + 'px' })
        .waitFor();
      await demo.locator('[data-pass=true]').waitFor();
    }
    await demo.getByRole('button', { name: 'Larger print', exact: true }).tap();
    await frame.locator('[data-priority=art]').waitFor();
    const size = await frame
      .locator('h1')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    await demo.getByRole('button', { name: 'Larger type', exact: true }).tap();
    await frame.locator('[data-priority=type]').waitFor();
    assert.ok(
      (await frame
        .locator('h1')
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))) > size,
    );
    await demo.getByText('Long title', { exact: true }).press('Space');
    await frame.locator('h1').filter({ hasText: 'summer' }).waitFor();
    await demo.getByText('Show dimensions').tap();
    await frame.locator('.guides:visible').waitFor();
    for (const [label, selector] of [
      ['Title', 'h1'],
      ['Artwork', '.plate-art'],
      ['Action', '[data-action]'],
    ]) {
      const a = await frame.locator('[data-for=' + label + ']').boundingBox(),
        b = await frame.locator(selector).boundingBox();
      for (const key of ['x', 'y', 'width', 'height'])
        assert.ok(Math.abs(a[key] - b[key]) < 1);
    }
    await demo.getByText('Show first layout').tap();
    await demo.locator('.record [data-pass=false]').waitFor();
    await demo.getByText('Show first layout').tap();
    await demo.locator('.record [data-pass=true]').waitFor();
    await demo.getByText('Dahlia', { exact: true }).tap();
    await frame.locator('h1').filter({ hasText: 'Dahlia' }).waitFor();
    await demo.getByText('Inspect the agent’s measurements').click();
    const [file] = await Promise.all([
      p.waitForEvent('download'),
      demo.locator('.trial-data a').click(),
    ]);
    const saved = JSON.parse(readFileSync(await file.path(), 'utf8'));
    assert.equal(saved.browser.edition.index, 1);
    assert.equal(saved.browser.edition.long, true);
    await demo.getByText('Show dimensions').tap();
    const [svg] = await Promise.all([
      p.waitForEvent('download'),
      frame.locator('[data-action]').click(),
    ]);
    assert.equal(svg.suggestedFilename(), 'Dahlia.svg');
    assert.ok(
      readFileSync(await svg.path(), 'utf8').includes('linearGradient'),
    );
    await p.evaluate(() => window.unmountSpatial());
    assert.equal(await p.locator('iframe').count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await client.close();
    await browser.close();
  }
}
