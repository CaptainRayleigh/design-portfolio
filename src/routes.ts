/**
 * Route chunks, loaded on demand so the lock screen doesn't download the desktop, phone and case-study code.
 * Each loader is shared by React.lazy and by the prefetch calls (the browser caches the module after the first import).
 */
export const loadDesktop = () => import('./pages/Desktop');
export const loadMobile = () => import('./pages/Mobile');
export const loadCaseStudy = () => import('./pages/CaseStudy');

/** Phones (under 680px) get the phone home screen; this must match DesktopRoute's query. */
export const PHONE_QUERY = '(max-width: 679px)';

/** Fetch a chunk once the browser is idle, so it's ready before the visitor navigates. */
export function prefetchWhenIdle(load: () => Promise<unknown>) {
  const run = () => { load().catch(() => {}); };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 600);
}
