import { typeStyles, fitText } from '../src/type.ts';
const byId = (id) => document.getElementById(id);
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
const measure = byId('measure');
function setMeasure() {
  byId('measure-out').textContent = measure.value + '%';
  trial.style.width = measure.value + '%';
  fit();
}
measure.addEventListener('input', setMeasure);
setMeasure();
// WebKit resolves the individual face before the document-wide layout.
document.fonts.load('italic 400 32px News').then(fit, fit);
const observer = new ResizeObserver(fit);
observer.observe(trial.parentElement);
addEventListener('pagehide', (event) => {
  if (!event.persisted) observer.disconnect();
});
