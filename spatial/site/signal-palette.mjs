import { createTheme, themeCSS } from '../lib/theme.js';
import { contrastRatio } from '../lib/palette.js';

// Presentation layer only. The study submissions (including the SVG paths)
// stay byte-for-byte intact. Export the same role audit shown in the gallery.
const signalTheme = createTheme('cobalt poppy');
const t = signalTheme.tokens;
const reserveContrast = contrastRatio(t.onAction, t.accent);
if (reserveContrast < 4.5)
  throw Error('Check Signal Press reservation contrast');
export const signalAudit = { ...signalTheme, reserveContrast };
export const signalInk = `<style id="signal-inks">
${themeCSS(signalTheme)}
#app .signal {
  --paper:var(--dt-canvas);
  --cream:var(--dt-surface);
  --ink:var(--dt-text);
}
.signal .brand-mark, .signal .pass-button[aria-pressed="true"] {
  background-color:var(--dt-action);color:var(--dt-on-action);
}
.signal h1 {color:var(--dt-action)}
.signal .live-dot {background-color:var(--dt-accent)}
.signal .total-label small {color:var(--dt-muted); opacity:1}
.signal .reserve {background-color:var(--dt-accent);color:var(--dt-on-action)}
.signal .reserve:hover {background-color:var(--dt-hover)}
#app .signal button:focus-visible {outline-color:var(--dt-focus)}
#app .signal ::selection {background-color:var(--dt-action);color:var(--dt-on-action)}
.signal .poster [fill="#202218"] {fill:var(--dt-text)}
.signal .poster [stroke="#202218"] {stroke:var(--dt-text)}
.signal .poster [stroke="#f4f03b"] {stroke:var(--dt-focus)}
.signal .poster [fill="#fffdf0"] {fill:var(--dt-surface)}
.signal .poster [stroke="#3855db"], .signal .poster [stroke="#3754ed"] {stroke:var(--dt-action)}
.signal .poster [stroke="#ff594c"], .signal .poster [stroke="#ff5a64"] {stroke:var(--dt-focus)}
.signal .poster [stroke="#ff601b"] {stroke:var(--dt-accent)}
</style>`;
