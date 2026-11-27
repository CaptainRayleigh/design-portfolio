import './FolderIcon.css';

type Props = {
  color: string;
  color2: string;
  /** Open folder: the front flap tips forward and a sheet slides up (animated). */
  open?: boolean;
  width?: number;
};

/** The desktop's two-tone folder icon, used as a tab marker. Opens when its tab is active. */
export default function FolderIcon({ color, color2, open = false, width = 18 }: Props) {
  return (
    <svg className={'folder-icon' + (open ? ' is-open' : '')} width={width} height={Math.round(width * 44 / 52)} viewBox="0 0 52 44" aria-hidden="true">
      <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={color2} />
      <rect className="folder-icon-sheet" x="9" y="9" width="34" height="26" rx="2" fill="#D9DCEA" stroke="#C9CBD9" strokeWidth="1.5" />
      <path className="folder-icon-front" d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={color} />
    </svg>
  );
}
