import { animate, scroll } from 'motion';
import type { AnimationOptions } from 'motion';
import { SPRING, prefersReducedMotion } from './motion';

/**
 * Entrance and scroll-reveal animations, run by motion.
 *
 * The markup keeps its descriptive class names (`a-up`, `reveal`, `m-pop`…); this driver finds those elements as
 * they're added to the page and animates them with springs:
 *   - "mount" presets play as soon as the element appears (page and window entrances), after its `--d` delay;
 *   - "view" presets play once, the first time any part of the element scrolls into view (in the page or in any
 *     scrolling window), so the last items on a page always finish and tall blocks are never left dimmed;
 *   - running text (headings, paragraphs, list items…) rises into view the same way, unless something else
 *     already animates it.
 * Hover and press effects stay in CSS. With reduced motion turned on, nothing here runs and everything is static.
 *
 * Each element's starting state is applied synchronously when it's added (before the browser paints), so nothing
 * flashes in its final position first. When an animation ends, the inline styles it used are put back the way
 * React left them, so CSS hover transforms (`.lift:hover` etc.) keep working.
 */

type From = { opacity?: number; x?: number | string; y?: number | string; scale?: number; scaleX?: number; blur?: number };
type Preset = { from: From; when: 'mount' | 'view'; transition: AnimationOptions; delay?: number; originLeft?: boolean };

const PRESETS: Record<string, Preset> = {
  // Desktop + case study entrances
  'a-up': { from: { opacity: 0, y: 28 }, when: 'mount', transition: SPRING.soft },
  'a-pop': { from: { opacity: 0, y: 16, scale: 0.94 }, when: 'mount', transition: SPRING.pop },
  'a-left': { from: { opacity: 0, x: -32 }, when: 'mount', transition: SPRING.soft },
  'a-right': { from: { opacity: 0, x: 40 }, when: 'mount', transition: SPRING.soft },
  'a-bar': { from: { opacity: 0, y: '100%' }, when: 'mount', transition: SPRING.soft },
  'a-drop': { from: { opacity: 0, y: '-100%' }, when: 'mount', transition: SPRING.soft },
  'a-grow': { from: { scaleX: 0 }, when: 'mount', transition: SPRING.soft, delay: 0.42, originLeft: true },
  // Phone entrances
  'm-up': { from: { opacity: 0, y: 22 }, when: 'mount', transition: SPRING.soft },
  'm-pop': { from: { opacity: 0, y: 14, scale: 0.85 }, when: 'mount', transition: SPRING.pop },
  'm-left': { from: { opacity: 0, x: -24 }, when: 'mount', transition: SPRING.soft },
  'm-dock': { from: { opacity: 0, y: 60 }, when: 'mount', transition: SPRING.soft },
  'm-grow': { from: { scaleX: 0 }, when: 'mount', transition: SPRING.soft, delay: 0.35, originLeft: true },
  // Scroll reveals
  'reveal': { from: { opacity: 0, y: 28 }, when: 'view', transition: SPRING.soft },
  'reveal-pop': { from: { opacity: 0, y: 16, scale: 0.94 }, when: 'view', transition: SPRING.pop },
  'm-reveal': { from: { opacity: 0, y: 22 }, when: 'view', transition: SPRING.soft },
  'zoom': { from: { opacity: 0.6, scale: 0.9 }, when: 'view', transition: SPRING.soft },
};
const PRESET_SELECTOR = Object.keys(PRESETS).map((c) => '.' + c).join(',');

const TEXT: Preset = { from: { opacity: 0, y: 18, blur: 4 }, when: 'view', transition: SPRING.soft, delay: 0.04 };
const TEXT_SELECTOR = 'h1,h2,h3,p,dt,dd,figcaption,blockquote,li';
/** Menus and popups should feel instant: no text reveal inside them. */
const NO_TEXT = '[data-no-reveal]';

const STYLE_KEYS = ['opacity', 'transform', 'filter', 'transformOrigin', 'willChange'] as const;
type Saved = Record<(typeof STYLE_KEYS)[number], string>;

/** Elements already handled, shared across driver restarts (React StrictMode starts effects twice in development). */
const seen = new WeakSet<Element>();

const px = (v: number | string) => (typeof v === 'number' ? v + 'px' : v);

/** Writes a preset's starting state straight onto the element. */
function applyFrom(el: HTMLElement, f: From) {
  const t: string[] = [];
  if (f.x !== undefined || f.y !== undefined) t.push(`translate(${px(f.x ?? 0)}, ${px(f.y ?? 0)})`);
  if (f.scale !== undefined) t.push(`scale(${f.scale})`);
  if (f.scaleX !== undefined) t.push(`scaleX(${f.scaleX})`);
  if (t.length) el.style.transform = t.join(' ');
  if (f.opacity !== undefined) el.style.opacity = String(f.opacity);
  if (f.blur) el.style.filter = `blur(${f.blur}px)`;
}

