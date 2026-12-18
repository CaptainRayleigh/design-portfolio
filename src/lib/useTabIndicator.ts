import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { animate } from 'motion';
import type { AnimationPlaybackControls } from 'motion';

/**
 * A pill that glides behind the selected tab of a tab row ("tap pill glide").
 *
 * When the selection moves, the pill's two edges travel on different springs: the edge heading toward the new tab
 * leads on a stiff spring and the trailing edge follows on a softer one, so the pill stretches as it travels and
 * settles onto the new tab with a slight overshoot. The first placement, resizes and reduced motion place it
 * without animating.
 *
 * Usage: attach the returned ref to the highlight element (absolutely positioned inside the row; the row must be
 * position: relative). Position and size are set here directly, not through React styles.
 */
const LEAD = { type: 'spring', stiffness: 620, damping: 38, mass: 0.9 } as const;
const TRAIL = { type: 'spring', stiffness: 260, damping: 28, mass: 1 } as const;

export function useTabIndicator(row: RefObject<HTMLElement | null>, activeKey: unknown): RefObject<HTMLSpanElement | null> {
  const ind = useRef<HTMLSpanElement | null>(null);
  /** Current edges of the pill, in px from the row's left (content coordinates). */
  const edges = useRef<{ l: number; r: number } | null>(null);
  const running = useRef<AnimationPlaybackControls[]>([]);

  useLayoutEffect(() => {
    const rowEl = row.current, el = ind.current;
    if (!rowEl || !el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const paint = () => {
      const e = edges.current;
      if (!e) return;
      el.style.left = e.l + 'px';
      el.style.width = Math.max(0, e.r - e.l) + 'px';
    };
    const stop = () => { running.current.forEach((a) => a.stop()); running.current = []; };

    const place = (glide: boolean) => {
      const tab = rowEl.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) { el.style.opacity = '0'; edges.current = null; return; }
      // Measure with sub-pixel precision (whole-pixel offsets left the pill up to 1px off the tab), in the row's
      // own layout pixels: dividing by the row's on-screen scale keeps it exact while a window is still zooming open.
      const rr = rowEl.getBoundingClientRect(), tr = tab.getBoundingClientRect();
      const k = rowEl.offsetWidth ? rr.width / rowEl.offsetWidth : 1;
      const left = (tr.left - rr.left) / k - rowEl.clientLeft + rowEl.scrollLeft;
      el.style.top = ((tr.top - rr.top) / k - rowEl.clientTop + rowEl.scrollTop) + 'px';
      el.style.height = tr.height / k + 'px';
      el.style.opacity = '1';
      const to = { l: left, r: left + tr.width / k };
      const from = edges.current;
      stop();
      if (!glide || !from || reduce || (from.l === to.l && from.r === to.r)) {
        edges.current = to;
        paint();
        return;
      }
      // Moving right, the right edge leads; moving left, the left edge leads.
      const right = to.l > from.l;
      const cur = { ...from };
      edges.current = cur;
      running.current = [
        animate(from.l, to.l, { ...(right ? TRAIL : LEAD), onUpdate: (v) => { cur.l = v; paint(); } }),
        animate(from.r, to.r, { ...(right ? LEAD : TRAIL), onUpdate: (v) => { cur.r = v; paint(); } }),
      ];
    };

    place(true);
    // Layout changes (resizing, fonts loading) re-place the pill without a glide.
    // (An observer reports once as soon as it starts watching; skip that, or it would cancel the glide.)
    let first = true;
    const ro = new ResizeObserver(() => { if (first) { first = false; return; } place(false); });
    ro.observe(rowEl);
    rowEl.querySelectorAll('[role="tab"]').forEach((t) => ro.observe(t));
    return () => ro.disconnect();
  }, [row, activeKey]);

  useLayoutEffect(() => () => running.current.forEach((a) => a.stop()), []);

  return ind;
}
