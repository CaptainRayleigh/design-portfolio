import { useRef, useState } from 'react';

/** Instagram-style carousel state for a horizontally scroll-snapping track. */
export function useCarousel(count: number) {
  const track = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = track.current;
    if (el && el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(count - 1, to));
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    setIndex(next);
  };

  return { track, index, onScroll, go, isFirst: index === 0, isLast: index >= count - 1 };
}
