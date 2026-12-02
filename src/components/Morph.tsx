import type { CSSProperties, ElementType } from 'react';
import { TextMorph } from 'torph/react';

/**
 * Text that morphs into its next value instead of swapping instantly (torph): letters shared by the old and new
 * text slide into place, the rest fade, and numbers roll by place value (the clocks). Torph skips the animation
 * when the visitor has reduced motion turned on.
 */
export default function Morph({ children, as = 'span', style, className }: { children: string; as?: ElementType; style?: CSSProperties; className?: string }) {
  return <TextMorph as={as} style={style} className={className} duration={420} ease="cubic-bezier(0.19, 1, 0.22, 1)">{children}</TextMorph>;
}
