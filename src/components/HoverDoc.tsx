import './HoverDoc.css';

type Props = { color: string; width?: number; outlined?: boolean };

/**
 * The desktop's .txt document icon. When its button is hovered (or keyboard-focused) the corner
 * peels back a little and the three lines of text are typed out again, one after another,
 * ending with a blinking caret. See HoverDoc.css.
 */
export default function HoverDoc({ color, width = 44, outlined = false }: Props) {
  return (
    <svg className="txtico" width={width} height={Math.round(width * 48 / 44)} viewBox="0 0 44 48" aria-hidden="true">
      <path d="M6 2h22l12 12v28a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FFFFFF" {...(outlined ? { stroke: '#C9CBD9', strokeWidth: 1.5 } : {})} />
      <path className="txtico-corner" d="M28 2v12h12" fill="#D9DCEA" />
      <g stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path className="txtico-line txtico-line-1" d="M10 22h20" pathLength={1} />
        <path className="txtico-line txtico-line-2" d="M10 28h24" pathLength={1} />
        <path className="txtico-line txtico-line-3" d="M10 34h16" pathLength={1} />
      </g>
      <rect className="txtico-caret" x="28.5" y="30.5" width="1.6" height="7" rx="0.8" fill={color} />
    </svg>
  );
}
