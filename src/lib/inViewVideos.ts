/**
 * Videos that play only while on screen.
 *
 * A `<video autoPlay>` starts downloading and playing as soon as the page loads, even far below the fold (the DZap
 * case study used to pull ~9 MB of video before anyone scrolled). Videos marked `data-inview-play` instead show their
 * poster and download nothing until they scroll into view; then they play (muted, looped) and pause again when they
 * leave. With reduced motion turned on they never start by themselves: they get controls instead.
 *
 * One observer covers every page; videos added later (opening a sheet or switching projects) are picked up too.
 */
export function startInViewVideos(): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new WeakSet<HTMLVideoElement>();

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        v.muted = true; // required for autoplay without a click
        v.play().catch(() => { /* blocked or interrupted: the poster stays, and the user can still play it */ });
      } else if (!v.paused) {
        v.pause();
      }
    }
  }, { threshold: 0.25 });

  const register = (v: HTMLVideoElement) => {
    if (seen.has(v)) return;
    seen.add(v);
    if (reduce) { v.controls = true; return; }
    io.observe(v);
  };
  const scan = (root: ParentNode) => root.querySelectorAll<HTMLVideoElement>('video[data-inview-play]').forEach(register);

  scan(document);
  const mo = new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => {
      if (n instanceof HTMLVideoElement && n.hasAttribute('data-inview-play')) register(n);
      else if (n instanceof Element) scan(n);
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { mo.disconnect(); io.disconnect(); };
}
