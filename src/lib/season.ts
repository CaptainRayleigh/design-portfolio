/**
 * Seasonal wallpapers for the desktop and the phone home screen, picked from the month in India (IST).
 *
 *   Winter  Dec–Jan    snow
 *   Spring  Feb–Mar    blossom petals
 *   Summer  Apr–May    fireflies
 *   Rain    Jun–Sep    rain
 *   Autumn  Oct–Nov    falling leaves
 *
 * Every wallpaper stays dark enough for the white icon labels, taskbar and phone clock on top.
 * Preview any season with ?season=winter (or spring, summer, rain, autumn) on /desktop.
 */

export type Season = 'winter' | 'spring' | 'summer' | 'rain' | 'autumn';
export type SeasonFx = 'snow' | 'rain' | 'leaves' | 'petals' | 'fireflies' | null;

export const SEASONS: Season[] = ['winter', 'spring', 'summer', 'rain', 'autumn'];

/** Month (0–11) → season. */
const BY_MONTH: Season[] = ['winter', 'spring', 'spring', 'summer', 'summer', 'rain', 'rain', 'rain', 'rain', 'autumn', 'autumn', 'winter'];

/** The season for a date, using the month in India so it matches the clock on the page. */
export function seasonFor(date: Date): Season {
  const month = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', month: 'numeric' }).format(date)) - 1;
  return BY_MONTH[month] ?? 'winter';
}

/** Today's season, or the one named by ?season= for previewing. */
export function currentSeason(now = new Date()): Season {
  try {
    const q = new URLSearchParams(window.location.search).get('season');
    if (q && (SEASONS as string[]).includes(q)) return q as Season;
  } catch { /* no window (tests) */ }
  return seasonFor(now);
}

/** A landscape silhouette along the bottom of the wallpaper: two ridges, back one lighter. */
function ridges(back: string, front: string, backPath: string, frontPath: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320' preserveAspectRatio='none'><path d='${backPath}' fill='${back}'/><path d='${frontPath}' fill='${front}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") left bottom / 100% 30% no-repeat`;
}

