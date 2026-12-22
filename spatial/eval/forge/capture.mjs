import { chromium } from 'playwright';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { save } from './model.mjs';
export async function capture(dir, brief, audit = false) {
  const source = readFileSync(join(dir, 'App.tsx'), 'utf8');
  const bundle = await build({
    stdin: {
      contents: `import {createRoot} from 'react-dom/client';import App from './App';const root=createRoot(document.querySelector('#app'));root.render(<App title={document.title}/>);window.dispose=()=>root.unmount()`,
      loader: 'tsx',
      resolveDir: process.cwd(),
    },
    plugins: [
      {
        name: 'entry',
        setup(b) {
          b.onResolve({ filter: /^\.\/App$/ }, () => ({
            path: 'App.tsx',
            namespace: 'fixture',
          }));
          b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: source,
            loader: 'tsx',
            resolveDir: process.cwd(),
          }));
          b.onResolve({ filter: /.*/, namespace: 'fixture' }, ({ path }) => {
            if (!/^react(\/jsx-runtime)?$/.test(path))
              throw Error('Only React may be imported');
          });
        },
      },
    ],
    bundle: true,
    jsx: 'automatic',
    write: false,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const host = readFileSync('eval/orbit/host.html', 'utf8')
    .replace('Orbit • Observation planner', brief.title)
    .replace('</html>', '<script src="app.js"></script></html>');
  const browser = await chromium.launch({ channel: 'chrome' });
  const rows = [];
  try {
    for (const [w, h, long] of [
      [360, 740],
      [820, 1024],
      [1440, 900],
      [320, 658, true],
      [1024, 768, true],
    ]) {
      const p = await browser.newPage({
        viewport: { width: w, height: h },
        hasTouch: w < 1200,
        serviceWorkers: 'block',
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message.slice(0, 100)));
      p.setDefaultTimeout(4000);
      await p.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== 'https://app.test') return route.abort();
        const f = url.pathname.slice(1);
        if (!f)
          return route.fulfill({
            body: long ? host.replace(brief.title, brief.alt) : host,
            contentType: 'text/html',
          });
        if (f === 'app.js')
          return route.fulfill({
            body: bundle.outputFiles[0].text,
            contentType: 'text/javascript',
          });
        if (['geist.woff2', 'news.woff2', 'mono.woff2'].includes(f))
          return route.fulfill({
            path: 'dist/' + f,
            contentType: 'font/woff2',
          });
        return route.abort();
      });
      await p.goto('https://app.test');
      await p.waitForSelector('h1');
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(700);
      const snap = () =>
        p.evaluate((audit) => {
          const boxes = [...document.querySelectorAll('button')]
            .filter((b) => b.getClientRects().length)
            .map((b) => b.getBoundingClientRect());
          const heading = document.querySelector('h1'),
            style = getComputedStyle(heading);
          const overset =
            heading.scrollWidth > heading.clientWidth + 1 ||
            heading.scrollHeight > heading.clientHeight + 1;
          const clipping =
            (style.overflowX !== 'visible' &&
              heading.scrollWidth > heading.clientWidth + 1) ||
            (style.overflowY !== 'visible' &&
              heading.scrollHeight > heading.clientHeight + 1);
          return {
            title: heading.innerText,
            font: style.fontFamily,
            px: style.fontSize,
            weight: style.fontWeight,
            overflow: document.documentElement.scrollWidth - innerWidth,
            minTarget: Math.floor(
              Math.min(...boxes.map((b) => Math.min(b.width, b.height))) +
                0.001,
            ),
            clipped: clipping,
            overset,
            clipping,
          };
        }, audit);
      const initial = await snap();
      if (!audit)
        await p.screenshot({
          path: join(dir, w + '.png'),
          animations: 'disabled',
        });
      const button = (name) => p.getByRole('button', { name, exact: true });
      const activate = async (loc) =>
        w < 1200 ? loc.tap() : loc.press('Enter');
      let works = false,
        bottom,
        top,
        feedback,
        player = null,
        total = null,
        applied;
      try {
        const box = await button(brief.action).boundingBox();
        bottom = Math.round(box.y + box.height);
        top = box.y;
        await button(brief.choices[0]).waitFor();
        if (audit) {
          applied = await p.evaluate((action) => {
            const h = getComputedStyle(document.querySelector('h1'));
            const b = Array.from(document.querySelectorAll('button')).find(
              (b) =>
                (b.getAttribute('aria-label') || b.innerText)
                  .toLowerCase()
                  .includes(action.toLowerCase()),
            );
            return {
              ink: b ? getComputedStyle(b).color : null,
              headingColor: h.color,
              tracking: h.letterSpacing,
              leading: h.lineHeight,
              background: b ? getComputedStyle(b).backgroundColor : null,
            };
          }, brief.action);
        }
        const before = audit ? await p.locator('body').innerText() : '';
        await activate(button(brief.choices[1]));
        if (audit) {
          await p.waitForTimeout(250);
          const after = await p.locator('body').innerText();
          if (brief.initial === 'Skerry') {
            const play = p.getByRole('button', { name: /play/i }).first();
            await activate(play);
            const pause = p.getByRole('button', { name: /pause/i }).first();
            await pause.waitFor();
            const timeline = () =>
              p.evaluate(() =>
                JSON.stringify([
                  document.body.innerText,
                  ...Array.from(
                    document.querySelectorAll('input,progress,[aria-valuenow]'),
                    (n) => n.value || n.getAttribute('aria-valuenow'),
                  ),
                ]),
              );
            const start = await timeline();
            await p.waitForTimeout(1150);
            player = start !== (await timeline());
            await activate(pause);
            await play.waitFor();
          } else {
            const count = (s) => s.match(/\$\s*45/g)?.length ?? 0;
            total = count(after) > count(before);
          }
        }
        await activate(button(brief.action));
        await p.waitForTimeout(250);
        const text = await p.locator('body').innerText();
        if (audit) {
          const lines = text.split('\n');
          feedback =
            lines
              .find((l) => l.toLowerCase().includes(brief.result.toLowerCase()))
              ?.slice(0, 150) ?? '';
        }
        works =
          text.toLowerCase().includes(brief.result.toLowerCase()) &&
          text.toLowerCase().includes(brief.choices[1].toLowerCase());
      } catch (e) {
        errors.push(e.message.slice(0, 130));
      }
      const changed = await snap();
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.waitForTimeout(500);
      const moving = await p.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (a) =>
                a.playState === 'running' &&
                Number(a.effect?.getTiming().duration) > 10,
            ).length,
      );
      const intact =
        initial.title.toLowerCase().replace(/\s/g, '') ===
        (long ? brief.alt : brief.title).toLowerCase().replace(/\s/g, '');
      await p.evaluate(() => window.dispose());
      await p.close();
      rows.push({
        w,
        h,
        initial,
        changed,
        bottom,
        moving,
        works,
        intact,
        errors,
        ...(audit ? { top, feedback, player, total, applied } : {}),
        pass:
          (!audit || (player !== false && !!feedback)) &&
          !errors.length &&
          intact &&
          works &&
          !moving &&
          [initial, changed].every(
            (s) => s.minTarget >= 44 && !s.overflow && !s.clipping,
          ),
      });
    }
    save(join(dir, audit ? 'audit.json' : 'checks.json'), {
      revision: createHash('sha256').update(source).digest('hex'),
      rows,
    });
    return rows;
  } finally {
    await browser.close();
  }
}
