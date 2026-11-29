import type { Season } from '../lib/season';
import './SeasonIcon.css';

/**
 * Small icon for each season's effect: autumn leaf, firefly, blossom petal, raindrop, snowflake.
 * Each one animates in its own way when its button (.season-btn) is hovered or focused; see SeasonIcon.css.
 */
export default function SeasonIcon({ season, size = 22 }: { season: Season; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, className: 'season-icon si-' + season } as const;
  switch (season) {
    case 'autumn':
      return (
        <svg {...common}>
          <path d="M12 2.5c3.6 2.4 6.6 6.3 6.6 10.2a6.6 6.6 0 0 1-13.2 0c0-3.9 3-7.8 6.6-10.2z" fill="#D9682A" />
          <path d="M12 6v15.5M12 11l-3-2.2M12 11l3-2.2M12 15l-3.6-2.4M12 15l3.6-2.4" stroke="#8E3B1E" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'summer':
      return (
        <svg {...common}>
          <circle className="si-halo" cx="12" cy="13" r="7.5" fill="#FFD36E" opacity="0.28" />
          <circle className="si-halo si-halo-2" cx="12" cy="13" r="4.6" fill="#FFC64A" opacity="0.55" />
          <circle cx="12" cy="13" r="2.4" fill="#FFF1B8" />
          <path d="M9.6 7.2c-1.1-1.3-2.9-1.6-4.2-.7M14.4 7.2c1.1-1.3 2.9-1.6 4.2-.7" stroke="#7A5A1E" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'spring':
      return (
        <svg {...common}>
          <path d="M12 21c-4.8-2.6-6.4-7.5-5-11.6.8-2.4 2.6-4.3 3.9-5.4l1.1 1.6 1.1-1.6c1.3 1.1 3.1 3 3.9 5.4 1.4 4.1-.2 9-5 11.6z" fill="#F2A7C1" />
          <ellipse cx="12" cy="16" rx="1.8" ry="2.6" fill="#D9668F" opacity="0.45" />
        </svg>
      );
    case 'rain':
      return (
        <svg {...common}>
          <g className="si-drop">
            <path d="M12 2.8c2.9 4 5.8 7.5 5.8 11.1a5.8 5.8 0 0 1-11.6 0c0-3.6 2.9-7.1 5.8-11.1z" fill="#5B9BD5" />
            <path d="M9.4 14.6a2.8 2.8 0 0 0 2.4 2.7" stroke="#DCEBFA" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </g>
          <ellipse className="si-ripple" cx="12" cy="21.6" rx="4" ry="1" fill="none" stroke="#5B9BD5" strokeWidth="1" />
        </svg>
      );
    case 'winter':
      return (
        <svg {...common}>
          <g stroke="#6F9BD8" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
            <path d="M9.6 4.6 12 6.8l2.4-2.2M9.6 19.4 12 17.2l2.4 2.2M4.6 10.4l3.1.9-.7 3.2M19.4 13.6l-3.1-.9.7-3.2M5.3 14.9l3.1-1 .7 3.1M18.7 9.1l-3.1 1-.7-3.1" />
          </g>
        </svg>
      );
  }
}
