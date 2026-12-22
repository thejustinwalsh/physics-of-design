'use client';
import { measureFold } from './fold.js';
import { chooseArrangement, type Arrangement } from './arrangements.js';
import { useLayoutEffect, useState, type RefObject } from 'react';
import { observeGrowth } from './motion.js';
import { fitText, type TypeOptions } from './type.js';
type Ref = RefObject<HTMLElement | null>;
export function useWidth(ref: Ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver's initial delivery can follow the first React paint.
    // Match its content box even for padded or transformed previews.
    const css = el.ownerDocument.defaultView!.getComputedStyle(el);
    const inset =
      css.boxSizing === 'border-box'
        ? parseFloat(css.paddingLeft) +
          parseFloat(css.paddingRight) +
          parseFloat(css.borderLeftWidth) +
          parseFloat(css.borderRightWidth)
        : 0;
    const initial = parseFloat(css.width) - inset;
    if (Number.isFinite(initial)) setWidth(Math.max(0, initial));
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}
export function useGrowth(ref: Ref, once = true) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeGrowth(
      el,
      (p) => el.style.setProperty('--growth', String(p)),
      { once },
    );
  }, [ref, once]);
}
export function useType(
  ref: Ref,
  text: string,
  { min, max, lines, step, rhythm, maxHeight }: TypeOptions,
  identity = '',
) {
  const width = useWidth(ref);
  const settings = JSON.stringify(rhythm);
  const [result, set] = useState<ReturnType<typeof fitText>>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !width || !text.trim()) return set(undefined);
    let live = true;
    const update = () => {
      if (live && el.isConnected && el.clientWidth)
        set(
          fitText(el, {
            min,
            max,
            lines,
            step,
            maxHeight,
            rhythm: settings ? JSON.parse(settings) : undefined,
          }),
        );
    };
    const fonts = el.ownerDocument.fonts;
    update();
    if (fonts.status === 'loading') void fonts.ready.then(update);
    fonts.addEventListener('loadingdone', update);
    return () => {
      live = false;
      fonts.removeEventListener('loadingdone', update);
    };
  }, [width, ref, text, min, max, lines, step, identity, settings, maxHeight]);
  return result;
}

/** Apply the first fit to data-arrangement before paint. Variants are authored
 * CSS on the same DOM, preserving focus, field values and tab order. */
export function useArrangement(
  ref: Ref,
  identity: string,
  modes: readonly string[],
  minTarget = 44,
) {
  const names = JSON.stringify(modes);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const doc = root.ownerDocument,
      win = doc.defaultView!;
    const variants: string[] = JSON.parse(names);
    if (!variants.length || new Set(variants).size !== variants.length)
      throw Error('Expected unique modes');
    let live = true;
    const update = () => {
      if (!live || !root.isConnected) return;
      const action = root.querySelector<HTMLElement>('[data-action]');
      if (!action) {
        delete root.dataset.reach;
        return;
      }
      if (action.closest('[inert],[aria-disabled="true"],:disabled')) {
        root.dataset.reach = 'disabled';
        return;
      }
      const view = win.visualViewport;
      const height = view?.height ?? win.innerHeight;
      if (height <= 0) return;
      const readings: Arrangement[] = [];
      const original = root.dataset.arrangement;
      try {
        for (const id of variants) {
          root.dataset.arrangement = id;
          const measurement = measureFold(action, { id, controls: [] });
          if (!measurement) continue;
          const { observation } = measurement;
          const b = action.getBoundingClientRect();
          const controls = [
            action,
            ...root.querySelectorAll<HTMLElement>(
              'button,input,select,textarea,a[href],[data-target]',
            ),
          ];
          const min = Math.min(
            ...controls
              .filter((e) => e.getClientRects().length)
              .map((e) => {
                const r = e.getBoundingClientRect();
                return Math.min(r.width, r.height);
              }),
          );
          const nav = root.querySelector<HTMLElement>('[data-bottom-bar]');
          const inset =
            nav && win.getComputedStyle(nav).position === 'fixed'
              ? Math.max(
                  0,
                  height +
                    (view?.offsetTop ?? 0) -
                    nav.getBoundingClientRect().top,
                )
              : 0;
          if (inset >= height) continue;
          const clear =
            win.scrollY !== 0 ||
            (measurement.atOrigin &&
              measurement.reachable &&
              !measurement.clipped &&
              [
                [0.1, 0.15],
                [0.9, 0.15],
                [0.1, 0.85],
                [0.9, 0.85],
              ].every(([x, y]) =>
                action.contains(
                  doc.elementFromPoint(
                    b.left + b.width * x,
                    b.top + b.height * y,
                  ),
                ),
              ));
          readings.push({
            id,
            height,
            top: observation.top + win.scrollY,
            bottom: observation.bottom + win.scrollY,
            crossAxisFits: observation.crossAxisFits,
            insetBottom: inset,
            clear,
            minTarget: min,
            overflow: Math.max(
              0,
              root.scrollWidth - root.clientWidth,
              doc.documentElement.scrollWidth - doc.documentElement.clientWidth,
            ),
          });
          if (chooseArrangement(readings, minTarget).choice) break;
        }
        const result = readings.length
          ? chooseArrangement(readings, minTarget)
          : null;
        root.dataset.arrangement =
          result?.choice ?? result?.fallback ?? variants.at(-1)!;
        root.dataset.reach = result?.choice
          ? win.scrollY === 0
            ? 'fit'
            : 'projected'
          : 'scroll';
      } catch (error) {
        if (original === undefined) delete root.dataset.arrangement;
        else root.dataset.arrangement = original;
        throw error;
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    for (const node of root.querySelectorAll(
      '[data-action],[data-measure],[data-bottom-bar]',
    ))
      observer.observe(node);
    const atOrigin = () => {
      if (win.scrollY === 0 && root.dataset.reach === 'projected') update();
    };
    win.addEventListener('scroll', atOrigin, { passive: true });
    win.addEventListener('resize', update);
    win.visualViewport?.addEventListener('resize', update);
    doc.fonts.addEventListener('loadingdone', update);
    doc.fonts.ready.then(update);
    update();
    return () => {
      live = false;
      observer.disconnect();
      win.removeEventListener('scroll', atOrigin);
      win.removeEventListener('resize', update);
      win.visualViewport?.removeEventListener('resize', update);
      doc.fonts.removeEventListener('loadingdone', update);
    };
  }, [ref, identity, names, minTarget]);
}
