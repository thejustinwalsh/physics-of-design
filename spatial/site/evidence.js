import { observeGrowth } from '../src/motion.ts';
const dispose = Array.from(document.querySelectorAll('.sun,.metric'), (el) =>
  observeGrowth(
    el,
    (p) => {
      if (p > 0) el.classList.add('sprouted');
    },
    { once: true },
  ),
);
addEventListener('pagehide', (e) => {
  if (!e.persisted) dispose.forEach((stop) => stop());
});
