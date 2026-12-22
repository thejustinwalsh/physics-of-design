// Post-trial repair, kept outside the frozen submissions. The two keyed
// sections retain their controls and state when reading order changes.
import { useLayoutEffect, useRef, useState } from 'react';
import { planStack } from '../../lib/layout.js';
export function useBookingPriority() {
  const ref = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(false);
  useLayoutEffect(() => {
    const grid = ref.current!;
    const poster = grid.querySelector<HTMLElement>('.poster')!;
    const booking = grid.querySelector<HTMLElement>('.booking')!;
    const measure = () => {
      const style = getComputedStyle(grid);
      if (style.flexDirection !== 'column') {
        setFirst(false);
        return;
      }
      const row = booking
        .querySelector('button[data-testid^="book-"]:enabled')
        ?.closest<HTMLElement>('.slot');
      if (!row || innerHeight <= 0) return;
      // Reconstruct the poster-first position even while booking leads.
      // Reading only the current order would oscillate on every layout.
      const y = booking.getBoundingClientRect().top;
      const box = row.getBoundingClientRect();
      if (!box.height) return;
      const layout = planStack({
        start: Math.max(0, grid.getBoundingClientRect().top + scrollY),
        preceding: poster.getBoundingClientRect().height,
        gap: parseFloat(style.rowGap),
        target: {
          id: 'booking',
          height: innerHeight,
          top: box.top - y,
          bottom: box.bottom - y,
          crossAxisFits: box.left >= 0 && box.right <= innerWidth,
          controls: [],
        },
      });
      setFirst(layout.order !== 'original');
    };
    const observer = new ResizeObserver(measure);
    for (const item of [
      poster,
      booking,
      grid,
      grid.previousElementSibling!,
      grid.closest('.press')!.querySelector('header')!,
    ])
      observer.observe(item);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);
  return { ref, first };
}
