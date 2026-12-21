import { projectFlowGap } from '../src/flow-gap.ts';
import {
  fitText,
  createTheme,
  swatch,
  contrastRatio,
  observeGrowth,
} from '../src/index.ts';
const byId = (id) => document.getElementById(id);
function wire(id, unit, update) {
  const el = byId(id);
  const draw = () => {
    byId(id + '-out').textContent = el.value + unit;
    update(Number(el.value));
  };
  el.addEventListener('input', draw);
  draw();
  return draw;
}
const spiral = byId('phyllotaxis');
const dots = Array.from({ length: 610 }, (_, i) => {
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  const r = 2.3 + 3.5 * Math.sqrt(i / 610);
  dot.setAttribute('rx', r);
  dot.setAttribute('ry', r * 1.27);
  dot.setAttribute(
    'fill',
    i < 90
      ? '#ffca32'
      : i < 225
        ? '#fa7625'
        : i < 380
          ? '#e54d18'
          : i % 3
            ? '#bed765'
            : '#e5ee99',
  );
  dot.style.setProperty('--i', Math.floor(i / 10));
  spiral.append(dot);
  return dot;
});
const redraw = wire('angle', '°', (angle) => {
  dots.forEach((dot, i) =>
    dot.setAttribute(
      'transform',
      'rotate(' +
        ((i * angle) % 360) +
        ') translate(' +
        8.25 * Math.sqrt(i) +
        ' 0)',
    ),
  );
});
byId('golden').onclick = () => {
  byId('angle').value = '137.508';
  redraw();
};
wire('extent', ' px', (extent) => {
  const result = projectFlowGap(
    {
      currentGap: 20,
      preferredGap: 20,
      minimumGap: 8,
      maximumGap: 24,
      step: 0.5,
      targets: [{ member: 'save', intervalsBefore: 2 }],
      source: 'fixed three-item drawing',
    },
    {
      extent,
      regions: [{ id: 'save', start: 240, end: 328, crossAxisFits: true }],
    },
  );
  document.querySelector('.gap-edge').style.width = (extent / 350) * 100 + '%';
  const content = document.querySelector('.gap-content');
  content.style.gap = ((result.suggestedGap ?? 8) / 350) * 100 + '%';
  content.dataset.failed = String(result.suggestedGap === null);
  byId('gap-note').textContent =
    result.suggestedGap === null
      ? 'Even 8 px fails. Change the layout.'
      : result.suggestedGap +
        ' px gaps · Save ends at ' +
        result.predicted[0].end +
        ' px';
});
import { typeStyles } from '../src/type.ts';
const direction = byId('type-direction');
direction.addEventListener('change', fit);
const trial = byId('trial');
function fit() {
  if (!trial.clientWidth) return;
  const r = fitText(trial, {
    min: 16,
    max: 86,
    lines: 2,
    rhythm: { density: direction.value.toLowerCase(), weight: 400 },
  });
  Object.assign(trial.style, typeStyles(r.rhythm).title);
  byId('type-note').textContent =
    r.size +
    ' px · ' +
    r.lines +
    (r.lines === 1 ? ' line · ' : ' lines · ') +
    r.trials.length +
    ' sizes measured · ' +
    r.rhythm.trackingEm +
    'em tracking · ' +
    r.rhythm.leading +
    '× leading';
}
wire('measure', '%', (width) => {
  trial.style.width = width + '%';
  fit();
});
document.fonts.ready.then(fit);
const observer = new ResizeObserver(fit);
observer.observe(trial.parentElement);
wire('hue', '°', (h) => {
  const seed = swatch(0.74, 0.24, h).hex;
  const { tokens, raw } = createTheme(seed, { harmony: 'analogous' });
  const block = document.querySelector('.ink-trial');
  block.style.background = tokens.surface;
  block.children[0].style.background = raw.accent;
  block.children[1].style.color = tokens.accent;
  byId('color-note').textContent =
    'Petal ' +
    contrastRatio(raw.accent, tokens.surface).toFixed(2) +
    '∶1 · Text ' +
    contrastRatio(tokens.accent, tokens.surface).toFixed(2) +
    '∶1';
});
const stop = observeGrowth(
  spiral,
  (p) => spiral.style.setProperty('--growth', p),
  { once: true },
);
addEventListener('pagehide', (e) => {
  if (!e.persisted) {
    observer.disconnect();
    stop();
  }
});
const heading = document.querySelector('.interval-text strong');
const prose = document.querySelector('.interval-text p');
const presets = Array.from(document.querySelectorAll('[data-ratio]'));
const project = wire('ratio', '×', (ratio) => {
  heading.style.fontSize = ratio + 'em';
  const size = parseFloat(getComputedStyle(prose).fontSize);
  byId('interval-value').textContent =
    (size * ratio).toFixed(2) +
    ' / ' +
    size +
    ' px · ' +
    Math.log2(ratio).toFixed(3) +
    ' octaves';
  presets.forEach((b) =>
    b.setAttribute('aria-pressed', String(Number(b.dataset.ratio) === ratio)),
  );
});
presets.forEach(
  (b) =>
    (b.onclick = () => {
      byId('ratio').value = b.dataset.ratio;
      project();
    }),
);
byId('recipe').href = '#intervals';
byId('recipe').onclick = () => {
  const ratio = Number(byId('ratio').value);
  const measure = (el) => {
    const style = getComputedStyle(el);
    return {
      text: el.textContent,
      family: style.fontFamily,
      weight: style.fontWeight,
      size: style.fontSize,
      lineHeight: style.lineHeight,
      tracking: style.letterSpacing,
      width: el.getBoundingClientRect().width,
      height: el.getBoundingClientRect().height,
    };
  };
  const recipe = {
    kind: 'Exploratory specimen. No preference recorded.',
    ratio,
    log2Ratio: Math.log2(ratio),
    heading: measure(heading),
    body: measure(prose),
    viewport: innerWidth,
    source: location.pathname + '#intervals',
  };
  byId('recipe').href =
    'data:application/json;charset=utf-8,' +
    encodeURIComponent(JSON.stringify(recipe, null, 2));
};
