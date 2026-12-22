import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { typeRhythm } from '../lib/rhythm.js';

// Authored primitives, combined independently with the numeric search.
const arrangements = [
  {
    id: 'broadside',
    flow: 'headline above a panoramic graphic, controls below',
    share: 1,
    art: 0.22,
  },
  {
    id: 'diptych',
    flow: 'copy and controls left, full-height graphic right, art between title and controls on phone',
    share: 0.47,
    art: 0.31,
  },
  {
    id: 'margin',
    flow: 'narrow illustration left, broad title and controls right; on phone art follows controls',
    share: 0.62,
    art: 0,
  },
];
const faces = [
  {
    id: 'black',
    name: 'Geist',
    style: 'normal',
    weight: 880,
    voice: 'heavy grotesk, poster impact',
  },
  {
    id: 'italic',
    name: 'News',
    style: 'italic',
    weight: 430,
    voice: 'italic serif, lyrical editorial',
  },
  {
    id: 'book',
    name: 'Geist',
    style: 'normal',
    weight: 480,
    voice: 'regular sans, restrained signage',
  },
];
export async function proof(plan, content, grid) {
  const fontData = ['geist', 'news'].map((name) =>
    readFileSync(new URL('../dist/' + name + '.woff2', import.meta.url)),
  );
  const fonts = fontData.map((data) =>
    createHash('sha256').update(data).digest('hex'),
  );
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.setContent(
      '<style>' +
        fontData
          .map(
            (data, i) =>
              '@font-face{font-family:' +
              (i ? 'News;font-style:italic' : 'Geist') +
              ';font-weight:100 900;src:url(data:font/woff2;base64,' +
              data.toString('base64') +
              ')}',
          )
          .join('') +
        '</style>',
    );
    const candidates = [];
    for (const structure of arrangements)
      for (const face of faces)
        for (const density of plan.type?.density
          ? [plan.type.density]
          : ['tight', 'balanced', 'spacious']) {
          // Keep different scale/gutter combinations rather than the single closest point.
          const seen = new Set();
          for (const g of grid) {
            const key = [g.title, g.gap].join('/');
            if (seen.has(key)) continue;
            seen.add(key);
            const style = { density, weight: face.weight, ...plan.type };
            const sizes = plan.widths.map((w) =>
              Math.min(g.title, Math.round(w * 0.14)),
            );
            const rhythms = sizes.map((s) => typeRhythm(s, style));
            candidates.push({
              structure,
              face,
              style,
              pad: g.pad,
              gap: g.gap,
              title: g.title,
              rhythms,
              columns: g.columns,
              deviation: g.deviation,
            });
          }
        }
    const measured = await page.evaluate(
      async ({ candidates, plan, content }) => {
        const loaded = await Promise.all([
          document.fonts.load('880 48px Geist'),
          document.fonts.load('italic 430 48px News'),
        ]);
        if (loaded.some((f) => !f.length)) throw Error('Missing proof fonts');
        const make = (parent, css, text = '') => {
          const n = document.createElement('div');
          n.style.cssText = css;
          n.textContent = text;
          parent.append(n);
          return n;
        };
        const rows = [];
        for (const [i, c] of candidates.entries())
          for (const [j, w] of plan.widths.entries()) {
            const r = c.rhythms[j],
              a = c.structure;
            const split = c.columns[j] >= 2 && a.share !== 1;
            const width = w - 2 * c.pad,
              available = split ? Math.floor((width - c.gap) * a.share) : width;
            const root = make(
              document.body,
              'position:absolute;display:flex;flex-direction:column;left:0;top:0;width:' +
                available +
                'px;gap:' +
                c.gap +
                'px;contain:layout style',
            );
            const h = make(
              root,
              'text-wrap:balance;font:' +
                c.face.style +
                ' ' +
                r.weight +
                ' ' +
                r.title +
                'px/' +
                r.leading +
                ' ' +
                c.face.name +
                ';letter-spacing:' +
                r.trackingEm +
                'em',
              content.heading,
            );
            if (!split && a.art)
              make(
                root,
                'height:' + Math.round(Math.min(width * a.art, 210)) + 'px',
              );
            const body = make(
              root,
              'font:' +
                r.body +
                'px/' +
                r.bodyLeading +
                ' Geist;letter-spacing:' +
                r.bodyTrackingEm +
                'em;max-width:' +
                r.measureCh +
                'ch',
              content.copy,
            );
            const btn = make(
              root,
              'box-sizing:border-box;min-height:' +
                plan.min +
                'px;padding:10px;font:600 16px/1.25 Geist',
              content.action,
            );
            rows.push({ root, i, j, available, h, body, btn, r, w, split });
          }
        return rows.map(
          ({ root, i, j, available, h, body, btn, r, w, split }) => {
            const lines = Math.round(
              h.getBoundingClientRect().height / (r.title * r.leading),
            );
            const bottom =
              Math.ceil(btn.getBoundingClientRect().bottom) +
              2 * candidates[i].pad;
            const overflow = Math.max(
              ...[h, body, btn].map((e) => e.scrollWidth - e.clientWidth),
            );
            const limit = content.heights?.[j] ?? (w < 600 ? 740 : 850);
            return {
              i,
              w,
              split,
              available,
              lines,
              bottom,
              limit,
              overflow,
              pass:
                lines >= 1 &&
                overflow === 0 &&
                available >= plan.min &&
                bottom <= limit &&
                btn.getBoundingClientRect().height >= plan.min,
            };
          },
        );
      },
      { candidates, plan, content },
    );
    const viable = [],
      rejected = { overflow: 0, height: 0, other: 0 };
    for (const [i, c] of candidates.entries()) {
      const metrics = measured.slice(
        i * plan.widths.length,
        (i + 1) * plan.widths.length,
      );
      if (!metrics.every((m) => m.pass)) {
        rejected[
          metrics.some((m) => m.overflow)
            ? 'overflow'
            : metrics.some((m) => m.bottom > m.limit)
              ? 'height'
              : 'other'
        ]++;
        continue;
      }
      // Distance to authored targets is a within-family tie breaker only.
      const factors = {
        deviation: c.deviation,
        wraps: metrics.map((m) => m.lines),
        slack: metrics.map((m) => m.limit - m.bottom),
      };
      viable.push({ ...c, metrics, factors });
    }
    return {
      version: browser.version(),
      fonts,
      tested: candidates.length,
      rejected,
      viable: viable.sort((a, b) => a.deviation - b.deviation),
    };
  } finally {
    await browser.close();
  }
}