/** The `--d` delay an element sets in its inline style (e.g. "259ms"), in seconds. */
function delayOf(el: HTMLElement, fallback = 0) {
  const raw = el.style.getPropertyValue('--d').trim();
  if (!raw) return fallback;
  const n = parseFloat(raw);
  return Number.isNaN(n) ? fallback : raw.endsWith('ms') ? n / 1000 : n;
}

function play(el: HTMLElement, p: Preset, saved: Saved) {
  const f = p.from;
  const to: Record<string, [number | string, number | string]> = {};
  if (f.opacity !== undefined) to.opacity = [f.opacity, 1];
  if (f.x !== undefined) to.x = [f.x, 0];
  if (f.y !== undefined) to.y = [f.y, 0];
  if (f.scale !== undefined) to.scale = [f.scale, 1];
  if (f.scaleX !== undefined) to.scaleX = [f.scaleX, 1];
  if (f.blur) to.filter = [`blur(${f.blur}px)`, 'blur(0px)'];
  const controls = animate(el, to, { ...p.transition, delay: delayOf(el, p.delay ?? 0) });
  // Motion writes the final values on its last frame, which can land just after `finished` resolves, so put the
  // original inline styles back on the frame after that.
  const restore = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    for (const k of STYLE_KEYS) el.style[k] = saved[k];
  }));
  controls.finished.then(restore, restore);
}

/** Starts the driver for the whole document. Returns a cleanup function. */
export function startMotionDriver(root: HTMLElement = document.body): () => void {
  if (prefersReducedMotion()) return () => {};

  const waiting = new Map<Element, { preset: Preset; saved: Saved }>();

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const job = waiting.get(e.target);
      io.unobserve(e.target);
      waiting.delete(e.target);
      if (job) play(e.target as HTMLElement, job.preset, job.saved);
    }
  });

  const register = (el: HTMLElement, preset: Preset) => {
    if (seen.has(el)) return;
    seen.add(el);
    const saved = {} as Saved;
    for (const k of STYLE_KEYS) saved[k] = el.style[k];
    if (preset.originLeft) el.style.transformOrigin = 'left';
    applyFrom(el, preset.from);
    if (preset.when === 'mount') play(el, preset, saved);
    else { waiting.set(el, { preset, saved }); io.observe(el); }
  };

  const presetFor = (el: Element) => {
    for (const c of el.classList) if (PRESETS[c]) return PRESETS[c];
    return null;
  };

  const scan = (node: Element) => {
    const els: Element[] = [];
    if (node.matches(PRESET_SELECTOR)) els.push(node);
    els.push(...node.querySelectorAll(PRESET_SELECTOR));
    for (const el of els) { const p = presetFor(el); if (p) register(el as HTMLElement, p); }

    const texts: Element[] = [];
    if (node.matches(TEXT_SELECTOR)) texts.push(node);
    texts.push(...node.querySelectorAll(TEXT_SELECTOR));
    for (const el of texts) {
      if (seen.has(el) || el.closest(NO_TEXT) || presetFor(el)) continue;
      // Leave text alone when its own CSS already animates it (e.g. the lock screen's choreography).
      if (getComputedStyle(el).animationName !== 'none') { seen.add(el); continue; }
      register(el as HTMLElement, TEXT);
    }

    // The case study's reading-progress bar follows the page scroll.
    for (const el of node.querySelectorAll<HTMLElement>('.progress')) {
      if (seen.has(el)) continue;
      seen.add(el);
      el.style.transformOrigin = 'left';
      const stop = scroll(animate(el, { scaleX: [0, 1] }, { ease: 'linear' }));
      progressStops.set(el, stop);
    }
  };
  const progressStops = new Map<Element, () => void>();

  scan(root);
  const mo = new MutationObserver((records) => {
    let removed = false;
    for (const r of records) {
      for (const n of r.addedNodes) if (n.nodeType === 1) scan(n as Element);
      if (r.removedNodes.length) removed = true;
    }
    if (removed) {
      // Stop watching elements that left the page before they were ever seen.
      for (const el of waiting.keys()) if (!el.isConnected) { io.unobserve(el); waiting.delete(el); }
      for (const [el, stop] of progressStops) if (!el.isConnected) { stop(); progressStops.delete(el); }
    }
  });
  mo.observe(root, { childList: true, subtree: true });

  return () => {
    mo.disconnect();
    io.disconnect();
    // Elements still waiting to scroll into view: put them back as they were, so a restarted driver picks them up.
    for (const [el, { saved }] of waiting) {
      for (const k of STYLE_KEYS) (el as HTMLElement).style[k] = saved[k];
      seen.delete(el);
    }
    waiting.clear();
    for (const [el, stop] of progressStops) { stop(); seen.delete(el); }
    progressStops.clear();
  };
}
