import './HoverFolder.css';

type Props = { color: string; color2: string; width?: number };

/**
 * The desktop's two-tone folder icon with two sheets of paper tucked inside.
 * When its button is hovered (or keyboard-focused) the front flap dips and the sheets
 * slide up and fan out, like files coming out of the folder. See HoverFolder.css.
 */
export default function HoverFolder({ color, color2, width = 52 }: Props) {
  return (
    <svg className="hf" width={width} height={Math.round(width * 44 / 52)} viewBox="0 0 52 44" aria-hidden="true">
      <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={color2} />
      <g className="hf-paper hf-paper-back">
        <rect x="12" y="7" width="29" height="27" rx="2" fill="#E6E8F1" />
        <path d="M17 13h16M17 17.5h19M17 22h13" stroke="#C3C6D6" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g className="hf-paper hf-paper-front">
        <rect x="8" y="9" width="30" height="27" rx="2" fill="#FFFFFF" />
        <path d="M13 15h17M13 19.5h20M13 24h14" stroke="#B9BCCD" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g className="hf-front">
        <path d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={color} />
        <path d="M10 34h14" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
