/**
 * Magnetic CTAs: when the mouse comes close, a call-to-action leans toward the cursor and springs back when it
 * leaves.
 *
 * Only elements marked `data-magnetic` take part: the CTAs ("See my work", "Book a 30-min call", "Read the full case
 * study", "Let's talk"…). Navigation (folder and taskbar icons, tabs, window controls) stays still. To make another
 * button magnetic, add the attribute to it.
 *   - One document-level listener drives them all, on every page.
 *   - Disabled ones and anything bigger than a button-sized box are skipped.
 *   - Only the button nearest the cursor leans, so tight rows (taskbar, tabs) don't all move at once.
 *   - The lean uses the CSS `translate` property, separate from `transform`, so hover lifts, press scales and the
 *     motion entrance animations (which use `transform`) keep working and simply add up with it.
 *   - Off for touch screens (no hover) and with reduced motion.
 */

const SELECTOR = '[data-magnetic]';
/** How far outside a button the pull starts, in px. */
const REACH = 40;
/** Share of the cursor's offset from the button's centre that the button follows. */
const STRENGTH = 0.28;
/** Largest lean, in px. */
const MAX = 8;
/** Anything bigger than this is not button-sized and doesn't lean (a safety net for a misplaced attribute). */
const MAX_W = 360;
const MAX_H = 160;
/** Easing per frame toward the target (0–1). */
const FOLLOW = 0.2;

type State = { x: number; y: number; tx: number; ty: number };

export function startMagnetic(): () => void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return () => {};

  const states = new Map<HTMLElement, State>();
  let candidates: HTMLElement[] = [];
  let dirty = true;
  let px = -1e4, py = -1e4;
  let raf = 0;

  const eligible = (el: HTMLElement) =>
    !(el as HTMLButtonElement).disabled && el.getAttribute('aria-disabled') !== 'true';

  const collect = () => {
    candidates = [...document.querySelectorAll<HTMLElement>(SELECTOR)].filter(eligible);
    dirty = false;
  };

  const frame = () => {
    raf = 0;
    if (dirty) collect();
    let moving = false;
    const vw = window.innerWidth, vh = window.innerHeight;
    // Find the one button nearest the cursor (distance to its resting box; 0 when the cursor is over it).
    let target: HTMLElement | null = null, best = Infinity, tcx = 0, tcy = 0;
    for (const el of candidates) {
      if (!el.isConnected) continue;
      const s = states.get(el);
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.width > MAX_W || r.height > MAX_H) continue;
      const left = r.left - (s?.x ?? 0), top = r.top - (s?.y ?? 0);
      if (left > vw + REACH || top > vh + REACH || left + r.width < -REACH || top + r.height < -REACH) continue;
      const dx = Math.max(left - px, 0, px - (left + r.width));
      const dy = Math.max(top - py, 0, py - (top + r.height));
      const d = Math.hypot(dx, dy);
      if (d <= REACH && d < best) { best = d; target = el; tcx = left + r.width / 2; tcy = top + r.height / 2; }
    }
    // Ease the target toward the cursor and every other leaning button back to rest.
    const touched = new Set<HTMLElement>(states.keys());
    if (target) touched.add(target);
    for (const el of touched) {
      const s = states.get(el);
      let tx = 0, ty = 0;
      if (el === target) {
        tx = Math.max(-MAX, Math.min(MAX, (px - tcx) * STRENGTH));
        ty = Math.max(-MAX, Math.min(MAX, (py - tcy) * STRENGTH));
      }
      if (!el.isConnected) { states.delete(el); continue; }
      const st = s ?? { x: 0, y: 0, tx: 0, ty: 0 };
      st.tx = tx; st.ty = ty;
      st.x += (tx - st.x) * FOLLOW;
      st.y += (ty - st.y) * FOLLOW;
      if (Math.abs(st.x - tx) < 0.05 && Math.abs(st.y - ty) < 0.05) { st.x = tx; st.y = ty; } else moving = true;
      if (!st.x && !st.y && !tx && !ty) {
        el.style.removeProperty('translate');
        states.delete(el);
      } else {
        el.style.translate = `${st.x.toFixed(2)}px ${st.y.toFixed(2)}px`;
        states.set(el, st);
      }
    }
    // Keep easing until every button has caught up with its target.
    if (moving) schedule();
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    schedule();
  };
  const onLeave = () => { px = py = -1e4; schedule(); };
  const mo = new MutationObserver(() => { dirty = true; });

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true, capture: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  window.addEventListener('blur', onLeave);
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', schedule, { capture: true });
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    mo.disconnect();
    cancelAnimationFrame(raf);
    for (const el of states.keys()) el.style.removeProperty('translate');
    states.clear();
  };
}
