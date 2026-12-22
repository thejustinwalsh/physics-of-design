import {
  chooseArrangement,
  createLayout,
  fitText,
  measureFold,
  projectFold,
  readTypography,
  typeStyles,
  contrastRatio,
} from '../src/index';
import {
  flowers,
  prints,
  printTitle,
  type Edition,
  type Mode,
  type Report,
  type Trial,
} from './print-data';

const {
  input,
  plan,
  result: { handoff },
} = prints;
const gallery = createLayout([
  {
    id: 'Triptych',
    columns: [input.column * 1.65, input.column, 182],
    gap: handoff.gap,
  },
  { id: 'Spread', columns: [input.column, 238], gap: handoff.gap },
  { id: 'Portrait', columns: [0] },
]);

type CaptionGroup = {
  height: number;
  titles: ReturnType<typeof fitText>[];
};
export type PrintFits = Map<string, CaptionGroup>;

// The agent sets the preferred prominence of the print. Test actual line breaks,
// then solve the remaining vertical deficit with bounded changes to art and gaps.
export function compose(
  live: HTMLElement,
  edition: Edition,
  fits: PrintFits,
): Report {
  // Evict only between compositions. All candidate fits must remain
  // available for the final commit, even during a continuous resize.
  if (fits.size >= 64) fits.clear();
  const document = live.ownerDocument;
  const window = document.defaultView!;
  const width = live.parentElement!.clientWidth,
    height = window.innerHeight;
  const pad = Math.min(handoff.pad, Math.floor(width * 0.05));
  // Make a light, same-document specimen. The artwork is absolutely
  // positioned and contributes no intrinsic dimensions to its frame.
  const specimen = live.cloneNode(false) as HTMLElement;
  specimen.setAttribute('aria-hidden', 'true');
  const collection = live.querySelector('.collection')!;
  const shell = collection.cloneNode(false) as HTMLElement;
  shell.append(
    collection.querySelector('.plate-art')!.cloneNode(false),
    collection.querySelector('.plate-notes')!.cloneNode(true),
    collection.querySelector('.print-list')!.cloneNode(true),
  );
  specimen.append(live.querySelector('.print-head')!.cloneNode(true), shell);
  Object.assign(specimen.style, {
    position: 'fixed',
    inset: '0 0 auto',
    width: width + 'px',
  });
  const available = gallery(Math.max(0, width - 2 * pad));
  const first = available.choice!.id as Mode;
  const gap = handoff.gap;
  const master = Math.round(Math.min(width * 1.38, 1120));

  function render(
    id: Mode,
    artHeight: number,
    space: number,
    artFirst = false,
    commit?: CaptionGroup,
  ) {
    // Each trial gets its own boxes. Hit testing forces a paint lifecycle
    // update, so recycling the visible plate here would expose rejected fits.
    const root = commit ? live : (specimen.cloneNode(true) as HTMLElement);
    if (!commit) document.body.append(root);
    else live.dataset.composed = 'true';
    try {
      const find = (sel: string) => root.querySelector<HTMLElement>(sel)!;
      const collection = find('.collection'),
        title = find('h1'),
        copy = find('.caption p'),
        art = find('.plate-art'),
        action = find('[data-action]');
      root.style.setProperty('--pad', pad + 'px');
      root.dataset.priority = artFirst ? 'art' : 'type';
      root.dataset.mode = id;
      // Keep trial geometry local. Inherited variables force style work on
      // every petal, vein and seed for each rejected candidate.
      art.style.height = artHeight + 'px';
      collection.style.rowGap = collection.style.paddingTop = space + 'px';
      const max = Math.min(
        artFirst ? Math.round(handoff.title * 0.6) : handoff.title,
        id === 'Facing'
          ? Math.max(28, Math.floor(height * 0.145))
          : handoff.title,
      );
      // Fit the whole collection at this measure. A different line break
      // must not move the index or change which arrangement clears the fold.
      const caption = title.parentElement!;
      const key = JSON.stringify([
        window.getComputedStyle(title).width,
        max,
        edition.long,
      ]);
      let group = commit ?? fits.get(key);
      if (!group) {
        // Only the disposable trial may cycle through alternate content.
        caption.style.minHeight = '';
        let tallest = 0;
        const titles = flowers.map((flower) => {
          title.textContent = printTitle(flower.name, edition.long);
          copy.textContent = flower.copy;
          const candidate = fitText(title, {
            min: 28,
            max,
            step: 2,
            lines: 2,
            rhythm: input.type,
          });
          apply(candidate);
          tallest = Math.max(tallest, caption.getBoundingClientRect().height);
          return candidate;
        });
        title.textContent = printTitle(
          flowers[edition.index].name,
          edition.long,
        );
        copy.textContent = flowers[edition.index].copy;
        group = { height: tallest, titles };
        fits.set(key, group);
      }
      function apply(candidate: ReturnType<typeof fitText>) {
        const style = typeStyles(candidate.rhythm!);
        Object.assign(title.style, style.title);
        Object.assign(copy.style, style.body);
        Object.assign(caption.style, style.group);
      }
      const fit = group.titles[edition.index];
      apply(fit);
      caption.style.minHeight = group.height + 'px';
      const typography = readTypography(title, copy);
      const reading = measureFold(action, { id, controls: [] });
      if (!reading) throw Error('Expected the mounted download action');
      const bounds = action.getBoundingClientRect();
      const clear =
        reading.reachable &&
        !reading.clipped &&
        [
          [0.1, 0.15],
          [0.9, 0.15],
          [0.1, 0.85],
          [0.9, 0.85],
        ].every(([x, y]) =>
          action.contains(
            document.elementFromPoint(
              bounds.x + bounds.width * x,
              bounds.y + bounds.height * y,
            ),
          ),
        );
      const overflow = Math.max(
        0,
        root.scrollWidth - width,
        title.scrollWidth - title.clientWidth,
        copy.scrollWidth - copy.clientWidth,
      );
      const minTarget = Math.min(
        ...Array.from(root.querySelectorAll<HTMLElement>('button'), (el) => {
          const r = el.getBoundingClientRect();
          return Math.min(r.width, r.height);
        }),
      );
      // Fixed probes are already at the origin. The live button can be in
      // a scrolled frame. Measure fold distance in document coordinates.
      const offset = commit ? window.scrollY : 0;
      const row = {
        ...reading.observation,
        top: bounds.top + offset,
        bottom: bounds.bottom + offset,
        height,
        insetBottom: pad,
        clear,
        minTarget,
        overflow,
      };
      const [placement] = chooseArrangement([row], plan.min).results;
      const fitsLayout =
        placement.fits &&
        typography.intact &&
        typography.lines === fit.lines &&
        fit.fit;
      const t: Trial = {
        id,
        art: art.offsetHeight,
        artWidth: art.offsetWidth,
        size: typography.title,
        lines: typography.lines,
        slack: height - pad - row.bottom,
        clear,
        overflow,
        minTarget,
        crossAxisFits: row.crossAxisFits,
        top: row.top,
        bottom: row.bottom,
        height,
        pass: fitsLayout && placement.pass,
        gap: space,
      };
      return {
        t,
        group,
        fitsLayout,
        typography,
        attempts: fit.trials.length,
        row,
      };
    } finally {
      if (!commit) root.remove();
    }
  }
  const original = render('Portrait', master, gap);
  function solve(artFirst: boolean) {
    const start =
      first === 'Triptych'
        ? Math.max(520, Math.min(900, height - 150))
        : first === 'Spread'
          ? Math.round(width * (artFirst ? 1.03 : 0.81))
          : master;
    const minArt =
      first === 'Spread' ? Math.min(start, 375) : Math.min(235, start);
    const trials = [original.t];
    let final = original;
    if (first !== 'Portrait' || artFirst) {
      final = render(first, start, gap, artFirst);
      trials.push(final.t);
    }
    if (!final.fitsLayout && first !== 'Triptych') {
      const projection = projectFold({
        ...final.row,
        controls: [
          { id: 'art', current: start, min: minArt, influence: 1, cost: 3 },
          { id: 'space', current: gap, min: 12, influence: 2, cost: 1 },
        ],
      });
      if (projection.values && projection.status === 'adjust') {
        const [art, gutter] = projection.values;
        final = render(
          first,
          Math.floor(art.value),
          Math.floor(gutter.value),
          artFirst,
        );
        trials.push(final.t);
      }
    }
    if (!final.fitsLayout) {
      // A landscape frame can put art and copy on one baseline. This
      // changes the influence of artwork on action position to zero.
      if (width - 2 * pad >= input.column + 238 + gap) {
        final = render(
          'Facing',
          Math.max(180, Math.min(740, height - 110)),
          12,
          artFirst,
        );
        trials.push(final.t);
      } else {
        const pocketHeight = Math.max(
          128,
          Math.min(285, Math.floor(height * 0.3)),
        );
        final = render('Pocket', pocketHeight, 14, artFirst);
        trials.push(final.t);
        if (!final.fitsLayout && final.t.slack < 0) {
          const next = projectFold({
            ...final.row,
            controls: [
              {
                id: 'art',
                current: pocketHeight,
                min: 92,
                influence: 1,
                cost: 3,
              },
              { id: 'space', current: 14, min: 8, influence: 2, cost: 1 },
            ],
          });
          if (next.values) {
            final = render(
              'Pocket',
              Math.floor(next.values[0].value),
              Math.floor(next.values[1].value),
              artFirst,
            );
            trials.push(final.t);
          }
        }
      }
    }
    return { trials, final };
  }
  const alternative = solve(!edition.artFirst).final.t;
  const chosen = solve(edition.artFirst);
  // Remeasure the actual interactive nodes with the winning geometry.
  const { t: selected, group } = edition.draft ? original : chosen.final;
  const final = render(
    selected.id,
    selected.art,
    selected.gap,
    !edition.draft && edition.artFirst,
    group,
  );
  return {
    edition,
    trials: chosen.trials,
    alternative,
    current: final.t,
    ratio: contrastRatio(plan.colors.onAction, plan.colors.action),
    width,
    height,
    tracking: final.typography.trackingEm,
    attempts: final.attempts,
    pass: final.t.pass,
  };
}
