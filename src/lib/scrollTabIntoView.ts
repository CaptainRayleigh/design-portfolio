/**
 * Scrolls a horizontally scrolling tab row so its selected tab is centred.
 * Uses layout offsets (unaffected by opening animations that scale the window), and runs after layout.
 */
export function scrollTabIntoView(row: HTMLElement | null, smooth: boolean) {
  requestAnimationFrame(() => {
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    // The tab's left edge inside the row's scrollable content. A positioned row (e.g. .tab-row, which
    // holds the sliding highlight) is the tab's offset parent; otherwise they share one, so subtract the row's.
    const x = tab.offsetParent === row ? tab.offsetLeft : tab.offsetLeft - row.offsetLeft - row.clientLeft;
    const left = x - (row.clientWidth - tab.offsetWidth) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  });
}
