import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
import { publicBase } from '../site/social.mjs';
import { projects, comparisonPage } from '../site/field-projects.ts';

const base = publicBase(),
  server = process.env.SITE || 'http://127.0.0.1:4177/';
const files = (await readdir('dist')).filter((name) => name.endsWith('.html'));
const { records } = JSON.parse(await readFile('.local/social.json', 'utf8'));
assert.equal(files.length, Object.keys(records).length);
assert.equal(
  publicBase('https://example.org/design').href,
  'https://example.org/design/',
);
assert.throws(() => publicBase('javascript:void(0)'));
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(8000);
  const ids = new Set(),
    titles = new Set();
  for (const file of files) {
    const slug = file.slice(0, -5),
      record = records[slug];
    // Inert DOMParser mimics a crawler. No React, execution or network needed.
    const tags = await p.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const tags = {};
        for (const tag of doc.head.querySelectorAll(
          'meta[property],meta[name],link[rel=canonical]',
        )) {
          const key = tag.getAttribute('property') || tag.name || tag.rel;
          if (Object.hasOwn(tags, key)) throw Error('Duplicate ' + key);
          tags[key] = tag.content || tag.href;
        }
        return tags;
      },
      await readFile('dist/' + file, 'utf8'),
    );
    const canonical = new URL(slug === 'index' ? './' : file, base).href;
    assert.equal(tags.canonical, canonical);
    assert.equal(tags['og:url'], canonical);
    assert.equal(tags['og:site_name'], 'Design Theory');
    assert.equal(tags['og:type'], 'website');
    assert.equal(tags['og:image:type'], 'image/png');
    assert.equal(tags['twitter:card'], 'summary_large_image');
    for (const tag of ['title', 'description', 'image', 'image:alt']) {
      const value = tags['og:' + tag];
      assert.ok(
        value?.trim() && !/\b(undefined|null)\b/.test(value),
        file + ': ' + tag,
      );
      assert.equal(value, tags['twitter:' + tag]);
    }
    assert.equal(tags.description, tags['og:description']);
    titles.add(tags['og:title']);
    assert.equal(tags['og:image'], new URL(record.file, base).href);
    const png = await readFile('dist/' + record.file);
    const hash = createHash('sha256').update(png).digest('hex').slice(0, 12);
    ids.add(hash);
    assert.equal(record.file, 'og-' + slug + '-' + hash + '.png');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    assert.equal(tags['og:image:width'], '1200');
    assert.equal(tags['og:image:height'], '630');
    assert.ok(record.ink.pass && record.accent.pass && png.length < 1500000);
    assert.ok(record.sizes.every((s) => s >= 60));
  }
  assert.equal(ids.size, files.length);
  assert.equal(titles.size, files.length);
  for (const project of projects) {
    const route = comparisonPage(project.id);
    await p.goto(new URL(route, server).href);
    const select = p.locator('.field-select select');
    await select.waitFor();
    assert.equal(await select.inputValue(), project.id);
    assert.deepEqual(
      await p
        .locator('.field-pane iframe')
        .evaluateAll((frames) => frames.map((f) => f.getAttribute('src'))),
      project.final.map((slug) => './' + slug + '.html'),
    );
  }
  await p.goto(
    new URL('cases.html?app=drift&stage=first&device=tablet', server).href,
  );
  await p.waitForURL('**/compare-drift.html?stage=first&device=tablet');
  assert.equal(await p.locator('.field-select select').inputValue(), 'drift');
  console.log(
    files.length +
      ' unique link previews validated with static heads, PNG dimensions, content hashes and five live comparisons',
  );
} finally {
  await browser.close();
}
