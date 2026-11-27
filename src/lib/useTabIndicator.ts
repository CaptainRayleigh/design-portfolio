import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';

/**
 * Position for a highlight that slides behind the selected tab of a tab row.
 * The row must be positioned (position: relative) so tab offsets are measured against it.
 * The first placement doesn't animate; later changes glide (see .tab-ind in global.css).
 */
export function useTabIndicator(row: RefObject<HTMLElement | null>, activeKey: unknown): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });
  const placed = useRef(false);

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      const tab = el.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) { setStyle({ opacity: 0 }); return; }
      setStyle({
        left: tab.offsetLeft, top: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight, opacity: 1,
        ...(placed.current ? {} : { transition: 'none' }),
      });
      placed.current = true;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll('[role="tab"]').forEach((t) => ro.observe(t));
    return () => ro.disconnect();
  }, [row, activeKey]);

  return style;
}
