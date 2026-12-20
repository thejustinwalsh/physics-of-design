'use client';
import { useLayoutEffect, useState, type RefObject } from 'react';
import { observeGrowth } from './motion.js';
import { fitText, type TypeOptions } from './type.js';
type Ref = RefObject<HTMLElement | null>;
export function useWidth(ref: Ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  { min, max, lines, step }: TypeOptions,
  identity = '',
) {
  const width = useWidth(ref);
  const [result, set] = useState<ReturnType<typeof fitText>>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !width || !text.trim()) return set(undefined);
    let live = true;
    const update = () => {
      if (live && el.isConnected && el.clientWidth)
        set(fitText(el, { min, max, lines, step }));
    };
    const fonts = el.ownerDocument.fonts;
    update();
    fonts.ready.then(update);
    fonts.addEventListener('loadingdone', update);
    return () => {
      live = false;
      fonts.removeEventListener('loadingdone', update);
    };
  }, [width, ref, text, min, max, lines, step, identity]);
  return result;
}
