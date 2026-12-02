import type { Transition } from 'motion/react';

/**
 * Shared motion settings. Springs are set by duration + bounce so they're easy to reason about:
 * `duration` is roughly how long the movement takes to look settled.
 */
export const SPRING = {
  /** Default entrance: a soft, settled glide (no overshoot). */
  soft: { type: 'spring', duration: 0.7, bounce: 0 },
  /** Small items that "pop" in (tiles, chips, menus): a little overshoot. */
  pop: { type: 'spring', duration: 0.55, bounce: 0.32 },
  /** Windows and sheets opening. */
  window: { type: 'spring', duration: 0.5, bounce: 0.16 },
  /** Content sliding in when switching between projects. */
  swap: { type: 'spring', duration: 0.45, bounce: 0 },
} satisfies Record<string, Transition>;

/** Exits are quick and accelerate away, so closing never feels like waiting. */
export const EXIT: Transition = { duration: 0.18, ease: [0.4, 0, 1, 1] };

/** '50% 100%' → { originX: 0.5, originY: 1 } (motion's transform-origin values). */
export function parseOrigin(origin: string) {
  const [x = '50%', y = '50%'] = origin.trim().split(/\s+/);
  const n = (v: string) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5);
  return { originX: n(x), originY: n(y) };
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
