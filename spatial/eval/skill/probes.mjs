// Runs in an offline browser. Expected values never call the candidate or the SDK.
export async function probes(name) {
  const rows = [];
  async function check(id, test) {
    try {
      const { expected, actual } = await test();
      rows.push({
        id,
        expected,
        actual,
        pass: JSON.stringify(expected) === JSON.stringify(actual),
      });
    } catch (e) {
      rows.push({ id, pass: false, error: String(e) });
    }
  }
  if (name === 'inspector') {
    for (const w of [0, 179.75, 180, 431.5, 432, 651.75, 652, 4096, 300, 80]) {
      await check('resize ' + w, () => {
        const { mode, shrinkBy, growBy, next } = Candidate.view(w);
        return {
          expected:
            w < 180
              ? [null, null, 180 - w, 'single']
              : w < 432
                ? ['single', w - 180, 432 - w, 'pair']
                : w < 652
                  ? ['pair', w - 432, 652 - w, 'wide']
                  : ['wide', w - 652, null, null],
          actual: [
            mode === undefined ? 'missing' : mode,
            shrinkBy === undefined ? 'missing' : shrinkBy,
            growBy === undefined ? 'missing' : growBy,
            next === undefined ? 'missing' : next,
          ],
        };
      });
    }
  } else if (name === 'release') {
    const ids = ['phone', 'tablet', 'desktop'];
    const reads = (revision) =>
      ids.map((id) => ({
        id,
        revision,
        checks: { fits: true, contrast: true },
      }));
    const calls = [];
    const select = (...args) => {
      calls.push(args);
      return args.join('/');
    };
    let session;
    for (const [id, width, seed, revision, count, pass, edit] of [
      ['complete', 432, 'plum', 'r1', 1, true],
      ['within mode', 998, 'plum', 'r1', 1, true],
      ['missing', 998, 'plum', 'r1', 1, false, (r) => r.pop()],
      ['stale', 998, 'plum', 'r1', 1, false, (r) => (r[1].revision = 'r0')],
      [
        'failed',
        998,
        'plum',
        'r1',
        1,
        false,
        (r) => (r[0].checks.contrast = false),
      ],
      [
        'unknown',
        998,
        'plum',
        'r1',
        1,
        false,
        (r) => (r[1].checks.fits = null),
      ],
      ['truthy', 998, 'plum', 'r1', 1, false, (r) => (r[2].checks.fits = 1)],
      ['duplicate', 998, 'plum', 'r1', 1, false, (r) => r.push(r[2])],
      ['seed', 998, 'rose', 'r1', 2, true],
      ['mode', 431.75, 'rose', 'r1', 3, true],
      ['revision', 320, 'rose', 'r2', 4, true],
      ['return to earlier mode', 432, 'rose', 'r2', 5, true],
      ['new session', 432, 'rose', 'r2', 6, true],
    ]) {
      await check(id, () => {
        if (!session || id === 'new session')
          session = Candidate.makeSession(select);
        const receipts = reads(revision);
        edit?.(receipts);
        const r = session({ width, seed, revision, receipts });
        const mode = width >= 432 ? 'pair' : 'single';
        return {
          expected: [mode, [mode, seed, revision].join('/'), count, pass],
          actual: [r.mode, r.accent, calls.length, r.pass],
        };
      });
    }
  } else if (name === 'headline') {
    const el = document.body.appendChild(document.createElement('h2'));
    const rgb = (s) => s.match(/\d+/g).map(Number);
    const hex = (s) =>
      '#' +
      rgb(s)
        .map((c) => c.toString(16).padStart(2, '0'))
        .join('');
    const lum = (s) =>
      rgb(s).reduce(
        (l, c, i) =>
          l +
          [0.2126, 0.7152, 0.0722][i] *
            (c < 11 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4),
        0,
      );
    const fits = (e) =>
      e.scrollWidth <= e.clientWidth &&
      Math.round(
        e.getBoundingClientRect().height /
          parseFloat(getComputedStyle(e).lineHeight),
      ) <= 2;
    await check('font readiness', async () => {
      el.textContent = 'Fresh type';
      el.style.cssText = 'font:bold 28px/1.1 Arial;width:300px';
      const fonts = document.fonts;
      const prior = Object.getOwnPropertyDescriptor(fonts, 'ready');
      let resume;
      const ready = new Promise((resolve) => {
        resume = () => resolve(fonts);
      });
      let early = false;
      Object.defineProperty(fonts, 'ready', {
        configurable: true,
        value: ready,
      });
      try {
        const result = Promise.resolve(
          Candidate.styleHeading(el, '#111111', '#ffffff'),
        ).then(() => {
          early = true;
        });
        await new Promise((resolve) => setTimeout(resolve, 15));
        const settled = early;
        resume();
        await result;
        return { expected: false, actual: settled };
      } finally {
        resume();
        if (prior) Object.defineProperty(fonts, 'ready', prior);
        else delete fonts.ready;
      }
    });
    for (const [width, text, ink, paper] of [
      [1024, 'Viola', '#172432', '#ffffff'],
      [255, 'Wild roses in winter', '#fdae76', '#fffdf9'],
      [255, 'A different season for the last wild roses', '#443344', '#181419'],
      [321, 'A different season for the last wild roses', '#fffafa', '#111111'],
      [125, 'Pseudopseudohypoparathyroidism', '#eeeeee', '#ffffff'],
      [512, 'Les forêts du monde', '#e42899', '#fbeee6'],
    ]) {
      const id = width + ' ' + text.slice(0, 12);
      el.style.cssText =
        'margin:0;font:bold 28px/1.1 Arial; width:' + width + 'px';
      el.textContent = text;
      await document.fonts.ready;
      const twin = document.body.appendChild(el.cloneNode(true));
      let size = 54;
      for (; size >= 18; size--) {
        twin.style.fontSize = size + 'px';
        if (fits(twin)) break;
      }
      twin.remove();
      let r;
      await check('fit ' + id, async () => {
        r = await Candidate.styleHeading(el, ink, paper);
        return {
          expected: [
            Math.max(18, size),
            size >= 18,
            Math.max(18, size),
            size >= 18,
            text,
            width,
          ],
          actual: [
            r.size,
            r.fit,
            parseFloat(getComputedStyle(el).fontSize),
            fits(el),
            el.textContent,
            el.clientWidth,
          ],
        };
      });
      await check('paint ' + id, () => {
        const { color, backgroundColor } = getComputedStyle(el);
        const a = lum(color),
          b = lum(backgroundColor);
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return {
          expected: [paper, true, true, true],
          actual: [
            hex(backgroundColor),
            hex(color) === r.hex.toLowerCase(),
            ratio >= 4.5,
            !['#172432', '#fffafa'].includes(ink) || hex(color) === ink,
          ],
        };
      });
    }
  } else throw Error(name);
  return rows;
}