/** Soft cloud bank along the top of the rain wallpaper. */
function clouds(fill: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 260' preserveAspectRatio='none'><defs><filter id='b' x='-10%' y='-30%' width='120%' height='160%'><feGaussianBlur stdDeviation='16'/></filter></defs><path filter='url(#b)' d='M0 0h1440v150c-60 30-130 40-200 22-50 40-140 52-210 20-60 46-170 50-240 8-70 40-170 44-230 6-70 34-160 36-220 0-60 30-150 32-200 4C110 236 50 210 0 180z' fill='${fill}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") left top / 100% 34% no-repeat`;
}

const HILLS_BACK = 'M0 210C120 170 240 150 360 168s220 54 340 40 230-80 360-86 260 40 380 70V320H0z';
const HILLS_FRONT = 'M0 260c140-34 260-50 400-30s240 50 380 44 260-60 400-62 200 22 260 34V320H0z';
const PEAKS_BACK = 'M0 230l120-70 90 40 150-110 130 96 110-56 170 120 140-90 120 60 150-104 140 92 120-40V320H0z';
const PEAKS_FRONT = 'M0 270l160-60 120 38 140-70 160 84 120-40 180 62 140-58 160 54 140-34 120 30V320H0z';
const DUNES_BACK = 'M0 150c180-40 360-46 540-18s360 24 540-12 300-30 360-20V320H0z';
const DUNES_FRONT = 'M0 220c200-30 420-28 620-6s400 10 560-14 220-10 260-4V320H0z';

type Look = { label: string; wall: string; fx: SeasonFx };

export const LOOKS: Record<Season, Look> = {
  winter: {
    label: 'Winter',
    fx: 'snow',
    wall: [
      ridges('#1C2640', '#243150', PEAKS_BACK, PEAKS_FRONT),
      'radial-gradient(circle 64px at 80% 16%, rgba(226,234,250,0.55) 0%, rgba(226,234,250,0) 70%)',
      'radial-gradient(60% 55% at 78% 10%, rgba(94,125,184,0.55) 0%, rgba(94,125,184,0) 70%)',
      'radial-gradient(55% 50% at 12% 34%, rgba(108,99,168,0.42) 0%, rgba(108,99,168,0) 70%)',
      'linear-gradient(180deg, #121A2E 0%, #0C111F 100%)',
    ].join(', '),
  },
  spring: {
    label: 'Spring',
    fx: 'petals',
    wall: [
      ridges('#17291F', '#1D3326', HILLS_BACK, HILLS_FRONT),
      'radial-gradient(45% 42% at 82% 16%, rgba(217,127,163,0.5) 0%, rgba(217,127,163,0) 70%)',
      'radial-gradient(22% 22% at 70% 30%, rgba(240,190,206,0.28) 0%, rgba(240,190,206,0) 70%)',
      'radial-gradient(60% 55% at 14% 78%, rgba(63,138,94,0.5) 0%, rgba(63,138,94,0) 70%)',
      'linear-gradient(180deg, #13201B 0%, #0E1713 100%)',
    ].join(', '),
  },
  summer: {
    label: 'Summer',
    fx: 'fireflies',
    wall: [
      ridges('#2A140E', '#341910', DUNES_BACK, DUNES_FRONT),
      'radial-gradient(circle 84px at 66% 80%, rgba(255,214,140,0.9) 0%, rgba(255,214,140,0) 72%)',
      'radial-gradient(48% 42% at 66% 80%, rgba(240,136,62,0.6) 0%, rgba(240,136,62,0) 70%)',
      'radial-gradient(70% 50% at 30% 8%, rgba(120,44,58,0.6) 0%, rgba(120,44,58,0) 70%)',
      'linear-gradient(180deg, #1E1014 0%, #1A0E0B 100%)',
    ].join(', '),
  },
  rain: {
    label: 'Rain',
    fx: 'rain',
    wall: [
      clouds('rgba(40,58,74,0.7)'),
      ridges('#17222A', '#1C2932', HILLS_BACK, HILLS_FRONT),
      'radial-gradient(70% 45% at 50% 6%, rgba(70,98,124,0.55) 0%, rgba(70,98,124,0) 70%)',
      'radial-gradient(50% 50% at 14% 80%, rgba(36,88,92,0.45) 0%, rgba(36,88,92,0) 70%)',
      'linear-gradient(180deg, #121A22 0%, #0B1116 100%)',
    ].join(', '),
  },
  autumn: {
    label: 'Autumn',
    fx: 'leaves',
    wall: [
      ridges('#2B150E', '#371A10', HILLS_BACK, HILLS_FRONT),
      'radial-gradient(55% 50% at 18% 14%, rgba(184,74,28,0.55) 0%, rgba(184,74,28,0) 70%)',
      'radial-gradient(45% 45% at 86% 30%, rgba(201,138,42,0.42) 0%, rgba(201,138,42,0) 70%)',
      'radial-gradient(60% 40% at 50% 100%, rgba(90,30,26,0.6) 0%, rgba(90,30,26,0) 70%)',
      'linear-gradient(180deg, #1B110D 0%, #150C09 100%)',
    ].join(', '),
  },
};

/* ---- Manual choice (Start menu → Season) ---- */

/** 'auto' follows the month; a season name pins that look. */
export type SeasonChoice = 'auto' | Season;

const CHOICE_KEY = 'portfolio-season';

/** The visitor's saved choice in this browser; 'auto' when none, or when storage is unavailable. */
export function loadSeasonChoice(): SeasonChoice {
  try {
    const v = window.localStorage.getItem(CHOICE_KEY);
    if (v && (v === 'auto' || (SEASONS as string[]).includes(v))) return v as SeasonChoice;
  } catch { /* private mode / blocked storage */ }
  return 'auto';
}

export function saveSeasonChoice(choice: SeasonChoice) {
  try {
    if (choice === 'auto') window.localStorage.removeItem(CHOICE_KEY);
    else window.localStorage.setItem(CHOICE_KEY, choice);
  } catch { /* ignore */ }
}

/** The season to show for a choice. Auto uses the month (or ?season= when previewing). */
export function resolveSeason(choice: SeasonChoice): Season {
  return choice === 'auto' ? currentSeason() : choice;
}
