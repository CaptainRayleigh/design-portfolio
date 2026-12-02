import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { startMotionDriver } from '../lib/motionDriver';

/**
 * App-wide motion setup: starts the entrance/scroll-reveal driver (lib/motionDriver.ts) and tells motion components
 * to respect the visitor's reduced-motion setting (movement is dropped; opacity fades remain).
 */
export default function MotionRoot({ children }: { children: ReactNode }) {
  // Layout effect: the first scan hides not-yet-revealed elements before the first paint.
  useLayoutEffect(() => startMotionDriver(), []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
