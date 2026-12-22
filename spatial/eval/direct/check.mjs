import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: 'chrome' });
const failures = [];
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 940 },
    hasTouch: true,
  });
  p.on('pageerror', (e) => failures.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:4328/');
  for (const id of ['signal', 'drift'])
    for (const stage of ['first', 'final']) {
      await p.selectOption('#brief', id);
      await p.selectOption('#stage', stage);
      for (const index of [0, 1, 2, 3, 4, 5]) {
        await p.selectOption('#size', { index });
        for (const i of [0, 1]) {
          const frame = p.locator('iframe').nth(i).contentFrame();
          const title = frame.locator('h1');
          await title.waitFor({ timeout: 12000 });
          const text = (await title.innerText())
            .toLowerCase()
            .replace(/\s/g, '');
          assert.ok(
            text.includes(id === 'signal' ? 'signalpress' : 'quietatlas'),
          );
          if (index >= 4)
            assert.ok(
              text.includes(id === 'signal' ? 'international' : 'northern'),
            );
          if (index === 1) {
            await frame
              .getByRole('button', {
                name: id === 'signal' ? 'Studio' : 'Fjord',
                exact: true,
              })
              .tap();
            await frame
              .getByRole('button', {
                name: id === 'signal' ? 'Reserve pass' : 'Save field note',
                exact: true,
              })
              .press('Enter');
            await frame
              .getByText(id === 'signal' ? /reserved/i : /saved/i)
              .first()
              .waitFor();
          }
        }
        assert.equal(await p.locator('#numbers').isVisible(), false);
      }
      await p.getByRole('button', { name: 'Tie', exact: true }).tap();
    }
  for (const width of [320, 360, 820, 1440]) {
    await p.setViewportSize({ width, height: 844 });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
  }
  for (const id of ['signal', 'drift'])
    for (const label of ['A', 'B']) {
      await p.selectOption('#brief', id);
      await p.selectOption('#stage', label);
      await p.selectOption('#size', { index: 1 });
      assert.equal(await p.locator('footer').isVisible(), false);
      for (const [i, version] of ['first', 'final'].entries()) {
        const el = p.locator('iframe').nth(i);
        assert.equal(
          await el.getAttribute('src'),
          id + '-' + version + '-' + label + '.html',
        );
        await el.contentFrame().locator('h1').waitFor();
      }
      assert.equal(await p.locator('article p').count(), 2);
    }
  await p.reload();
  assert.equal(await p.locator('#stage').inputValue(), 'B');
  await p.locator('#reveal summary').press('Enter');
  assert.match(await p.locator('#numbers').innerText(), /direct MCP/);
  assert.deepEqual(failures, []);
  console.log(
    'Live gallery, 48 frames, 8 interactions, anonymous picks, disclosure and width checks passed',
  );
} finally {
  await b.close();
}
