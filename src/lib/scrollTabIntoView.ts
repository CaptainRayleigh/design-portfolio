/**
 * Scrolls a horizontally scrolling tab row so its selected tab is centred.
 * Uses layout offsets relative to the row, and runs after layout.
 */
export function scrollTabIntoView(row: HTMLElement | null, smooth: boolean) {
  requestAnimationFrame(() => {
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    // Layout offsets (unaffected by opening animations that scale the window); the row and its
    // tabs share an offset parent because the row itself isn't positioned.
    const left = (tab.offsetLeft - row.offsetLeft) - (row.clientWidth - tab.offsetWidth) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  });
}
